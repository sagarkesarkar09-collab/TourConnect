// src/main/java/com/rohit/controllers/TouristController.java

package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rohit.entities.Tourist;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.TouristService;

@RestController
@RequestMapping("/api/v1/tourist")
@CrossOrigin(origins = "http://localhost:5173")
public class TouristController {

    @Autowired
    private TouristService touristService;

    // ADMIN: GET ALL TOURISTS
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllTourists() {
        return touristService.getAllTourists();
    }

    // ADMIN: GET TOURIST BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getTouristById(
            @PathVariable Long id) {
        return touristService.getTouristById(id);
    }

    // TOURIST: GET OWN PROFILE USING LOGGED-IN USER ID
    @GetMapping("/profile")
    public ResponseEntity<CustomResponse> getMyProfile() {
        return touristService.getMyProfile();
    }

    // TOURIST: UPDATE OWN PROFILE
    @PutMapping("/profile/update")
    public ResponseEntity<CustomResponse> updateMyProfile(
            @RequestBody Tourist tourist) {
        return touristService.updateMyProfile(tourist);
    }

    // ADMIN: UPDATE TOURIST BY TOURIST ID
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateTourist(
            @PathVariable Long id,
            @RequestBody Tourist tourist) {
        return touristService.updateTourist(id, tourist);
    }

    // ADMIN: DELETE TOURIST
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteTourist(
            @PathVariable Long id) {
        return touristService.deleteTourist(id);
    }
}