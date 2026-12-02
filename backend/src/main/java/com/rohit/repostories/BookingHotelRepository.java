package com.rohit.repostories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.BookingHotel;

@Repository
public interface BookingHotelRepository
        extends JpaRepository<BookingHotel, Long> {

    // Find hotel-booking records for a specific hotel.
    List<BookingHotel> findByHotelId(Long hotelId);

    // Find hotel-booking records belonging to a hotel owner.
    List<BookingHotel> findByHotel_HotelOwner_Id(Long ownerId);
}