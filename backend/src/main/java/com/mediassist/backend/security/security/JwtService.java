package com.mediassist.backend.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private static final String SECRET_KEY =
            "MediAssistAISecretKeyForJWTAuthentication2026SecureKey";

    private static final long EXPIRATION_TIME =
            1000 * 60 * 60; // 1 hour


    private SecretKey getSigningKey() {

        return Keys.hmacShaKeyFor(
                SECRET_KEY.getBytes(StandardCharsets.UTF_8)
        );
    }


    public String generateToken(
            String email,
            String role
    ) {

        Date now = new Date();

        Date expiration = new Date(
                now.getTime() + EXPIRATION_TIME
        );


        return Jwts.builder()

                .subject(email)

                .claim("role", role)

                .issuedAt(now)

                .expiration(expiration)

                .signWith(getSigningKey())

                .compact();
    }


    public String extractEmail(String token) {

        return Jwts.parser()

                .verifyWith(getSigningKey())

                .build()

                .parseSignedClaims(token)

                .getPayload()

                .getSubject();
    }
}