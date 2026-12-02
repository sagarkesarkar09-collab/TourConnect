// src/main/java/com/rohit/controllers/HotelController.java

package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rohit.entities.Hotel;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.HotelService;

@RestController
@RequestMapping("/api/v1/hotel")
@CrossOrigin(origins = "http://localhost:5173")
public class HotelController {

    @Autowired
    private HotelService hotelService;

    // ADD HOTEL
    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addHotel(
            @RequestBody Hotel hotel) {

        return hotelService.addHotel(hotel);
    }

    // GET ALL HOTELS
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllHotels() {

        return hotelService.getAllHotels();
    }

    // GET HOTELS FOR THE LOGGED-IN OWNER
    @GetMapping("/my-hotels")
    public ResponseEntity<CustomResponse> getMyHotels() {

        return hotelService.getMyHotels();
    }

    // GET HOTEL BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getHotelById(
            @PathVariable Long id) {

        return hotelService.getHotelById(id);
    }

    // UPDATE HOTEL
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateHotel(
            @PathVariable Long id,
            @RequestBody Hotel hotel) {

        return hotelService.updateHotel(id, hotel);
    }

    // DELETE HOTEL
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteHotel(
            @PathVariable Long id) {

        return hotelService.deleteHotel(id);
    }
}