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

import com.rohit.entities.Guide;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.GuideService;

@RestController
@RequestMapping("/api/v1/guide")
@CrossOrigin(origins = "http://localhost:5173")
public class GuideController {

    @Autowired
    private GuideService guideService;

    // =========================================
    // ADMIN: GET ALL GUIDES
    // GET /api/v1/guide/all
    // =========================================
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllGuides() {
        return guideService.getAllGuides();
    }

    // =========================================
    // ADMIN: GET GUIDE BY ID
    // GET /api/v1/guide/{id}
    // =========================================
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getGuideById(
            @PathVariable Long id) {

        return guideService.getGuideById(id);
    }

    // =========================================
    // ADMIN: ADD GUIDE
    // POST /api/v1/guide/add
    // =========================================
    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addGuide(
            @RequestBody Guide guide) {

        return guideService.addGuide(guide);
    }

    // =========================================
    // ADMIN: UPDATE GUIDE BY ID
    // PUT /api/v1/guide/update/{id}
    // =========================================
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateGuide(
            @PathVariable Long id,
            @RequestBody Guide guide) {

        return guideService.updateGuide(id, guide);
    }

    // =========================================
    // ADMIN: DELETE GUIDE
    // DELETE /api/v1/guide/delete/{id}
    // =========================================
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteGuide(
            @PathVariable Long id) {

        return guideService.deleteGuide(id);
    }

    // =========================================
    // GUIDE: GET MY DASHBOARD
    // GET /api/v1/guide/dashboard
    // =========================================
    @GetMapping("/dashboard")
    public ResponseEntity<CustomResponse> getMyDashboard() {
        return guideService.getMyDashboard();
    }

    // =========================================
    // GUIDE: GET MY PROFILE
    // GET /api/v1/guide/profile
    // =========================================
    @GetMapping("/profile")
    public ResponseEntity<CustomResponse> getMyProfile() {
        return guideService.getMyProfile();
    }

    // =========================================
    // GUIDE: UPDATE MY PROFILE
    // PUT /api/v1/guide/profile
    // =========================================
    @PutMapping("/profile")
    public ResponseEntity<CustomResponse> updateMyProfile(
            @RequestBody Guide guide) {

        return guideService.updateMyProfile(guide);
    }

    // =========================================
    // GUIDE: GET MY TOURS
    // GET /api/v1/guide/tours
    // =========================================
    @GetMapping("/tours")
    public ResponseEntity<CustomResponse> getMyTours() {
        return guideService.getMyTours();
    }

    // =========================================
    // GUIDE: GET MY BOOKINGS
    // GET /api/v1/guide/bookings
    // =========================================
    @GetMapping("/bookings")
    public ResponseEntity<CustomResponse> getMyBookings() {
        return guideService.getMyBookings();
    }
}