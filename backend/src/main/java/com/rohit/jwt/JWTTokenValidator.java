package com.rohit.jwt;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.rohit.services.MyUserDetailsService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JWTTokenValidator extends OncePerRequestFilter {

    @Autowired
    private JWTTokenGenerator jwtTokenGenerator;

    @Autowired
    private MyUserDetailsService myUserDetailsService;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return "OPTIONS".equalsIgnoreCase(request.getMethod());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String method = request.getMethod();
        String header = request.getHeader("Authorization");

        boolean debugRequest =
                path.startsWith("/api/v1/destination/")
                || path.startsWith("/api/v1/tourist-place/")
                || path.startsWith("/api/v1/category/")
                || path.startsWith("/api/v1/place-category/");

        try {
            if (header != null && header.startsWith("Bearer ")) {

                String token = header.substring(7).trim();

                if (token.isEmpty()) {
                    System.err.println("JWT ERROR: Empty Bearer token.");

                } else if (SecurityContextHolder.getContext()
                        .getAuthentication() == null) {

                    String username =
                            jwtTokenGenerator.extractUsername(token);

                    if (username == null || username.isBlank()) {
                        System.err.println(
                                "JWT ERROR: Username missing from token.");

                    } else {
                        UserDetails userDetails =
                                myUserDetailsService
                                        .loadUserByUsername(username);

                        if (jwtTokenGenerator.validateToken(
                                token, userDetails)) {

                            UsernamePasswordAuthenticationToken authentication =
                                    new UsernamePasswordAuthenticationToken(
                                            userDetails,
                                            null,
                                            userDetails.getAuthorities());

                            authentication.setDetails(
                                    new WebAuthenticationDetailsSource()
                                            .buildDetails(request));

                            SecurityContextHolder.getContext()
                                    .setAuthentication(authentication);

                        } else {
                            System.err.println(
                                    "JWT ERROR: Invalid or expired token.");
                        }
                    }
                }

            } else if (debugRequest) {
                System.err.println(
                        "JWT WARNING: Missing Bearer token for "
                        + method + " " + path);
            }

            if (debugRequest) {
                Authentication authentication =
                        SecurityContextHolder.getContext()
                                .getAuthentication();

                System.out.println("\n========== REQUEST SECURITY ==========");
                System.out.println(method + " " + path);
                System.out.println(
                        "Bearer header present: "
                        + (header != null && header.startsWith("Bearer ")));
                System.out.println(
                        "Authentication: "
                        + (authentication == null
                                ? "NONE"
                                : authentication.getName()));
                System.out.println(
                        "Authorities: "
                        + (authentication == null
                                ? "NONE"
                                : authentication.getAuthorities()));
                System.out.println("======================================");
            }

        } catch (UsernameNotFoundException exception) {
            SecurityContextHolder.clearContext();
            System.err.println(
                    "JWT user not found: " + exception.getMessage());

        } catch (Exception exception) {
            SecurityContextHolder.clearContext();
            System.err.println(
                    "JWT processing error: "
                    + exception.getClass().getSimpleName()
                    + ": " + exception.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}