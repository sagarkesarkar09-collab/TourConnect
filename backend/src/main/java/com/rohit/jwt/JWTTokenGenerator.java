
package com.rohit.jwt;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Component
public class JWTTokenGenerator {

    /*
     * IMPORTANT:
     * This secret must remain identical for token generation and validation.
     * Keep it consistent with your existing tokens until you log in again.
     *
     * For production, store the secret in environment-based configuration.
     */
    private final String SECRET =
            "d6ae7d61-ac4e-4ba6-ac0e-ec578174e0f2=";

    // Get the signing key
    private javax.crypto.SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    // Extract all claims after verifying the JWT signature
    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // Extract username from JWT
    public String extractUsername(String token) {
        Claims claims = extractAllClaims(token);

        String username = claims.get("username", String.class);

        if (username == null || username.isBlank()) {
            username = claims.getSubject();
        }

        return username;
    }

    // Extract role from JWT
    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    // Extract expiration date
    public Date extractExpiration(String token) {
        return extractAllClaims(token).getExpiration();
    }

    // Check whether the token has expired
    private boolean isExpired(String token) {
        Date expiration = extractExpiration(token);

        return expiration == null || !expiration.after(new Date());
    }

    // Validate JWT against the loaded user
    public Boolean validateToken(
            String token,
            UserDetails userDetails) {

        try {
            String username = extractUsername(token);

            return username != null
                    && username.equals(userDetails.getUsername())
                    && !isExpired(token);

        } catch (Exception exception) {
            System.err.println(
                    "JWT validation failed: "
                            + exception.getClass().getSimpleName()
                            + ": " + exception.getMessage());

            return false;
        }
    }

    // Generate JWT containing username and role
    public String generateToken(
            UserDetails userDetails,
            String role) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("username", userDetails.getUsername());
        claims.put("role", role);

        long expirationTime = 1000L * 60 * 60 * 10; // 10 hours

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userDetails.getUsername())
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis() + expirationTime))
                .signWith(
                        getSigningKey(),
                        SignatureAlgorithm.HS256)
                .compact();
    }
}
