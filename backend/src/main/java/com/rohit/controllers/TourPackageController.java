
package com.rohit.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.rohit.entities.TourPackage;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.TourPackageService;

@RestController
@RequestMapping("/api/v1/tour-package")
@CrossOrigin(origins = "http://localhost:5173")
public class TourPackageController {

    @Autowired
    private TourPackageService tourPackageService;

    // ADD TOUR PACKAGE
    @PostMapping("/add")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> addTourPackage(
            @RequestBody TourPackage tourPackage) {
        return tourPackageService.addTourPackage(tourPackage);
    }

    // ADD TOUR PACKAGE WITH IMAGES
    @PostMapping(
            value = "/add-with-images",
            consumes = "multipart/form-data"
    )
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> addTourPackageWithImages(
            @RequestPart("tourPackage") String tourPackageJson,
            @RequestPart(value = "images", required = false)
                    MultipartFile[] images) {
        return tourPackageService.addTourPackageWithImages(
                tourPackageJson, images);
    }

    // UPLOAD IMAGES USING THE URL EXPECTED BY YOUR FRONTEND
    @PostMapping(
            value = "/upload-images/{id}",
            consumes = "multipart/form-data"
    )
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> uploadImages(
            @PathVariable long id,
            @RequestParam("images") MultipartFile[] images) {
        return tourPackageService.uploadImages(id, images);
    }

    // KEEP THE EXISTING UPLOAD URL WORKING
    @PostMapping(
            value = "/{id}/images",
            consumes = "multipart/form-data"
    )
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> uploadImagesExistingRoute(
            @PathVariable long id,
            @RequestPart("images") MultipartFile[] images) {
        return tourPackageService.uploadImages(id, images);
    }

    // GET ALL TOUR PACKAGES
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllTourPackages() {
        return tourPackageService.getAllTourPackages();
    }

    // GET TOUR PACKAGE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getTourPackageById(
            @PathVariable long id) {
        return tourPackageService.getTourPackageById(id);
    }

    // UPDATE TOUR PACKAGE
    @PutMapping("/update/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> updateTourPackage(
            @PathVariable long id,
            @RequestBody TourPackage tourPackage) {
        return tourPackageService.updateTourPackage(id, tourPackage);
    }

    // ASSIGN GUIDE
    @PatchMapping("/{id}/assign-guide")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> assignGuide(
            @PathVariable long id,
            @RequestBody Map<String, Long> request) {
        Long guideId = request == null ? null : request.get("guideId");
        return tourPackageService.assignGuide(id, guideId);
    }

    // REMOVE GUIDE
    @PatchMapping("/{id}/unassign-guide")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> unassignGuide(
            @PathVariable long id) {
        return tourPackageService.unassignGuide(id);
    }

    // ASSIGN HOTEL
    @PatchMapping("/{id}/assign-hotel")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> assignHotel(
            @PathVariable long id,
            @RequestBody Map<String, Long> request) {
        Long hotelId = request == null ? null : request.get("hotelId");
        return tourPackageService.assignHotel(id, hotelId);
    }

    // REMOVE HOTEL
    @PatchMapping("/{id}/unassign-hotel")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> unassignHotel(
            @PathVariable long id) {
        return tourPackageService.unassignHotel(id);
    }

    // DELETE TOUR PACKAGE
    @DeleteMapping("/delete/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> deleteTourPackage(
            @PathVariable long id) {
        return tourPackageService.deleteTourPackage(id);
    }
}
