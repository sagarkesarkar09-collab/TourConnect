package com.rohit.repostories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.PlaceCategory;

@Repository
public interface PlaceCategoryRepository extends JpaRepository<PlaceCategory ,Long>{

}
