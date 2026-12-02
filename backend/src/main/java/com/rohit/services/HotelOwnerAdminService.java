package com.rohit.services;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rohit.dtos.HotelOwnerRequest;
import com.rohit.entities.User;
import com.rohit.enums.Role;
import com.rohit.repostories.UserRepository;

@Service
public class HotelOwnerAdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public HotelOwnerAdminService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public String createHotelOwner(HotelOwnerRequest request) {

        String username = request.getUsername().trim();

        if (userRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.HOTEL_OWNER);

        userRepository.save(user);

        return "Hotel Owner account created successfully";
    }
}