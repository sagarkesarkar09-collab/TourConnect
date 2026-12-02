// src/main/java/com/rohit/configuration/SecurityConfiguration.java

package com.rohit.configuration;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.rohit.jwt.JWTTokenValidator;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfiguration {

    @Autowired
    private JWTTokenValidator jwtTokenValidator;

    @Bean
    public PasswordEncoder myPasswordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity httpSecurity) throws Exception {

        httpSecurity
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(request -> request

                // ==========================================
                // PUBLIC AUTHENTICATION AND IMAGE ENDPOINTS
                // ==========================================
                .requestMatchers(
                    "/api/v1/register",
                    "/api/v1/login",
                    "/api/v1/images/**",
                    "/images/tour-packages/**"
                ).permitAll()

                // CORS preflight
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // ==========================================
                // DESTINATIONS - PUBLIC GET
                // ==========================================
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/destination/all",
                    "/api/v1/destination/*"
                ).permitAll()

                // ==========================================
                // CATEGORIES AND TOURIST PLACES - PUBLIC GET
                // ==========================================
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/tourist-place/**",
                    "/api/v1/category/**",
                    "/api/v1/place-category/**"
                ).permitAll()

                // ==========================================
                // TOUR PACKAGES - PUBLIC BROWSING
                // ==========================================
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/tour-package/all",
                    "/api/v1/tour-package/*"
                ).permitAll()

                // Other tour-package operations - ADMIN only
                .requestMatchers(
                    "/api/v1/tour-package/**"
                ).hasAuthority("ADMIN")

                // ==========================================
                // HOTELS
                // IMPORTANT: SPECIFIC RULES BEFORE GENERAL RULES
                // ==========================================

                // Owner's private hotel list
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/hotel/my-hotels"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                // Public hotel list
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/hotel/all"
                ).permitAll()

                // Public hotel details
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/hotel/*"
                ).permitAll()

                // Public room browsing by hotel
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/room/hotel/**"
                ).permitAll()

                // ==========================================
                // TOURIST PROFILE
                // ==========================================
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/tourist/profile"
                ).hasAnyAuthority("TOURIST", "ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/v1/tourist/profile/update"
                ).hasAnyAuthority("TOURIST", "ADMIN")

                // Other tourist management operations - ADMIN only
                .requestMatchers(
                    "/api/v1/tourist/**"
                ).hasAuthority("ADMIN")

                // ==========================================
                // ADMIN-ONLY ENDPOINTS
                // ==========================================
                .requestMatchers(
                    "/api/v1/user/**",
                    "/api/v1/admin/**",
                    "/api/v1/hotel-owner/**"
                ).hasAuthority("ADMIN")

                // Destination and category modifications
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/destination/**",
                    "/api/v1/tourist-place/**",
                    "/api/v1/category/**",
                    "/api/v1/place-category/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/v1/destination/**",
                    "/api/v1/tourist-place/**",
                    "/api/v1/category/**",
                    "/api/v1/place-category/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/v1/destination/**",
                    "/api/v1/tourist-place/**",
                    "/api/v1/category/**",
                    "/api/v1/place-category/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/v1/destination/**",
                    "/api/v1/tourist-place/**",
                    "/api/v1/category/**",
                    "/api/v1/place-category/**"
                ).hasAuthority("ADMIN")

                // Review listing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/review/all"
                ).hasAuthority("ADMIN")

                // ==========================================
                // GUIDE MANAGEMENT
                // ==========================================
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/guide/add"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/v1/guide/update/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/v1/guide/delete/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    "/api/v1/guide/**"
                ).hasAnyAuthority("ADMIN", "GUIDE")

                // ==========================================
                // PAYMENTS
                // ==========================================
                .requestMatchers(
                    "/api/v1/payment/**"
                ).hasAuthority("ADMIN")

                // ==========================================
                // BOOKING MANAGEMENT
                // ==========================================
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/booking/all"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/v1/booking/update-status/**"
                ).hasAuthority("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/v1/booking/delete/**"
                ).hasAuthority("ADMIN")

                // Tourist checkout
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/booking/demo-checkout",
                    "/api/v1/booking/razorpay/order",
                    "/api/v1/booking/razorpay/verify"
                ).hasAuthority("TOURIST")

                // Other booking endpoints
                .requestMatchers(
                    "/api/v1/booking/**",
                    "/api/v1/get/**"
                ).authenticated()

                // ==========================================
                // HOTEL OWNER
                // ==========================================
                .requestMatchers(
                    "/api/v1/hotel-booking/**"
                ).hasAuthority("HOTEL_OWNER")

                // Hotel create, update, and delete
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/hotel/**"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/v1/hotel/**"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/v1/hotel/**"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                // Room management
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/room/my-rooms"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/room/all",
                    "/api/v1/room/*"
                ).hasAnyAuthority(
                    "ADMIN", "TOURIST", "GUIDE", "HOTEL_OWNER"
                )

                .requestMatchers(
                    "/api/v1/room/**"
                ).hasAnyAuthority("ADMIN", "HOTEL_OWNER")

                .requestMatchers(
                    "/api/v1/hotel_owner/**"
                ).hasAuthority("HOTEL_OWNER")

                // ==========================================
                // ALL OTHER ENDPOINTS
                // ==========================================
                .anyRequest().authenticated()
            );

        httpSecurity.addFilterBefore(
            jwtTokenValidator,
            UsernamePasswordAuthenticationFilter.class
        );

        return httpSecurity.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(
            List.of("http://localhost:5173")
        );

        config.setAllowedMethods(
            List.of(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "PATCH",
                "OPTIONS"
            )
        );

        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }
}