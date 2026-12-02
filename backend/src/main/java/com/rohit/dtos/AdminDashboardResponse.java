package com.rohit.dtos;

import lombok.Data;

@Data
public class AdminDashboardResponse {

    private long users;
    private long admins;
    private long tourists;
    private long guides;
    private long hotelOwners;

    private long categories;
    private long destinations;
    private long touristPlaces;
    private long placeCategories;
    private long tourPackages;

    private long hotels;
    private long rooms;

    private long bookings;
    private long bookingHotels;
    private long bookingGuides;

    private long payments;
    private long reviews;
}
