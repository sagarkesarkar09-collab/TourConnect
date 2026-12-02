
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

import com.rohit.entities.PlaceCategory;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.PlaceCategoryService;

@RestController
@RequestMapping("/api/v1/place-category")
@CrossOrigin(origins = "http://localhost:5173")
public class PlaceCategoryController {

    @Autowired
    private PlaceCategoryService placeCategoryService;

    // Add a place-category assignment
    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addPlaceCategory(
            @RequestBody PlaceCategory placeCategory) {

        return placeCategoryService.addPlaceCategory(placeCategory);
    }

    // Get all place-category assignments
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllPlaceCategories() {

        return placeCategoryService.getAllPlaceCategories();
    }

    // Get assignment by ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getPlaceCategoryById(
            @PathVariable("id") long id) {

        return placeCategoryService.getPlaceCategoryById(id);
    }

    // Update assignment
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updatePlaceCategory(
            @PathVariable("id") long id,
            @RequestBody PlaceCategory placeCategory) {

        return placeCategoryService.updatePlaceCategory(
                id,
                placeCategory
        );
    }

    // Delete assignment
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deletePlaceCategory(
            @PathVariable("id") long id) {

        return placeCategoryService.deletePlaceCategory(id);
    }
}
