package com.rohit.repostories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.HotelOwner;
@Repository
public interface HotelOwnerRepository extends JpaRepository<HotelOwner ,Long>{
	Optional<HotelOwner> findByUserId(long userID);
}
