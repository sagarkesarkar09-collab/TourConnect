// src/main/java/com/rohit/services/AdminDashboardService.java

package com.rohit.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.dtos.AdminDashboardResponse;
import com.rohit.repostories.AdminRepository;
import com.rohit.repostories.BookingGuideRepository;
import com.rohit.repostories.BookingHotelRepository;
import com.rohit.repostories.BookingRepository;
import com.rohit.repostories.CategoryRepository;
import com.rohit.repostories.DestinationRepository;
import com.rohit.repostories.GuideRepository;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.repostories.HotelRepository;
import com.rohit.repostories.PaymentRepository;
import com.rohit.repostories.PlaceCategoryRepository;
import com.rohit.repostories.ReviewRepository;
import com.rohit.repostories.RoomRepository;
import com.rohit.repostories.TourPackageRepository;
import com.rohit.repostories.TouristPlaceRepository;
import com.rohit.repostories.TouristRepository;
import com.rohit.repostories.UserRepository;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private TouristRepository touristRepository;

    @Autowired
    private GuideRepository guideRepository;

    @Autowired
    private HotelOwnerRepository hotelOwnerRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private DestinationRepository destinationRepository;

    @Autowired
    private TouristPlaceRepository touristPlaceRepository;

    @Autowired
    private PlaceCategoryRepository placeCategoryRepository;

    @Autowired
    private TourPackageRepository tourPackageRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingHotelRepository bookingHotelRepository;

    @Autowired
    private BookingGuideRepository bookingGuideRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    public AdminDashboardResponse getDashboardData() {

        AdminDashboardResponse dashboard = new AdminDashboardResponse();

        dashboard.setUsers(userRepository.count());
        dashboard.setAdmins(adminRepository.count());
        dashboard.setTourists(touristRepository.count());
        dashboard.setGuides(guideRepository.count());
        dashboard.setHotelOwners(hotelOwnerRepository.count());

        dashboard.setCategories(categoryRepository.count());
        dashboard.setDestinations(destinationRepository.count());
        dashboard.setTouristPlaces(touristPlaceRepository.count());
        dashboard.setPlaceCategories(placeCategoryRepository.count());
        dashboard.setTourPackages(tourPackageRepository.count());

        dashboard.setHotels(hotelRepository.count());
        dashboard.setRooms(roomRepository.count());

        dashboard.setBookings(bookingRepository.count());
        dashboard.setBookingHotels(bookingHotelRepository.count());
        dashboard.setBookingGuides(bookingGuideRepository.count());

        dashboard.setPayments(paymentRepository.count());
        dashboard.setReviews(reviewRepository.count());

        return dashboard;
    }
}