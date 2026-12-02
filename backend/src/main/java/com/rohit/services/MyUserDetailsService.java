package com.rohit.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.rohit.entities.User;
import com.rohit.repostories.UserRepository;

@Service
public class MyUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        if (username == null || username.isBlank()) {
            throw new UsernameNotFoundException(
                    "Username cannot be empty");
        }

        User existingUser = userRepository
                .findByUsername(username.trim())
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "User not found: " + username));

        if (existingUser.getRole() == null) {
            throw new UsernameNotFoundException(
                    "User has no assigned role: " + username);
        }

        String roleName = existingUser.getRole().name();

        List<SimpleGrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority(roleName));

        System.out.println("========== USER DETAILS ==========");
        System.out.println("Username: " + existingUser.getUsername());
        System.out.println("Role: " + roleName);
        System.out.println("Authorities: " + authorities);
        System.out.println("==================================");

        return new org.springframework.security.core.userdetails.User(
                existingUser.getUsername(),
                existingUser.getPassword(),
                authorities);
    }
}