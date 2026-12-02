package com.rohit.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.rohit.dtos.HotelOwnerRequest;
import com.rohit.services.HotelOwnerAdminService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/hotel-owners")
@CrossOrigin(origins = "http://localhost:5173")
public class HotelOwnerAdminController {

    private final HotelOwnerAdminService hotelOwnerAdminService;

    public HotelOwnerAdminController(
            HotelOwnerAdminService hotelOwnerAdminService) {
        this.hotelOwnerAdminService = hotelOwnerAdminService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<?> createHotelOwner(
            @Valid @RequestBody HotelOwnerRequest request) {

        try {
            String message =
                    hotelOwnerAdminService.createHotelOwner(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(java.util.Map.of("message", message));

        } catch (IllegalArgumentException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(java.util.Map.of(
                            "message", exception.getMessage()));
        }
    }
}