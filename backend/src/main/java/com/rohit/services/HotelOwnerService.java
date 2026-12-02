package com.rohit.services;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.HotelOwner;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;


@Service
public class HotelOwnerService {

    @Autowired
    Response response;

    @Autowired
    HotelOwnerRepository hotelOwnerRepository;


    public ResponseEntity<CustomResponse> addHotelOwner(
            HotelOwner hotelOwner) {

        HotelOwner savedHotelOwner =
                hotelOwnerRepository.save(hotelOwner);

        return response.send(
                "Hotel Owner Added Successfully",
                savedHotelOwner,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> getAllHotelOwners() {

        return response.send(
                "Hotel Owners Fetched Successfully",
                hotelOwnerRepository.findAll(),
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> getHotelOwnerById(
            long id) {

        if(!hotelOwnerRepository.existsById(id)) {

            return response.send(
                    "Hotel Owner not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        HotelOwner hotelOwner =
                hotelOwnerRepository.findById(id).get();

        return response.send(
                "Hotel Owner Fetched Successfully",
                hotelOwner,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> updateHotelOwner(
            long id,
            HotelOwner hotelOwner) {

        if(!hotelOwnerRepository.existsById(id)) {

            return response.send(
                    "Hotel Owner not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        hotelOwner.setId(id);

        HotelOwner updatedHotelOwner =
                hotelOwnerRepository.save(hotelOwner);

        return response.send(
                "Hotel Owner Updated Successfully",
                updatedHotelOwner,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> deleteHotelOwner(
            long id) {

        if(!hotelOwnerRepository.existsById(id)) {

            return response.send(
                    "Hotel Owner not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        hotelOwnerRepository.deleteById(id);

        return response.send(
                "Hotel Owner Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }
}
