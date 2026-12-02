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

import com.rohit.entities.Room;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.RoomService;

@RestController
@RequestMapping("/api/v1/room")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    @Autowired
    private RoomService roomService;

    // ADD ROOM
    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addRoom(
            @RequestBody Room room) {
        return roomService.addRoom(room);
    }

    // GET ALL ROOMS
    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllRooms() {
        return roomService.getAllRooms();
    }

    // GET ROOMS BELONGING TO THE LOGGED-IN OWNER
    @GetMapping("/my-rooms")
    public ResponseEntity<CustomResponse> getMyRooms() {
        return roomService.getMyRooms();
    }

    // GET ROOMS FOR A PARTICULAR HOTEL
    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<CustomResponse> getRoomsByHotelId(
            @PathVariable("hotelId") Long hotelId) {
        return roomService.getRoomsByHotelId(hotelId);
    }

    // GET ROOM BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getRoomById(
            @PathVariable("id") Long id) {
        return roomService.getRoomById(id);
    }

    // UPDATE ROOM
    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateRoom(
            @PathVariable("id") Long id,
            @RequestBody Room room) {
        return roomService.updateRoom(id, room);
    }

    // DELETE ROOM
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteRoom(
            @PathVariable("id") Long id) {
        return roomService.deleteRoom(id);
    }
}