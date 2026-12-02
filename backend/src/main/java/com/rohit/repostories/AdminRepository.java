package com.rohit.repostories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.Admin;
@Repository
public interface AdminRepository extends JpaRepository<Admin,Long>{
	Optional<Admin> findByUserId(long userID);
}
