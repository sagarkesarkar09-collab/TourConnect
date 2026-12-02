// src/main/java/com/rohit/services/HotelService.java

package com.rohit.services;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.dtos.HotelDTO;
import com.rohit.entities.Hotel;
import com.rohit.entities.HotelOwner;
import com.rohit.entities.User;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.repostories.HotelRepository;
import com.rohit.repostories.UserRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class HotelService {

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private HotelOwnerRepository hotelOwnerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private Response response;

    // ==========================================
    // AUTHENTICATION HELPERS
    // ==========================================

    private Authentication getAuthentication() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {
            throw new IllegalStateException("User is not authenticated");
        }

        return authentication;
    }

    private boolean hasAuthority(
            Authentication authentication, String authority) {

        return authentication.getAuthorities()
                .stream()
                .anyMatch(item ->
                        authority.equals(item.getAuthority()));
    }

    private boolean isAdmin(Authentication authentication) {
        return hasAuthority(authentication, "ADMIN");
    }

    private boolean isTourist(Authentication authentication) {
        return hasAuthority(authentication, "TOURIST");
    }

    private boolean isHotelOwner(Authentication authentication) {
        return hasAuthority(authentication, "HOTEL_OWNER");
    }

    private HotelOwner getLoggedInHotelOwner(
            Authentication authentication) {

        String username = authentication.getName().trim();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Logged-in user not found"));

        return hotelOwnerRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Hotel owner profile not found for this user"));
    }

    private ResponseEntity<CustomResponse> ownerError(
            IllegalStateException exception) {

        String message = exception.getMessage();

        HttpStatus status =
                "User is not authenticated".equals(message)
                || "Logged-in user not found".equals(message)
                ? HttpStatus.UNAUTHORIZED
                : HttpStatus.FORBIDDEN;

        return response.send(message, null, status);
    }

    // ==========================================
    // ADD HOTEL
    // ADMIN or HOTEL_OWNER
    // ==========================================

    @Transactional
    public ResponseEntity<CustomResponse> addHotel(Hotel hotel) {
        try {
            Authentication authentication = getAuthentication();

            if (!isAdmin(authentication) && !isHotelOwner(authentication)) {
                return response.send(
                        "Only administrators and hotel owners can add hotels",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            if (hotel == null
                    || hotel.getName() == null
                    || hotel.getName().trim().isEmpty()
                    || hotel.getAddress() == null
                    || hotel.getAddress().trim().isEmpty()
                    || hotel.getCity() == null
                    || hotel.getCity().trim().isEmpty()) {

                return response.send(
                        "Hotel name, address and city are required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            if (hotel.getRating() != null
                    && (hotel.getRating() < 0 || hotel.getRating() > 5)) {

                return response.send(
                        "Rating must be between 0 and 5",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            HotelOwner owner;

            if (isAdmin(authentication)) {
                if (hotel.getHotelOwner() == null) {
                    return response.send(
                            "Please select a hotel owner",
                            null,
                            HttpStatus.BAD_REQUEST);
                }

                long ownerId = hotel.getHotelOwner().getId();

                owner = hotelOwnerRepository.findById(ownerId)
                        .orElse(null);

                if (owner == null) {
                    return response.send(
                            "Selected hotel owner was not found",
                            null,
                            HttpStatus.BAD_REQUEST);
                }
            } else {
                owner = getLoggedInHotelOwner(authentication);
            }

            if (hotel.getDestination() == null
                    || hotel.getDestination().getId() <= 0) {
                return response.send(
                        "Please select a valid destination",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            hotel.setId(0L);
            hotel.setName(hotel.getName().trim());
            hotel.setAddress(hotel.getAddress().trim());
            hotel.setCity(hotel.getCity().trim());
            hotel.setHotelOwner(owner);

            Hotel savedHotel = hotelRepository.save(hotel);

            return response.send(
                    "Hotel added successfully",
                    new HotelDTO(savedHotel),
                    HttpStatus.CREATED);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to add hotel. Check the hotel details and destination.",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ==========================================
    // GET ALL HOTELS
    // ADMIN: all hotels
    // TOURIST: all hotels
    // HOTEL_OWNER: their own hotels
    // ==========================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getAllHotels() {
        try {
            Authentication authentication = getAuthentication();

            List<Hotel> hotelList;

            if (isAdmin(authentication) || isTourist(authentication)) {
                hotelList = hotelRepository.findAll();

            } else if (isHotelOwner(authentication)) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                hotelList = hotelRepository
                        .findByHotelOwnerId(owner.getId());

            } else {
                return response.send(
                        "You are not authorized to view hotels",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            List<HotelDTO> hotels = hotelList.stream()
                    .map(HotelDTO::new)
                    .collect(Collectors.toList());

            return response.send(
                    "Hotels retrieved successfully",
                    hotels,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve hotels",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ==========================================
    // GET MY HOTELS
    // HOTEL_OWNER: own hotels
    // ADMIN: all hotels
    // ==========================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyHotels() {
        try {
            Authentication authentication = getAuthentication();

            List<Hotel> hotelList;

            if (isAdmin(authentication)) {
                hotelList = hotelRepository.findAll();

            } else if (isHotelOwner(authentication)) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                hotelList = hotelRepository
                        .findByHotelOwnerId(owner.getId());

            } else {
                return response.send(
                        "Only hotel owners and administrators can view this list",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            List<HotelDTO> hotels = hotelList.stream()
                    .map(HotelDTO::new)
                    .collect(Collectors.toList());

            return response.send(
                    "Your hotels retrieved successfully",
                    hotels,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve your hotels",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ==========================================
    // GET HOTEL BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getHotelById(Long id) {
        try {
            Authentication authentication = getAuthentication();

            Optional<Hotel> optionalHotel = hotelRepository.findById(id);

            if (optionalHotel.isEmpty()) {
                return response.send(
                        "Hotel not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Hotel hotel = optionalHotel.get();

            if (isTourist(authentication) || isAdmin(authentication)) {
                return response.send(
                        "Hotel retrieved successfully",
                        new HotelDTO(hotel),
                        HttpStatus.OK);
            }

            if (!isHotelOwner(authentication)) {
                return response.send(
                        "You are not authorized to access this hotel",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            HotelOwner owner = getLoggedInHotelOwner(authentication);

            if (hotel.getHotelOwner() == null
                    || hotel.getHotelOwner().getId() != owner.getId()) {
                return response.send(
                        "You are not authorized to access this hotel",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            return response.send(
                    "Hotel retrieved successfully",
                    new HotelDTO(hotel),
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to retrieve hotel",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ==========================================
    // UPDATE HOTEL
    // ADMIN or owning HOTEL_OWNER
    // ==========================================

    @Transactional
    public ResponseEntity<CustomResponse> updateHotel(
            Long id, Hotel hotel) {

        try {
            Authentication authentication = getAuthentication();

            if (!isAdmin(authentication) && !isHotelOwner(authentication)) {
                return response.send(
                        "Only administrators and hotel owners can update hotels",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            Optional<Hotel> optionalHotel = hotelRepository.findById(id);

            if (optionalHotel.isEmpty()) {
                return response.send(
                        "Hotel not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            if (hotel == null
                    || hotel.getName() == null
                    || hotel.getName().trim().isEmpty()
                    || hotel.getAddress() == null
                    || hotel.getAddress().trim().isEmpty()
                    || hotel.getCity() == null
                    || hotel.getCity().trim().isEmpty()) {

                return response.send(
                        "Hotel name, address and city are required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            if (hotel.getRating() != null
                    && (hotel.getRating() < 0 || hotel.getRating() > 5)) {
                return response.send(
                        "Rating must be between 0 and 5",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            Hotel existingHotel = optionalHotel.get();

            if (!isAdmin(authentication)) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                if (existingHotel.getHotelOwner() == null
                        || existingHotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You are not authorized to update this hotel",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            existingHotel.setName(hotel.getName().trim());
            existingHotel.setAddress(hotel.getAddress().trim());
            existingHotel.setCity(hotel.getCity().trim());
            existingHotel.setRating(hotel.getRating());

            if (isAdmin(authentication) && hotel.getHotelOwner() != null) {
                long ownerId = hotel.getHotelOwner().getId();

                HotelOwner newOwner = hotelOwnerRepository.findById(ownerId)
                        .orElse(null);

                if (newOwner == null) {
                    return response.send(
                            "Selected hotel owner was not found",
                            null,
                            HttpStatus.BAD_REQUEST);
                }

                existingHotel.setHotelOwner(newOwner);
            }

            if (hotel.getDestination() != null) {
                existingHotel.setDestination(hotel.getDestination());
            }

            Hotel updatedHotel = hotelRepository.save(existingHotel);

            return response.send(
                    "Hotel updated successfully",
                    new HotelDTO(updatedHotel),
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to update hotel",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ==========================================
    // DELETE HOTEL
    // ADMIN or owning HOTEL_OWNER
    // ==========================================

    @Transactional
    public ResponseEntity<CustomResponse> deleteHotel(Long id) {
        try {
            Authentication authentication = getAuthentication();

            if (!isAdmin(authentication) && !isHotelOwner(authentication)) {
                return response.send(
                        "Only administrators and hotel owners can delete hotels",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            Optional<Hotel> optionalHotel = hotelRepository.findById(id);

            if (optionalHotel.isEmpty()) {
                return response.send(
                        "Hotel not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Hotel hotel = optionalHotel.get();

            if (!isAdmin(authentication)) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                if (hotel.getHotelOwner() == null
                        || hotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You are not authorized to delete this hotel",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            hotelRepository.delete(hotel);

            return response.send(
                    "Hotel deleted successfully",
                    null,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        } catch (Exception exception) {
            exception.printStackTrace();

            return response.send(
                    "Unable to delete hotel. It may be linked to rooms or bookings.",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}