package com.mediassist.backend.security;

import com.mediassist.backend.model.User;
import com.mediassist.backend.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Component;

import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final UserRepository userRepository;


    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository
    ) {

        this.jwtService = jwtService;

        this.userRepository = userRepository;
    }


    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {


        // ==========================================
        // GET AUTHORIZATION HEADER
        // ==========================================

        String authorizationHeader =
                request.getHeader("Authorization");


        // No Authorization header

        if (authorizationHeader == null ||
                !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }


        // ==========================================
        // EXTRACT TOKEN
        // ==========================================

        String token =
                authorizationHeader.substring(7);


        try {

            // ==========================================
            // EXTRACT EMAIL FROM JWT
            // ==========================================

            String email =
                    jwtService.extractEmail(token);


            // ==========================================
            // CHECK WHETHER USER IS ALREADY AUTHENTICATED
            // ==========================================

            if (
                email != null &&
                SecurityContextHolder
                    .getContext()
                    .getAuthentication() == null
            ) {


                // ==========================================
                // FIND USER
                // ==========================================

                User user =
                        userRepository
                            .findByEmail(email)
                            .orElse(null);


                if (
                    user != null &&
                    user.getEnabled()
                ) {


                    // ==========================================
                    // CREATE AUTHORITY
                    // ==========================================

                    SimpleGrantedAuthority authority =
                            new SimpleGrantedAuthority(
                                "ROLE_" +
                                user.getRole().name()
                            );


                    // ==========================================
                    // CREATE AUTHENTICATION
                    // ==========================================

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                user.getEmail(),
                                null,
                                List.of(authority)
                            );


                    // ==========================================
                    // SET SECURITY CONTEXT
                    // ==========================================

                    SecurityContextHolder
                        .getContext()
                        .setAuthentication(
                            authentication
                        );
                }
            }

        } catch (Exception exception) {

            // Invalid or expired JWT

            System.out.println(
                "Invalid JWT token"
            );
        }


        // ==========================================
        // CONTINUE REQUEST
        // ==========================================

        filterChain.doFilter(
                request,
                response
        );
    }
}