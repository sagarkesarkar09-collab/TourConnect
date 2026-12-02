package com.rohit.repostories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.BookingGuide;

@Repository
public interface BookingGuideRepository
        extends JpaRepository<BookingGuide, Long> {

    List<BookingGuide> findByGuideId(Long guideId);
}