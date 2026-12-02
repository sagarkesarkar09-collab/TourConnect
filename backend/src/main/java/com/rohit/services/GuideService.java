package com.rohit.services;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.entities.Booking;
import com.rohit.entities.BookingGuide;
import com.rohit.entities.Destination;
import com.rohit.entities.Guide;
import com.rohit.entities.TourPackage;
import com.rohit.entities.User;

import com.rohit.repostories.BookingGuideRepository;
import com.rohit.repostories.BookingRepository;
import com.rohit.repostories.GuideRepository;
import com.rohit.repostories.TourPackageRepository;
import com.rohit.repostories.UserRepository;

import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.GuideDashboardResponse;
import com.rohit.response_wrapper.GuideDashboardResponse.GuideBookingItem;
import com.rohit.response_wrapper.GuideDashboardResponse.GuideProfile;
import com.rohit.response_wrapper.GuideDashboardResponse.GuideTourItem;
import com.rohit.response_wrapper.Response;

@Service
public class GuideService {

    @Autowired
    private GuideRepository guideRepository;

    @Autowired
    private BookingGuideRepository bookingGuideRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TourPackageRepository tourPackageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private Response response;

    // =====================================================
    // ADMIN: GET ALL GUIDES
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getAllGuides() {

        return response.send(
                "Guides Fetched Successfully",
                guideRepository.findAll(),
                HttpStatus.OK
        );
    }

