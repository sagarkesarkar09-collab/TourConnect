package com.rohit.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.razorpay.RazorpayException;
import com.rohit.dtos.BookingResponse;
import com.rohit.dtos.DemoBookingRequest;
import com.rohit.dtos.RazorpayVerifyRequest;
import com.rohit.entities.Booking;
import com.rohit.entities.BookingHotel;
import com.rohit.entities.Hotel;
import com.rohit.entities.Payment;
import com.rohit.entities.Room;
import com.rohit.entities.TourPackage;
import com.rohit.entities.Tourist;
import com.rohit.entities.User;
import com.rohit.repostories.BookingHotelRepository;
import com.rohit.repostories.BookingRepository;
import com.rohit.repostories.HotelRepository;
import com.rohit.repostories.PaymentRepository;
import com.rohit.repostories.RoomRepository;
import com.rohit.repostories.TourPackageRepository;
import com.rohit.repostories.TouristRepository;
import com.rohit.repostories.UserRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TourPackageRepository tourPackageRepository;

    @Autowired
    private TouristRepository touristRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingHotelRepository bookingHotelRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private Response response;

    @Autowired
    private RazorpayGatewayService razorpayGatewayService;

    private User getLoggedInUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {
            throw new IllegalStateException("Please log in first.");
        }

        return userRepository.findByUsername(
                authentication.getName().trim()
        ).orElseThrow(() ->
                new IllegalStateException("Logged-in user was not found."));
    }

    private Tourist getLoggedInTourist() {
        User user = getLoggedInUser();

        return touristRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalStateException(
                        "Tourist profile not found for this account."
                ));
    }

    private ResponseEntity<CustomResponse> error(
            String message,
            HttpStatus status) {
        return response.send(message, null, status);
    }

    /*
     * Validates the package, date, traveller count, optional hotel,
     * selected room, room capacity, and server-calculated total.
     */
    private CheckoutDetails prepareCheckout(DemoBookingRequest request) {
        if (request == null
                || request.getTourPackageId() == null
                || request.getStartDate() == null
                || request.getTravellers() == null
                || request.getTravellers() < 1) {
            throw new IllegalArgumentException(
                    "Package, start date, and a valid traveller count are required."
            );
        }

        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "The travel start date cannot be in the past."
            );
        }

        TourPackage tourPackage = tourPackageRepository
                .findById(request.getTourPackageId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Tour package was not found."
                ));

        if (tourPackage.getPrice() == null
                || !Double.isFinite(tourPackage.getPrice())
                || tourPackage.getPrice() <= 0) {
            throw new IllegalArgumentException(
                    "The tour package has an invalid price."
            );
        }

        int duration = tourPackage.getDurationDays() == null
                ? 1
                : Math.max(1, tourPackage.getDurationDays());

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = startDate.plusDays(duration - 1L);

        boolean hasHotel = request.getHotelId() != null;
        boolean hasRoom = request.getRoomId() != null;

        if (hasHotel != hasRoom) {
            throw new IllegalArgumentException(
                    "Select both a hotel and a room, or leave both unselected."
            );
        }

        Hotel hotel = null;
        Room room = null;
        int numberOfRooms = 0;
        double hotelAmount = 0.0;

        if (hasHotel) {
            numberOfRooms = request.getNumberOfRooms() == null
                    ? 1
                    : request.getNumberOfRooms();

            if (numberOfRooms < 1) {
                throw new IllegalArgumentException(
                        "Number of rooms must be at least 1."
                );
            }

            hotel = hotelRepository.findById(request.getHotelId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Selected hotel was not found."
                    ));

            room = roomRepository.findById(request.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Selected room was not found."
                    ));

            if (room.getHotel() == null
                    || room.getHotel().getId() != hotel.getId()) {
                throw new IllegalArgumentException(
                        "The selected room does not belong to this hotel."
                );
            }

            if (room.getAvailability() == null
                    || !room.getAvailability()) {
                throw new IllegalArgumentException(
                        "The selected room is currently unavailable."
                );
            }

            if (room.getPrice() == null
                    || !Double.isFinite(room.getPrice())
                    || room.getPrice() <= 0) {
                throw new IllegalArgumentException(
                        "The selected room has an invalid price."
                );
            }

            if (room.getCapacity() == null || room.getCapacity() < 1) {
                throw new IllegalArgumentException(
                        "The selected room has an invalid capacity."
                );
            }

            long totalCapacity =
                    (long) room.getCapacity() * numberOfRooms;

            if (totalCapacity < request.getTravellers()) {
                throw new IllegalArgumentException(
                        "The selected rooms do not have enough capacity for all travellers."
                );
            }

            long nights = Math.max(
                    1L,
                    ChronoUnit.DAYS.between(startDate, endDate)
            );

            hotelAmount = room.getPrice() * numberOfRooms * nights;
        }

        double packageAmount =
                tourPackage.getPrice() * request.getTravellers();
        double totalAmount = packageAmount + hotelAmount;

        if (!Double.isFinite(totalAmount) || totalAmount <= 0) {
            throw new IllegalArgumentException(
                    "The calculated booking amount is invalid."
            );
        }

        return new CheckoutDetails(
                tourPackage,
                startDate,
                endDate,
                hotel,
                room,
                numberOfRooms,
                hotelAmount,
                totalAmount
        );
    }

    private Booking saveBooking(
            Tourist tourist,
            CheckoutDetails details,
            int travellers,
            String status) {

        Booking booking = new Booking();
        booking.setBookingDate(LocalDate.now());
        booking.setStartDate(details.startDate);
        booking.setEndDate(details.endDate);
        booking.setTravellers(travellers);
        booking.setTotalAmount(details.totalAmount);
        booking.setStatus(status);
        booking.setTourist(tourist);
        booking.setTourPackage(details.tourPackage);

        Booking savedBooking = bookingRepository.save(booking);

        if (details.hotel != null) {
            BookingHotel bookingHotel = new BookingHotel();
            bookingHotel.setBooking(savedBooking);
            bookingHotel.setHotel(details.hotel);
            bookingHotel.setRoom(details.room);
            bookingHotel.setNumberOfRooms(details.numberOfRooms);
            bookingHotel.setAmount(details.hotelAmount);
            bookingHotelRepository.save(bookingHotel);
        }

        return savedBooking;
    }

    private static class CheckoutDetails {
        private final TourPackage tourPackage;
        private final LocalDate startDate;
        private final LocalDate endDate;
        private final Hotel hotel;
        private final Room room;
        private final int numberOfRooms;
        private final double hotelAmount;
        private final double totalAmount;

        private CheckoutDetails(
                TourPackage tourPackage,
                LocalDate startDate,
                LocalDate endDate,
                Hotel hotel,
                Room room,
                int numberOfRooms,
                double hotelAmount,
                double totalAmount) {
            this.tourPackage = tourPackage;
            this.startDate = startDate;
            this.endDate = endDate;
            this.hotel = hotel;
            this.room = room;
            this.numberOfRooms = numberOfRooms;
            this.hotelAmount = hotelAmount;
            this.totalAmount = totalAmount;
        }
    }

    private static class ResourceNotFoundException
            extends RuntimeException {
        private ResourceNotFoundException(String message) {
            super(message);
        }
    }

    // EXISTING DEMO CHECKOUT ENDPOINT: retained for compatibility.
    @Transactional
    public ResponseEntity<CustomResponse> createDemoBooking(
            DemoBookingRequest request) {
        try {
            String method = request == null || request.getPaymentMethod() == null
                    ? ""
                    : request.getPaymentMethod().trim().toUpperCase();

            if (!List.of("UPI", "CARD", "CASH").contains(method)) {
                return error(
                        "Payment method must be UPI, CARD, or CASH.",
                        HttpStatus.BAD_REQUEST
                );
            }

            Tourist tourist = getLoggedInTourist();
            CheckoutDetails details = prepareCheckout(request);

            Booking booking = saveBooking(
                    tourist, details, request.getTravellers(), "CONFIRMED_DEMO"
            );

            Payment payment = new Payment();
            payment.setAmount(details.totalAmount);
            payment.setPaymentMethod(method);
            payment.setPaymentStatus("DEMO_SUCCESS");
            payment.setTransactionId("DEMO-" + UUID.randomUUID());
            payment.setPaymentDate(LocalDateTime.now());
            payment.setBooking(booking);

            Payment savedPayment = paymentRepository.save(payment);
            booking.setPayment(savedPayment);

            return response.send(
                    "Demo booking created successfully. No real payment was collected.",
                    BookingResponse.fromEntity(booking),
                    HttpStatus.CREATED
            );
        } catch (IllegalStateException exception) {
            return error(exception.getMessage(), HttpStatus.FORBIDDEN);
        } catch (ResourceNotFoundException exception) {
            return error(exception.getMessage(), HttpStatus.NOT_FOUND);
        } catch (IllegalArgumentException exception) {
            return error(exception.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // CREATE RAZORPAY ORDER AND SAVE A PENDING BOOKING.
    @Transactional
    public ResponseEntity<CustomResponse> createRazorpayOrder(
            DemoBookingRequest request) {
        try {
            Tourist tourist = getLoggedInTourist();
            CheckoutDetails details = prepareCheckout(request);

            long amountInPaise = Math.round(details.totalAmount * 100.0);

            if (amountInPaise <= 0) {
                return error(
                        "The calculated payment amount is invalid.",
                        HttpStatus.BAD_REQUEST
                );
            }

            Booking booking = saveBooking(
                    tourist, details, request.getTravellers(), "PAYMENT_PENDING"
            );

            Payment payment = new Payment();
            payment.setAmount(details.totalAmount);
            payment.setPaymentMethod("RAZORPAY");
            payment.setPaymentStatus("PENDING");
            payment.setBooking(booking);

            Payment savedPayment = paymentRepository.save(payment);
            booking.setPayment(savedPayment);

            String orderId;
            try {
                orderId = razorpayGatewayService.createOrder(
                        amountInPaise,
                        "booking_" + booking.getId()
                );
            } catch (RazorpayException exception) {
                savedPayment.setPaymentStatus("ORDER_CREATION_FAILED");
                paymentRepository.save(savedPayment);
                booking.setStatus("PAYMENT_FAILED");
                bookingRepository.save(booking);

                return error(
                        "Could not create a Razorpay order. Please try again.",
                        HttpStatus.BAD_GATEWAY
                );
            }

            savedPayment.setRazorpayOrderId(orderId);
            paymentRepository.save(savedPayment);

            Map<String, Object> data = Map.of(
                    "bookingId", booking.getId(),
                    "razorpayOrderId", orderId,
                    "amount", amountInPaise,
                    "currency", "INR",
                    "keyId", razorpayGatewayService.getKeyId()
            );

            return response.send(
                    "Razorpay order created.",
                    data,
                    HttpStatus.CREATED
            );
        } catch (IllegalStateException exception) {
            return error(exception.getMessage(), HttpStatus.FORBIDDEN);
        } catch (ResourceNotFoundException exception) {
            return error(exception.getMessage(), HttpStatus.NOT_FOUND);
        } catch (IllegalArgumentException exception) {
            return error(exception.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // VERIFY SIGNATURE AND CONFIRM THE BOOKING ONLY AFTER CAPTURE.
    @Transactional
    public ResponseEntity<CustomResponse> verifyRazorpayPayment(
            RazorpayVerifyRequest request) {
        try {
            if (request == null
                    || request.getBookingId() == null
                    || isBlank(request.getRazorpay_order_id())
                    || isBlank(request.getRazorpay_payment_id())
                    || isBlank(request.getRazorpay_signature())) {
                return error(
                        "Booking ID and all Razorpay verification fields are required.",
                        HttpStatus.BAD_REQUEST
                );
            }

            Tourist tourist = getLoggedInTourist();

            Booking booking = bookingRepository.findById(request.getBookingId())
                    .orElse(null);

            if (booking == null) {
                return error("Booking was not found.", HttpStatus.NOT_FOUND);
            }

            if (booking.getTourist() == null
                    || booking.getTourist().getId() != tourist.getId()) {
                return error(
                        "You are not allowed to verify this booking.",
                        HttpStatus.FORBIDDEN
                );
            }

            Payment payment = paymentRepository.findAll().stream()
                    .filter(p -> p.getBooking() != null
                            && p.getBooking().getId() == booking.getId())
                    .findFirst()
                    .orElse(null);

            if (payment == null) {
                return error(
                        "Payment record was not found for this booking.",
                        HttpStatus.NOT_FOUND
                );
            }

            // A repeated callback for an already verified payment is harmless.
            if ("PAID".equalsIgnoreCase(payment.getPaymentStatus())
                    && request.getRazorpay_order_id()
                            .equals(payment.getRazorpayOrderId())
                    && request.getRazorpay_payment_id()
                            .equals(payment.getTransactionId())) {
                return response.send(
                        "Payment has already been verified.",
                        BookingResponse.fromEntity(booking),
                        HttpStatus.OK
                );
            }

            if (!"PENDING".equalsIgnoreCase(payment.getPaymentStatus())
                    || !"PAYMENT_PENDING".equalsIgnoreCase(booking.getStatus())) {
                return error(
                        "This booking is not awaiting payment.",
                        HttpStatus.CONFLICT
                );
            }

            if (!request.getRazorpay_order_id()
                    .equals(payment.getRazorpayOrderId())) {
                return error(
                        "The Razorpay order does not match this booking.",
                        HttpStatus.BAD_REQUEST
                );
            }

            boolean signatureValid = razorpayGatewayService.verifySignature(
                    request.getRazorpay_order_id(),
                    request.getRazorpay_payment_id(),
                    request.getRazorpay_signature()
            );

            if (!signatureValid) {
                return error(
                        "Razorpay payment signature verification failed.",
                        HttpStatus.BAD_REQUEST
                );
            }

            long expectedAmountInPaise =
                    Math.round(payment.getAmount() * 100.0);

            boolean captured = razorpayGatewayService.isPaymentCaptured(
                    request.getRazorpay_order_id(),
                    request.getRazorpay_payment_id(),
                    expectedAmountInPaise
            );

            if (!captured) {
                return error(
                        "Razorpay has not confirmed a captured payment for the expected amount.",
                        HttpStatus.BAD_REQUEST
                );
            }

            payment.setTransactionId(request.getRazorpay_payment_id());
            payment.setPaymentStatus("PAID");
            payment.setPaymentDate(LocalDateTime.now());
            paymentRepository.save(payment);

            booking.setStatus("CONFIRMED");
            Booking savedBooking = bookingRepository.save(booking);
            savedBooking.setPayment(payment);

            return response.send(
                    "Payment verified and booking confirmed.",
                    BookingResponse.fromEntity(savedBooking),
                    HttpStatus.OK
            );
        } catch (IllegalStateException exception) {
            return error(exception.getMessage(), HttpStatus.FORBIDDEN);
        } catch (RazorpayException exception) {
            return error(
                    "Unable to verify the payment with Razorpay. Check the payment status before retrying.",
                    HttpStatus.BAD_GATEWAY
            );
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    // EXISTING ENDPOINT: GET ALL BOOKINGS.
    public ResponseEntity<CustomResponse> getAllBookings() {
        List<BookingResponse> bookings = bookingRepository.findAll()
                .stream()
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());

        return response.send("All Bookings", bookings, HttpStatus.OK);
    }

    // EXISTING ENDPOINT: GET BOOKING BY ID.
    public ResponseEntity<CustomResponse> getBookingById(Long id) {
        Optional<Booking> optionalBooking = bookingRepository.findById(id);

        if (optionalBooking.isEmpty()) {
            return error("Booking Not Found", HttpStatus.NOT_FOUND);
        }

        return response.send(
                "Booking Found",
                BookingResponse.fromEntity(optionalBooking.get()),
                HttpStatus.OK
        );
    }

    // EXISTING ENDPOINT: UPDATE BOOKING STATUS.
    public ResponseEntity<CustomResponse> updateBookingStatus(
            Long id,
            Booking booking) {
        Optional<Booking> optionalBooking = bookingRepository.findById(id);

        if (optionalBooking.isEmpty()) {
            return error("Booking Not Found", HttpStatus.NOT_FOUND);
        }

        if (booking == null
                || booking.getStatus() == null
                || booking.getStatus().isBlank()) {
            return error(
                    "Booking status is required.",
                    HttpStatus.BAD_REQUEST
            );
        }

        Booking existingBooking = optionalBooking.get();
        existingBooking.setStatus(booking.getStatus().trim());

        Booking updatedBooking = bookingRepository.save(existingBooking);

        return response.send(
                "Booking Status Updated Successfully",
                BookingResponse.fromEntity(updatedBooking),
                HttpStatus.OK
        );
    }

    // EXISTING ENDPOINT: DELETE BOOKING AND ITS ASSOCIATED RECORDS.
    @Transactional
    public ResponseEntity<CustomResponse> deleteBooking(Long id) {
        Optional<Booking> optionalBooking = bookingRepository.findById(id);

        if (optionalBooking.isEmpty()) {
            return error("Booking Not Found", HttpStatus.NOT_FOUND);
        }

        Booking booking = optionalBooking.get();

        bookingHotelRepository.findAll().stream()
                .filter(bh -> bh.getBooking() != null
                        && bh.getBooking().getId() == id)
                .forEach(bookingHotelRepository::delete);

        paymentRepository.findAll().stream()
                .filter(p -> p.getBooking() != null
                        && p.getBooking().getId() == id)
                .forEach(paymentRepository::delete);

        bookingRepository.delete(booking);

        return response.send(
                "Booking Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }
}