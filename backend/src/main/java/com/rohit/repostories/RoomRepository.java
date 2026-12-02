package com.rohit.repostories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.Room;

@Repository
public interface RoomRepository extends JpaRepository<Room ,Long> {

    List<Room> findByHotelId(Long hotelId);
}
