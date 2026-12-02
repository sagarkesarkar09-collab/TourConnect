package com.rohit.repostories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.Destination;
@Repository
public interface DestinationRepository extends JpaRepository<Destination,Long> {

}
