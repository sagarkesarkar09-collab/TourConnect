package com.rohit.repostories;


import org.springframework.data.jpa.repository.JpaRepository;

import com.rohit.entities.Review;


public interface ReviewRepository extends JpaRepository<Review, Long> {
}