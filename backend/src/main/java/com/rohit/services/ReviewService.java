
package com.rohit.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.Review;
import com.rohit.repostories.ReviewRepository;
import com.rohit.response_wrapper.CustomResponse;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public ResponseEntity<CustomResponse> getAllReviews() {
        List<Review> reviews = reviewRepository.findAll();

        CustomResponse response = new CustomResponse();
        response.setMessage("Reviews fetched successfully");
        response.setData(reviews);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
