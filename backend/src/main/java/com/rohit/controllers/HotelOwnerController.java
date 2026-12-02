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

import com.rohit.entities.HotelOwner;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.HotelOwnerService;


@RestController
@RequestMapping("/api/v1/hotel-owner")
@CrossOrigin
public class HotelOwnerController {

    @Autowired
    HotelOwnerService hotelOwnerService;


    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addHotelOwner(
            @RequestBody HotelOwner hotelOwner) {

        return hotelOwnerService.addHotelOwner(hotelOwner);
    }


    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllHotelOwners() {

        return hotelOwnerService.getAllHotelOwners();
    }


    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getHotelOwnerById(
            @PathVariable long id) {

        return hotelOwnerService.getHotelOwnerById(id);
    }


    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateHotelOwner(
            @PathVariable long id,
            @RequestBody HotelOwner hotelOwner) {

        return hotelOwnerService.updateHotelOwner(
                id,
                hotelOwner
        );
    }


    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteHotelOwner(
            @PathVariable long id) {

        return hotelOwnerService.deleteHotelOwner(id);
    }
}
