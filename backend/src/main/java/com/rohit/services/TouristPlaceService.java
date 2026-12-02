package com.rohit.services;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.TouristPlace;
import com.rohit.repostories.TouristPlaceRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;


@Service
public class TouristPlaceService {

    @Autowired
    Response response;

    @Autowired
    TouristPlaceRepository touristPlaceRepository;


    public ResponseEntity<CustomResponse> addTouristPlace(
            TouristPlace touristPlace) {

        TouristPlace savedTouristPlace =
                touristPlaceRepository.save(touristPlace);

        return response.send(
                "Tourist Place Added Successfully",
                savedTouristPlace,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> getAllTouristPlaces() {

        return response.send(
                "Tourist Places Fetched Successfully",
                touristPlaceRepository.findAll(),
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> getTouristPlaceById(
            long id) {

        if(!touristPlaceRepository.existsById(id)) {

            return response.send(
                    "Tourist Place not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TouristPlace touristPlace =
                touristPlaceRepository.findById(id).get();

        return response.send(
                "Tourist Place Fetched Successfully",
                touristPlace,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> updateTouristPlace(
            long id,
            TouristPlace touristPlace) {

        if(!touristPlaceRepository.existsById(id)) {

            return response.send(
                    "Tourist Place not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        touristPlace.setId(id);

        TouristPlace updatedTouristPlace =
                touristPlaceRepository.save(touristPlace);

        return response.send(
                "Tourist Place Updated Successfully",
                updatedTouristPlace,
                HttpStatus.OK
        );
    }


    public ResponseEntity<CustomResponse> deleteTouristPlace(
            long id) {

        if(!touristPlaceRepository.existsById(id)) {

            return response.send(
                    "Tourist Place not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        touristPlaceRepository.deleteById(id);

        return response.send(
                "Tourist Place Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }
}