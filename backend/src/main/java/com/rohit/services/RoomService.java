package com.rohit.services;

import java.util.ArrayList;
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

import com.rohit.dtos.RoomDTO;
import com.rohit.entities.Hotel;
import com.rohit.entities.HotelOwner;
import com.rohit.entities.Room;
import com.rohit.entities.User;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.repostories.HotelRepository;
import com.rohit.repostories.RoomRepository;
import com.rohit.repostories.UserRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class RoomService {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private HotelOwnerRepository hotelOwnerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private Response response;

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
            Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> role.equals(authority.getAuthority()));
    }

    private HotelOwner getLoggedInHotelOwner(
            Authentication authentication) {

        String username = authentication.getName().trim();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalStateException("Logged-in user not found"));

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

    // ADD ROOM: ADMIN OR HOTEL_OWNER
    @Transactional
    public ResponseEntity<CustomResponse> addRoom(Room room) {
        try {
            Authentication authentication = getAuthentication();

            if (!hasAuthority(authentication, "ADMIN")
                    && !hasAuthority(authentication, "HOTEL_OWNER")) {
                return response.send(
                        "Only administrators and hotel owners can add rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            if (room == null || room.getHotel() == null
                    || room.getHotel().getId() <= 0) {
                return response.send(
                        "Valid Hotel ID is required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            Optional<Hotel> optionalHotel =
                    hotelRepository.findById(room.getHotel().getId());

            if (optionalHotel.isEmpty()) {
                return response.send(
                        "Hotel not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Hotel hotel = optionalHotel.get();

            if (!hasAuthority(authentication, "ADMIN")) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                if (hotel.getHotelOwner() == null
                        || hotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You can only add rooms to your own hotels",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            if (room.getPrice() == null || room.getPrice() < 0
                    || room.getCapacity() == null || room.getCapacity() < 1) {
                return response.send(
                        "A valid room price and capacity are required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            room.setId(0L);
            room.setHotel(hotel);

            Room savedRoom = roomRepository.save(room);

            return response.send(
                    "Room added successfully",
                    new RoomDTO(savedRoom),
                    HttpStatus.CREATED);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }

    // GET ALL ROOMS: ADMIN ONLY
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getAllRooms() {
        try {
            Authentication authentication = getAuthentication();

            if (!hasAuthority(authentication, "ADMIN")) {
                return response.send(
                        "Only administrators can view all rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            List<RoomDTO> rooms = roomRepository.findAll()
                    .stream()
                    .map(RoomDTO::new)
                    .collect(Collectors.toList());

            return response.send("All rooms retrieved", rooms, HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }

    // GET ROOMS BELONGING TO THE LOGGED-IN OWNER
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getMyRooms() {
        try {
            Authentication authentication = getAuthentication();

            List<RoomDTO> roomDTOs = new ArrayList<>();

            if (hasAuthority(authentication, "ADMIN")) {
                roomDTOs = roomRepository.findAll()
                        .stream()
                        .map(RoomDTO::new)
                        .collect(Collectors.toList());

                return response.send(
                        "Rooms retrieved successfully",
                        roomDTOs,
                        HttpStatus.OK);
            }

            if (!hasAuthority(authentication, "HOTEL_OWNER")) {
                return response.send(
                        "Only hotel owners can view their rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            HotelOwner owner = getLoggedInHotelOwner(authentication);

            List<Hotel> hotels =
                    hotelRepository.findByHotelOwnerId(owner.getId());

            for (Hotel hotel : hotels) {
                List<Room> rooms =
                        roomRepository.findByHotelId(hotel.getId());

                for (Room room : rooms) {
                    roomDTOs.add(new RoomDTO(room));
                }
            }

            return response.send(
                    "My rooms retrieved successfully",
                    roomDTOs,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }

    // GET ROOM BY ID
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getRoomById(Long id) {
        if (id == null || id <= 0) {
            return response.send(
                    "Valid room ID is required",
                    null,
                    HttpStatus.BAD_REQUEST);
        }

        Optional<Room> optionalRoom = roomRepository.findById(id);

        if (optionalRoom.isEmpty()) {
            return response.send(
                    "Room not found",
                    null,
                    HttpStatus.NOT_FOUND);
        }

        return response.send(
                "Room found",
                new RoomDTO(optionalRoom.get()),
                HttpStatus.OK);
    }

    // UPDATE ROOM: ADMIN OR ITS HOTEL OWNER
    @Transactional
    public ResponseEntity<CustomResponse> updateRoom(Long id, Room room) {
        try {
            Authentication authentication = getAuthentication();

            if (!hasAuthority(authentication, "ADMIN")
                    && !hasAuthority(authentication, "HOTEL_OWNER")) {
                return response.send(
                        "You are not authorized to update rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            if (room == null) {
                return response.send(
                        "Room details are required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            Optional<Room> optionalRoom = roomRepository.findById(id);

            if (optionalRoom.isEmpty()) {
                return response.send(
                        "Room not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Room existingRoom = optionalRoom.get();

            if (!hasAuthority(authentication, "ADMIN")) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);
                Hotel hotel = existingRoom.getHotel();

                if (hotel == null || hotel.getHotelOwner() == null
                        || hotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You can only update rooms in your own hotels",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            if (room.getPrice() == null || room.getPrice() < 0
                    || room.getCapacity() == null || room.getCapacity() < 1) {
                return response.send(
                        "A valid room price and capacity are required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            existingRoom.setRoomNumber(room.getRoomNumber());
            existingRoom.setRoomType(room.getRoomType());
            existingRoom.setPrice(room.getPrice());
            existingRoom.setCapacity(room.getCapacity());
            existingRoom.setAvailability(room.getAvailability());

            Room updatedRoom = roomRepository.save(existingRoom);

            return response.send(
                    "Room updated successfully",
                    new RoomDTO(updatedRoom),
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }

    // DELETE ROOM: ADMIN OR ITS HOTEL OWNER
    @Transactional
    public ResponseEntity<CustomResponse> deleteRoom(Long id) {
        try {
            Authentication authentication = getAuthentication();

            if (!hasAuthority(authentication, "ADMIN")
                    && !hasAuthority(authentication, "HOTEL_OWNER")) {
                return response.send(
                        "You are not authorized to delete rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            Optional<Room> optionalRoom = roomRepository.findById(id);

            if (optionalRoom.isEmpty()) {
                return response.send(
                        "Room not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Room room = optionalRoom.get();

            if (!hasAuthority(authentication, "ADMIN")) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);
                Hotel hotel = room.getHotel();

                if (hotel == null || hotel.getHotelOwner() == null
                        || hotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You can only delete rooms in your own hotels",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            roomRepository.delete(room);

            return response.send(
                    "Room deleted successfully",
                    null,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }

    /*
     * GET ROOMS FOR A SPECIFIC HOTEL
     * ADMIN and TOURIST can browse rooms.
     * HOTEL_OWNER can browse rooms only for their own hotels.
     */
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getRoomsByHotelId(Long hotelId) {
        try {
            Authentication authentication = getAuthentication();

            if (hotelId == null || hotelId <= 0) {
                return response.send(
                        "Valid hotel ID is required",
                        null,
                        HttpStatus.BAD_REQUEST);
            }

            Optional<Hotel> optionalHotel = hotelRepository.findById(hotelId);

            if (optionalHotel.isEmpty()) {
                return response.send(
                        "Hotel not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }

            Hotel hotel = optionalHotel.get();

            boolean admin = hasAuthority(authentication, "ADMIN");
            boolean tourist = hasAuthority(authentication, "TOURIST");
            boolean hotelOwner = hasAuthority(authentication, "HOTEL_OWNER");

            if (!admin && !tourist && !hotelOwner) {
                return response.send(
                        "You are not authorized to view these rooms",
                        null,
                        HttpStatus.FORBIDDEN);
            }

            if (hotelOwner) {
                HotelOwner owner = getLoggedInHotelOwner(authentication);

                if (hotel.getHotelOwner() == null
                        || hotel.getHotelOwner().getId() != owner.getId()) {
                    return response.send(
                            "You can only view rooms for your own hotels",
                            null,
                            HttpStatus.FORBIDDEN);
                }
            }

            List<RoomDTO> rooms = roomRepository.findByHotelId(hotelId)
                    .stream()
                    .map(RoomDTO::new)
                    .collect(Collectors.toList());

            return response.send(
                    "Rooms retrieved successfully",
                    rooms,
                    HttpStatus.OK);

        } catch (IllegalStateException exception) {
            return ownerError(exception);
        }
    }
}