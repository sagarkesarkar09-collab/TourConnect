package com.rohit.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.rohit.dtos.AdminUserDTO;
import com.rohit.dtos.UserDTO;
import com.rohit.entities.Admin;
import com.rohit.entities.Guide;
import com.rohit.entities.HotelOwner;
import com.rohit.entities.Tourist;
import com.rohit.entities.User;
import com.rohit.jwt.JWTTokenGenerator;
import com.rohit.repostories.AdminRepository;
import com.rohit.repostories.GuideRepository;
import com.rohit.repostories.HotelOwnerRepository;
import com.rohit.repostories.TouristRepository;
import com.rohit.repostories.UserRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.JWTResponseWrapper;
import com.rohit.response_wrapper.Response;

@Service
public class UserService {

    @Autowired
    private Response response;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TouristRepository touristRepository;

    @Autowired
    private GuideRepository guideRepository;

    @Autowired
    private HotelOwnerRepository hotelOwnerRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JWTResponseWrapper jwtResponseWrapper;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JWTTokenGenerator jwtTokenGenerator;

    @Autowired
    private MyUserDetailsService myUserDetailsService;

    // ================= REGISTER =================

    public ResponseEntity<CustomResponse> register(User user) {

        if (user.getUsername() == null
                || user.getUsername().trim().isEmpty()) {
            return response.send(
                    "Username is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (user.getPassword() == null
                || user.getPassword().isEmpty()) {
            return response.send(
                    "Password is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (user.getRole() == null) {
            return response.send(
                    "Role is required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        if (userRepository.existsByUsername(user.getUsername().trim())) {
            return response.send(
                    "Username already exists",
                    null,
                    HttpStatus.CONFLICT
            );
        }

        user.setUsername(user.getUsername().trim());
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(user);

        String role = savedUser.getRole().name();

        if (role.equals("ADMIN")) {

            Admin admin = new Admin();
            admin.setUser(savedUser);

            Admin savedAdmin = adminRepository.save(admin);

            return response.send(
                    "Admin Registered",
                    savedAdmin,
                    HttpStatus.OK
            );

        } else if (role.equals("TOURIST")) {

            Tourist tourist = new Tourist();
            tourist.setUser(savedUser);

            Tourist savedTourist = touristRepository.save(tourist);

            return response.send(
                    "Tourist Registered",
                    savedTourist,
                    HttpStatus.OK
            );

        } else if (role.equals("GUIDE")) {

            Guide guide = new Guide();
            guide.setUser(savedUser);

            Guide savedGuide = guideRepository.save(guide);

            return response.send(
                    "Guide Registered",
                    savedGuide,
                    HttpStatus.OK
            );

        } else if (role.equals("HOTEL_OWNER")) {

            HotelOwner hotelOwner = new HotelOwner();
            hotelOwner.setUser(savedUser);

            HotelOwner savedHotelOwner =
                    hotelOwnerRepository.save(hotelOwner);

            return response.send(
                    "Hotel Owner Registered",
                    savedHotelOwner,
                    HttpStatus.OK
            );
        }

        return response.send(
                "Invalid Role",
                null,
                HttpStatus.BAD_REQUEST
        );
    }

    // ================= LOGIN =================

    public ResponseEntity<CustomResponse> login(UserDTO userDTO) {

        if (userDTO == null
                || userDTO.getUsername() == null
                || userDTO.getPassword() == null) {
            return response.send(
                    "Username and password are required",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            userDTO.getUsername(),
                            userDTO.getPassword()
                    )
            );
        } catch (AuthenticationException e) {
            return response.send(
                    "Bad Credentials",
                    null,
                    HttpStatus.UNAUTHORIZED
            );
        }

        User existingUser = userRepository
                .findByUsername(userDTO.getUsername())
                .orElse(null);

        if (existingUser == null || existingUser.getRole() == null) {
            return response.send(
                    "User or role not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        String role = existingUser.getRole().name();

        UserDetails userDetails =
                myUserDetailsService.loadUserByUsername(
                        userDTO.getUsername()
                );

        String jwtToken =
                jwtTokenGenerator.generateToken(userDetails, role);

        // Find profile ID associated with the logged-in user.
        long id;

        if (role.equals("ADMIN")) {

            Admin existingAdmin = adminRepository
                    .findByUserId(existingUser.getId())
                    .orElse(null);

            if (existingAdmin == null) {
                return response.send(
                        "Admin profile not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            id = existingAdmin.getId();

        } else if (role.equals("HOTEL_OWNER")) {

            HotelOwner existingHotelOwner = hotelOwnerRepository
                    .findByUserId(existingUser.getId())
                    .orElse(null);

            if (existingHotelOwner == null) {
                return response.send(
                        "Hotel Owner profile not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            id = existingHotelOwner.getId();

        } else if (role.equals("GUIDE")) {

            Guide existingGuide = guideRepository
                    .findByUserId(existingUser.getId())
                    .orElse(null);

            if (existingGuide == null) {
                return response.send(
                        "Guide profile not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            id = existingGuide.getId();

        } else if (role.equals("TOURIST")) {

            Tourist existingTourist = touristRepository
                    .findByUserId(existingUser.getId())
                    .orElse(null);

            if (existingTourist == null) {
                return response.send(
                        "Tourist profile not found",
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            id = existingTourist.getId();

        } else {
            return response.send(
                    "Unsupported role",
                    null,
                    HttpStatus.BAD_REQUEST
            );
        }

        jwtResponseWrapper.setId(id);
        jwtResponseWrapper.setRole(role);
        jwtResponseWrapper.setJwtToken(jwtToken);

        return response.send(
                "Login Success!",
                jwtResponseWrapper,
                HttpStatus.OK
        );
    }

    // ================= ADMIN USER MANAGEMENT =================

    // GET ALL USERS
    public ResponseEntity<CustomResponse> getAllUsers() {

        List<AdminUserDTO> users = userRepository.findAll()
                .stream()
                .map(AdminUserDTO::new)
                .collect(Collectors.toList());

        return response.send(
                "Users fetched successfully",
                users,
                HttpStatus.OK
        );
    }

    // GET USER BY ID
    public ResponseEntity<CustomResponse> getUserById(Long id) {

        return userRepository.findById(id)
                .map(user -> response.send(
                        "User fetched successfully",
                        new AdminUserDTO(user),
                        HttpStatus.OK
                ))
                .orElseGet(() -> response.send(
                        "User not found",
                        null,
                        HttpStatus.NOT_FOUND
                ));
    }

    // GET TOTAL USER COUNT AS A RESPONSE
    public ResponseEntity<CustomResponse> getTotalUsersResponse() {

        long totalUsers = userRepository.count();

        return response.send(
                "Total users fetched successfully",
                totalUsers,
                HttpStatus.OK
        );
    }

    // GET TOTAL USER COUNT AS A LONG
    public long getTotalUsers() {
        return userRepository.count();
    }
}