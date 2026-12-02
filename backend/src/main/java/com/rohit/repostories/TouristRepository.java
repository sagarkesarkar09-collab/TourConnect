
package com.rohit.repostories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.Tourist;

@Repository
public interface TouristRepository extends JpaRepository<Tourist, Long> {

    Optional<Tourist> findByUserId(Long userId);
}