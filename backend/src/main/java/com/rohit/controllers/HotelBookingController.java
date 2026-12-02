package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.HotelBookingService;

@RestController
@RequestMapping("/api/v1/hotel-booking")
@CrossOrigin(origins = "http://localhost:5173")
public class HotelBookingController {

    @Autowired
    private HotelBookingService hotelBookingService;

    @GetMapping("/owner")
    @PreAuthorize("hasAuthority('HOTEL_OWNER')")
    public ResponseEntity<CustomResponse> getOwnerBookings() {

        return hotelBookingService.getOwnerBookings();
    }
}