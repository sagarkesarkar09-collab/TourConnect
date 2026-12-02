// src/main/java/com/rohit/services/TouristService.java

package com.rohit.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.entities.Tourist;
import com.rohit.repostories.TouristRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class TouristService {

    @Autowired
    private TouristRepository touristRepository;

    @Autowired
    private Response response;

    // Get the logged-in user's database ID from the authentication name.
    private Long getLoggedInUserId() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {
            return null;
        }

        try {
            return Long.valueOf(authentication.getName());
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    // ADMIN: GET ALL TOURISTS
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getAllTourists() {
        try {
            List<Tourist> tourists = touristRepository.findAll();

            return response.send(
                    "Tourists retrieved successfully",
                    tourists,
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve tourists",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // ADMIN: GET TOURIST BY ID
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getTouristById(Long id) {
        try {
            Optional<Tourist> tourist = touristRepository.findById(id);

            if (tourist.isEmpty()) {
                return response.send(
                        "Tourist not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            return response.send(
                    "Tourist retrieved successfully",
                    tourist.get(),
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve tourist",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // TOURIST: GET OWN PROFILE USING USER ID
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyProfile() {
        try {
            Long userId = getLoggedInUserId();

            if (userId == null) {
                return response.send(
                        "Unable to identify the logged-in user. Check your JWT authentication.",
                        null,
                        HttpStatus.UNAUTHORIZED
                );
            }

            Optional<Tourist> tourist =
                    touristRepository.findByUserId(userId);

            if (tourist.isEmpty()) {
                return response.send(
                        "No tourist profile exists for this user",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            return response.send(
                    "Tourist profile retrieved successfully",
                    tourist.get(),
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve tourist profile",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // TOURIST: UPDATE OWN PROFILE USING USER ID
    @Transactional
    public ResponseEntity<CustomResponse> updateMyProfile(Tourist tourist) {
        try {
            if (tourist == null) {
                return response.send(
                        "Tourist details are required",
                        null,
                        HttpStatus.BAD_REQUEST
                );
            }

            Long userId = getLoggedInUserId();

            if (userId == null) {
                return response.send(
                        "Unable to identify the logged-in user. Check your JWT authentication.",
                        null,
                        HttpStatus.UNAUTHORIZED
                );
            }

            Optional<Tourist> optionalTourist =
                    touristRepository.findByUserId(userId);

            if (optionalTourist.isEmpty()) {
                return response.send(
                        "No tourist profile exists for this user",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            Tourist existing = optionalTourist.get();

            if (tourist.getName() != null) {
                existing.setName(tourist.getName().trim());
            }

            if (tourist.getPhone() != null) {
                existing.setPhone(tourist.getPhone().trim());
            }

            if (tourist.getAddress() != null) {
                existing.setAddress(tourist.getAddress().trim());
            }

            Tourist updated = touristRepository.save(existing);

            return response.send(
                    "Tourist profile updated successfully",
                    updated,
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to update tourist profile",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // ADMIN: UPDATE TOURIST BY TOURIST ID
    @Transactional
    public ResponseEntity<CustomResponse> updateTourist(
            Long id, Tourist tourist) {
        try {
            if (tourist == null) {
                return response.send(
                        "Tourist details are required",
                        null,
                        HttpStatus.BAD_REQUEST
                );
            }

            Optional<Tourist> optionalTourist =
                    touristRepository.findById(id);

            if (optionalTourist.isEmpty()) {
                return response.send(
                        "Tourist not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            Tourist existing = optionalTourist.get();

            if (tourist.getName() != null) {
                existing.setName(tourist.getName().trim());
            }

            if (tourist.getPhone() != null) {
                existing.setPhone(tourist.getPhone().trim());
            }

            if (tourist.getAddress() != null) {
                existing.setAddress(tourist.getAddress().trim());
            }

            Tourist updated = touristRepository.save(existing);

            return response.send(
                    "Tourist updated successfully",
                    updated,
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to update tourist",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // ADMIN: DELETE TOURIST
    @Transactional
    public ResponseEntity<CustomResponse> deleteTourist(Long id) {
        try {
            Optional<Tourist> tourist =
                    touristRepository.findById(id);

            if (tourist.isEmpty()) {
                return response.send(
                        "Tourist not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            touristRepository.delete(tourist.get());

            return response.send(
                    "Tourist deleted successfully",
                    null,
                    HttpStatus.OK
            );
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to delete tourist. Check linked bookings or records.",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}