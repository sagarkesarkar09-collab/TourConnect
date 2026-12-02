package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rohit.dtos.UserDTO;
import com.rohit.entities.User;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.UserService;

@RestController
@RequestMapping("/api/v1")
public class UserController {

    @Autowired
    private UserService userService;

    // Register user
    @PostMapping("/register")
    public ResponseEntity<CustomResponse> register(
            @RequestBody User user) {
        return userService.register(user);
    }

    // Login user
    @PostMapping("/login")
    public ResponseEntity<CustomResponse> login(
            @RequestBody UserDTO userDTO) {
        return userService.login(userDTO);
    }

    // Get all users for Admin
    @GetMapping("/user/all")
    public ResponseEntity<CustomResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get user by ID
    @GetMapping("/user/{id}")
    public ResponseEntity<CustomResponse> getUserById(
            @PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Get total user count
    @GetMapping("/user/count")
    public ResponseEntity<CustomResponse> getTotalUsers() {
        return userService.getTotalUsersResponse();
    }
}