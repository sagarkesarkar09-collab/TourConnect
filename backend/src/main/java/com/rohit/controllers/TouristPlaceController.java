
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

import com.rohit.entities.TouristPlace;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.TouristPlaceService;

@RestController
@RequestMapping("/api/v1/tourist-place")
@CrossOrigin(origins = "http://localhost:5173")
public class TouristPlaceController {

    @Autowired
    private TouristPlaceService touristPlaceService;

    // Add tourist place - ADMIN permission is enforced by SecurityConfiguration
    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addTouristPlace(
            @RequestBody TouristPlace touristPlace) {
        return touristPlaceService.addTouristPlace(touristPlace);
    }

    // Get all tourist places
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllTouristPlaces() {
        return touristPlaceService.getAllTouristPlaces();
    }

    // Get tourist place by ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getTouristPlaceById(
            @PathVariable long id) {
        return touristPlaceService.getTouristPlaceById(id);
    }

    // Update tourist place - ADMIN permission is enforced by SecurityConfiguration
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateTouristPlace(
            @PathVariable long id,
            @RequestBody TouristPlace touristPlace) {
        return touristPlaceService.updateTouristPlace(id, touristPlace);
    }

    // Delete tourist place - ADMIN permission is enforced by SecurityConfiguration
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteTouristPlace(
            @PathVariable long id) {
        return touristPlaceService.deleteTouristPlace(id);
    }
}
