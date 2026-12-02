package com.rohit.repostories;

import java.util.Optional;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.Guide;



@Repository
public interface GuideRepository extends JpaRepository< Guide,Long>{
	Optional<Guide> findByUserId(long userID);
}
