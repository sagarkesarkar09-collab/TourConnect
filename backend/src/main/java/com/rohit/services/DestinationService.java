package com.rohit.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.Destination;
import com.rohit.repostories.DestinationRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class DestinationService {

    @Autowired
    private DestinationRepository destinationRepository;

    @Autowired
    private Response response;

    private Destination toResponseDestination(Destination destination) {

        Destination result = new Destination();

        result.setId(destination.getId());
        result.setName(destination.getName());
        result.setDescription(destination.getDescription());
        result.setState(destination.getState());
        result.setCountry(destination.getCountry());

        // Prevent nested tourist-place data in destination responses.
        result.setTouristPlaces(null);

        return result;
    }

    public ResponseEntity<CustomResponse> addDestination(
            Destination destination) {

        Destination savedDestination =
                destinationRepository.save(destination);

        return response.send(
                "Destination Added Successfully",
                toResponseDestination(savedDestination),
                HttpStatus.CREATED
        );
    }

    public ResponseEntity<CustomResponse> getAllDestinations() {

        List<Destination> destinations =
                destinationRepository.findAll();

        List<Destination> result = destinations.stream()
                .map(this::toResponseDestination)
                .toList();

        return response.send(
                "Destinations Retrieved Successfully",
                result,
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> getDestinationById(long id) {

        Optional<Destination> optionalDestination =
                destinationRepository.findById(id);

        if (optionalDestination.isEmpty()) {
            return response.send(
                    "Destination Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        return response.send(
                "Destination Retrieved Successfully",
                toResponseDestination(optionalDestination.get()),
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> updateDestination(
            long id, Destination destination) {

        Optional<Destination> optionalDestination =
                destinationRepository.findById(id);

        if (optionalDestination.isEmpty()) {
            return response.send(
                    "Destination Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        Destination existingDestination =
                optionalDestination.get();

        existingDestination.setName(destination.getName());
        existingDestination.setDescription(destination.getDescription());
        existingDestination.setState(destination.getState());
        existingDestination.setCountry(destination.getCountry());

        Destination updatedDestination =
                destinationRepository.save(existingDestination);

        return response.send(
                "Destination Updated Successfully",
                toResponseDestination(updatedDestination),
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> deleteDestination(long id) {

        Optional<Destination> optionalDestination =
                destinationRepository.findById(id);

        if (optionalDestination.isEmpty()) {
            return response.send(
                    "Destination Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        destinationRepository.delete(optionalDestination.get());

        return response.send(
                "Destination Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }
}