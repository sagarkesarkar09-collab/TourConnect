package com.rohit.repostories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.TouristPlace;

@Repository
public interface TouristPlaceRepository extends JpaRepository<TouristPlace ,Long>{

}
