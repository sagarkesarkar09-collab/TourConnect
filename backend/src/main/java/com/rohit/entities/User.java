package com.rohit.entities;


import com.rohit.enums.Role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Entity
public class User {
	@Id
    @GeneratedValue(strategy = GenerationType.AUTO)
private long id;
	
	@Column(nullable = false, unique = true)
	@Size(min=3, max = 10, message = "only 3 to 10 characters allowed for username")
	private String username;
	
	@Column(nullable = false)
	private String password;
	
	@Enumerated(EnumType.STRING)
	private Role role;

}