    // =====================================================
    // ADMIN: GET GUIDE BY ID
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getGuideById(Long id) {

        Optional<Guide> optionalGuide = guideRepository.findById(id);

        if (optionalGuide.isEmpty()) {
            return response.send(
                    "Guide Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        return response.send(
                "Guide Fetched Successfully",
                optionalGuide.get(),
                HttpStatus.OK
        );
    }

    // =====================================================
    // ADMIN: ADD GUIDE
    // =====================================================

    @Transactional
    public ResponseEntity<CustomResponse> addGuide(Guide guide) {

        if (guide == null) {
            return response.send(
                    "Guide details are required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (isBlank(guide.getName())) {
            return response.send(
                    "Guide name is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        Guide savedGuide = guideRepository.save(guide);

        return response.send(
                "Guide Added Successfully",
                savedGuide,
                HttpStatus.CREATED
        );
    }

    // =====================================================
    // ADMIN: UPDATE GUIDE
    // =====================================================

    @Transactional
    public ResponseEntity<CustomResponse> updateGuide(
            Long id,
            Guide guide) {

        if (guide == null) {
            return response.send(
                    "Guide details are required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        Optional<Guide> optionalGuide = guideRepository.findById(id);

        if (optionalGuide.isEmpty()) {
            return response.send(
                    "Guide Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        if (isBlank(guide.getName())) {
            return response.send(
                    "Guide name is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        Guide existingGuide = optionalGuide.get();

        existingGuide.setName(guide.getName().trim());
        existingGuide.setPhone(guide.getPhone());
        existingGuide.setEmail(guide.getEmail());
        existingGuide.setExperience(guide.getExperience());

        Guide updatedGuide = guideRepository.save(existingGuide);

        return response.send(
                "Guide Updated Successfully",
                updatedGuide,
                HttpStatus.OK
        );
    }

    // =====================================================
    // ADMIN: DELETE GUIDE
    // =====================================================

    @Transactional
    public ResponseEntity<CustomResponse> deleteGuide(Long id) {

        Optional<Guide> optionalGuide = guideRepository.findById(id);

        if (optionalGuide.isEmpty()) {
            return response.send(
                    "Guide Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        guideRepository.delete(optionalGuide.get());

        return response.send(
                "Guide Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }

    // =====================================================
    // HELPER: GET LOGGED-IN GUIDE
    // =====================================================

    private Guide getLoggedInGuide() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {

            throw new AccessDeniedException(
                    "You must log in to access the guide account."
            );
        }

        User user = userRepository
                .findByUsername(authentication.getName().trim())
                .orElseThrow(() -> new AccessDeniedException(
                        "The authenticated user account was not found."
                ));

        return guideRepository.findByUserId(user.getId())
                .orElseThrow(() -> new AccessDeniedException(
                        "No guide profile is linked to this login account."
                ));
    }

    // =====================================================
    // GUIDE: GET MY PROFILE
    // GET /api/v1/guide/profile
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyProfile() {

        Guide guide = getLoggedInGuide();

        GuideProfile profile = new GuideProfile(
                guide.getId(),
                guide.getName(),
                guide.getPhone(),
                guide.getEmail(),
                guide.getExperience()
        );

        return response.send(
                "Guide Profile Fetched Successfully",
                profile,
                HttpStatus.OK
        );
    }

    // =====================================================
    // GUIDE: UPDATE MY PROFILE
    // PUT /api/v1/guide/profile
    // =====================================================

    @Transactional
    public ResponseEntity<CustomResponse> updateMyProfile(
            Guide updatedData) {

        if (updatedData == null) {
            return response.send(
                    "Profile details are required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (isBlank(updatedData.getName())) {
            return response.send(
                    "Name is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (isBlank(updatedData.getEmail())) {
            return response.send(
                    "Email is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        Guide guide = getLoggedInGuide();

        guide.setName(updatedData.getName().trim());
        guide.setEmail(updatedData.getEmail().trim());

        guide.setPhone(
                updatedData.getPhone() == null
                        ? null
                        : updatedData.getPhone().trim()
        );

        guide.setExperience(updatedData.getExperience());

        Guide savedGuide = guideRepository.save(guide);

        GuideProfile profile = new GuideProfile(
                savedGuide.getId(),
                savedGuide.getName(),
                savedGuide.getPhone(),
                savedGuide.getEmail(),
                savedGuide.getExperience()
        );

        return response.send(
                "Guide Profile Updated Successfully",
                profile,
                HttpStatus.OK
        );
    }

    // =====================================================
    // HELPER: COLLECT ALL BOOKINGS FOR A GUIDE
    // =====================================================

    private Map<Long, GuideBookingItem> collectGuideBookings(Guide guide) {

        Map<Long, GuideBookingItem> uniqueBookings =
                new LinkedHashMap<>();

        // Bookings assigned through TourPackage.guide.
        List<Booking> packageBookings =
                bookingRepository.findByTourPackage_Guide_Id(
                        guide.getId()
                );

        for (Booking booking : packageBookings) {

            if (booking == null) {
                continue;
            }

            TourPackage tourPackage = booking.getTourPackage();

            String touristName = booking.getTourist() == null
                    ? null
                    : booking.getTourist().getName();

            Integer numberOfDays = tourPackage == null
                    ? null
                    : tourPackage.getDurationDays();

            GuideBookingItem item = new GuideBookingItem(
                    booking.getId(),
                    touristName,
                    tourPackage == null ? null : tourPackage.getName(),
                    booking.getStatus(),
                    booking.getBookingDate() == null
                            ? null
                            : booking.getBookingDate().toString(),
                    booking.getStartDate() == null
                            ? null
                            : booking.getStartDate().toString(),
                    booking.getEndDate() == null
                            ? null
                            : booking.getEndDate().toString(),
                    numberOfDays,
                    booking.getTotalAmount()
            );

            uniqueBookings.put(booking.getId(), item);
        }

        // Preserve existing BookingGuide assignments.
        List<BookingGuide> assignments =
                bookingGuideRepository.findByGuideId(guide.getId());

        for (BookingGuide assignment : assignments) {

            if (assignment == null || assignment.getBooking() == null) {
                continue;
            }

            Booking booking = assignment.getBooking();
            TourPackage tourPackage = booking.getTourPackage();

            String touristName = booking.getTourist() == null
                    ? null
                    : booking.getTourist().getName();

            Double amount = assignment.getAmount() != null
                    ? assignment.getAmount()
                    : booking.getTotalAmount();

            GuideBookingItem item = new GuideBookingItem(
                    booking.getId(),
                    touristName,
                    tourPackage == null ? null : tourPackage.getName(),
                    booking.getStatus(),
                    booking.getBookingDate() == null
                            ? null
                            : booking.getBookingDate().toString(),
                    booking.getStartDate() == null
                            ? null
                            : booking.getStartDate().toString(),
                    booking.getEndDate() == null
                            ? null
                            : booking.getEndDate().toString(),
                    assignment.getNumberOfDays(),
                    amount
            );

            uniqueBookings.put(booking.getId(), item);
        }

        return uniqueBookings;
    }

    // =====================================================
    // GUIDE: GET MY BOOKINGS
    // GET /api/v1/guide/bookings
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyBookings() {

        Guide guide = getLoggedInGuide();

        List<GuideBookingItem> bookings =
                new ArrayList<>(collectGuideBookings(guide).values());

        return response.send(
                "My Assigned Bookings",
                bookings,
                HttpStatus.OK
        );
    }

    // =====================================================
    // HELPER: GET ALL DESTINATION NAMES FROM A TOUR PACKAGE
    // =====================================================

    private String getDestinationNames(TourPackage tourPackage) {

        if (tourPackage == null
                || tourPackage.getDestinations() == null
                || tourPackage.getDestinations().isEmpty()) {

            return null;
        }

        return tourPackage.getDestinations()
                .stream()
                .filter(destination -> destination != null)
                .map(Destination::getName)
                .filter(name -> name != null && !name.isBlank())
                .collect(Collectors.joining(", "));
    }

    // =====================================================
    // GUIDE: GET MY ASSIGNED TOURS
    // GET /api/v1/guide/tours
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyTours() {

        Guide guide = getLoggedInGuide();

        List<TourPackage> assignedPackages =
                tourPackageRepository.findByGuideId(guide.getId());

        Map<Long, GuideTourItem> uniqueTours =
                new LinkedHashMap<>();

        for (TourPackage tourPackage : assignedPackages) {

            if (tourPackage == null) {
                continue;
            }

            // UPDATED: supports multiple destinations.
            String destinationName =
                    getDestinationNames(tourPackage);

            uniqueTours.put(
                    tourPackage.getId(),
                    new GuideTourItem(
                            tourPackage.getId(),
                            tourPackage.getName(),
                            destinationName,
                            tourPackage.getDurationDays(),
                            tourPackage.getPrice()
                    )
            );
        }

        return response.send(
                "My Assigned Tours",
                new ArrayList<>(uniqueTours.values()),
                HttpStatus.OK
        );
    }

    // =====================================================
    // GUIDE: GET DASHBOARD SUMMARY
    // GET /api/v1/guide/dashboard
    // =====================================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyDashboard() {

        Guide guide = getLoggedInGuide();

        Map<Long, GuideBookingItem> uniqueBookings =
                collectGuideBookings(guide);

        Map<Long, GuideTourItem> uniqueTours =
                new LinkedHashMap<>();

        List<TourPackage> assignedPackages =
                tourPackageRepository.findByGuideId(guide.getId());

        for (TourPackage tourPackage : assignedPackages) {

            if (tourPackage == null) {
                continue;
            }

            // UPDATED: supports multiple destinations.
            String destinationName =
                    getDestinationNames(tourPackage);

            uniqueTours.put(
                    tourPackage.getId(),
                    new GuideTourItem(
                            tourPackage.getId(),
                            tourPackage.getName(),
                            destinationName,
                            tourPackage.getDurationDays(),
                            tourPackage.getPrice()
                    )
            );
        }

        GuideProfile profile = new GuideProfile(
                guide.getId(),
                guide.getName(),
                guide.getPhone(),
                guide.getEmail(),
                guide.getExperience()
        );

        List<GuideBookingItem> bookings =
                new ArrayList<>(uniqueBookings.values());

        GuideDashboardResponse dashboard =
                new GuideDashboardResponse(
                        profile,
                        bookings.size(),
                        uniqueTours.size(),
                        new ArrayList<>(uniqueTours.values()),
                        bookings
                );

        return response.send(
                "Guide Dashboard",
                dashboard,
                HttpStatus.OK
        );
    }

    // =====================================================
    // HELPER
    // =====================================================

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}