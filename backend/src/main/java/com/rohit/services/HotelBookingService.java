package com.rohit.services;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.entities.Booking;
import com.rohit.entities.BookingHotel;
import com.rohit.entities.HotelOwner;
import com.rohit.entities.User;
import com.rohit.repostories.BookingHotelRepository;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.repostories.UserRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class HotelBookingService {

    @Autowired
    private BookingHotelRepository bookingHotelRepository;

    @Autowired
    private HotelOwnerRepository hotelOwnerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private Response response;

    private HotelOwner getLoggedInHotelOwner() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {

            throw new AccessDeniedException(
                    "You must log in to view hotel bookings."
            );
        }

        String username = authentication.getName().trim();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AccessDeniedException(
                        "The logged-in user was not found."
                ));

        Optional<HotelOwner> owner =
                hotelOwnerRepository.findByUserId(user.getId());

        return owner.orElseThrow(() -> new AccessDeniedException(
                "No hotel-owner profile is linked to this account."
        ));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getOwnerBookings() {

        HotelOwner owner = getLoggedInHotelOwner();

        List<BookingHotel> records =
                bookingHotelRepository
                        .findByHotel_HotelOwner_Id(owner.getId());

        // Deduplicate bookings if a booking has multiple hotel records.
        Map<Long, Map<String, Object>> uniqueBookings =
                new LinkedHashMap<>();

        for (BookingHotel record : records) {

            if (record == null || record.getBooking() == null) {
                continue;
            }

            Booking booking = record.getBooking();

            Map<String, Object> item =
                    uniqueBookings.computeIfAbsent(
                            booking.getId(),
                            ignored -> {
                                Map<String, Object> data =
                                        new LinkedHashMap<>();

                                data.put("id", booking.getId());

                                data.put(
                                        "guestName",
                                        booking.getTourist() == null
                                                ? null
                                                : booking.getTourist().getName()
                                );

                                data.put(
                                        "touristName",
                                        booking.getTourist() == null
                                                ? null
                                                : booking.getTourist().getName()
                                );

                                data.put(
                                        "startDate",
                                        booking.getStartDate()
                                );

                                data.put(
                                        "endDate",
                                        booking.getEndDate()
                                );

                                data.put(
                                        "bookingDate",
                                        booking.getBookingDate()
                                );

                                data.put(
                                        "status",
                                        booking.getStatus()
                                );

                                data.put(
                                        "totalAmount",
                                        booking.getTotalAmount()
                                );

                                data.put(
                                        "travellers",
                                        booking.getTravellers()
                                );

                                data.put("hotels", new ArrayList<Map<String, Object>>());

                                return data;
                            }
                    );

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> hotels =
                    (List<Map<String, Object>>) item.get("hotels");

            Map<String, Object> hotelData = new LinkedHashMap<>();

            hotelData.put("hotelId", record.getHotel().getId());
            hotelData.put("hotelName", record.getHotel().getName());
            hotelData.put("numberOfRooms", record.getNumberOfRooms());
            hotelData.put("amount", record.getAmount());

            hotelData.put(
                    "roomId",
                    record.getRoom() == null
                            ? null
                            : record.getRoom().getId()
            );

            hotelData.put(
                    "roomNumber",
                    record.getRoom() == null
                            ? null
                            : record.getRoom().getRoomNumber()
            );

            hotels.add(hotelData);

            // Keep the first associated hotel name for the table.
            item.putIfAbsent("hotelName", record.getHotel().getName());
        }

        return response.send(
                "Hotel Bookings Retrieved Successfully",
                new ArrayList<>(uniqueBookings.values()),
                HttpStatus.OK
        );
    }
}