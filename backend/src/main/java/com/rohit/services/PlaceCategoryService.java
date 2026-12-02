
package com.rohit.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.Category;
import com.rohit.entities.PlaceCategory;
import com.rohit.entities.TouristPlace;
import com.rohit.repostories.PlaceCategoryRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class PlaceCategoryService {

    @Autowired
    private Response response;

    @Autowired
    private PlaceCategoryRepository placeCategoryRepository;

    // Add place-category assignment
    public ResponseEntity<CustomResponse> addPlaceCategory(
            PlaceCategory placeCategory) {

        PlaceCategory saved =
                placeCategoryRepository.save(placeCategory);

        return response.send(
                "Place Category Added Successfully",
                toResponsePlaceCategory(saved),
                HttpStatus.CREATED
        );
    }

    // Get all assignments
    public ResponseEntity<CustomResponse> getAllPlaceCategories() {

        List<PlaceCategory> assignments =
                placeCategoryRepository.findAll();

        List<PlaceCategory> result = assignments.stream()
                .map(this::toResponsePlaceCategory)
                .toList();

        return response.send(
                "Place Categories Fetched Successfully",
                result,
                HttpStatus.OK
        );
    }

    // Get assignment by ID
    public ResponseEntity<CustomResponse> getPlaceCategoryById(long id) {

        Optional<PlaceCategory> optional =
                placeCategoryRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Place Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        return response.send(
                "Place Category Fetched Successfully",
                toResponsePlaceCategory(optional.get()),
                HttpStatus.OK
        );
    }

    // Update assignment
    public ResponseEntity<CustomResponse> updatePlaceCategory(
            long id,
            PlaceCategory placeCategory) {

        Optional<PlaceCategory> optional =
                placeCategoryRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Place Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        PlaceCategory existing = optional.get();

        existing.setTouristPlace(placeCategory.getTouristPlace());
        existing.setCategory(placeCategory.getCategory());

        PlaceCategory updated =
                placeCategoryRepository.save(existing);

        return response.send(
                "Place Category Updated Successfully",
                toResponsePlaceCategory(updated),
                HttpStatus.OK
        );
    }

    // Delete assignment
    public ResponseEntity<CustomResponse> deletePlaceCategory(long id) {

        if (!placeCategoryRepository.existsById(id)) {
            return response.send(
                    "Place Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        placeCategoryRepository.deleteById(id);

        return response.send(
                "Place Category Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }

    // Prevent recursive serialization by returning simplified objects.
    private PlaceCategory toResponsePlaceCategory(
            PlaceCategory assignment) {

        PlaceCategory result = new PlaceCategory();
        result.setId(assignment.getId());

        if (assignment.getTouristPlace() != null) {
            TouristPlace place = new TouristPlace();
            place.setId(assignment.getTouristPlace().getId());
            place.setName(assignment.getTouristPlace().getName());
            result.setTouristPlace(place);
        }

        if (assignment.getCategory() != null) {
            Category category = new Category();
            category.setId(assignment.getCategory().getId());
            category.setName(assignment.getCategory().getName());
            result.setCategory(category);
        }

        return result;
    }
}
