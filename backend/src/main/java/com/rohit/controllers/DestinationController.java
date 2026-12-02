package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.rohit.entities.Destination;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.DestinationService;

@RestController
@RequestMapping("/api/v1/destination")
@CrossOrigin(origins = "http://localhost:5173")
public class DestinationController {

    @Autowired
    private DestinationService destinationService;

    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addDestination(
            @RequestBody Destination destination) {
        return destinationService.addDestination(destination);
    }

    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllDestinations() {
        return destinationService.getAllDestinations();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getDestinationById(
            @PathVariable long id) {
        return destinationService.getDestinationById(id);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateDestination(
            @PathVariable long id,
            @RequestBody Destination destination) {
        return destinationService.updateDestination(id, destination);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteDestination(
            @PathVariable long id) {
        return destinationService.deleteDestination(id);
    }
}