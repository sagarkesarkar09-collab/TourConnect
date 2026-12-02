package com.rohit.dtos;

import com.rohit.entities.User;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class AdminUserDTO {

    private Long id;
    private String username;
    private String role;

    public AdminUserDTO(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.role = user.getRole() == null
                ? "UNKNOWN"
                : user.getRole().name();
    }
}