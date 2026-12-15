package com.mediassist.backend.controller;

import com.mediassist.backend.dto.LoginRequest;
import com.mediassist.backend.dto.LoginResponse;
import com.mediassist.backend.dto.RegisterRequest;
import com.mediassist.backend.model.User;
import com.mediassist.backend.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;


    public AuthController(AuthService authService) {

        this.authService = authService;
    }


    // ==========================================
    // REGISTER
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        try {

            User user = authService.register(
                    request.getFullName(),
                    request.getEmail(),
                    request.getPassword()
            );


            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body("Registration successful");


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request
    ) {

        try {

            String token = authService.login(
                    request.getEmail(),
                    request.getPassword()
            );


            User user = authService.getUserByEmail(
                    request.getEmail()
            );


            LoginResponse response =
                    new LoginResponse(
                            token,
                            user.getEmail(),
                            user.getFullName(),
                            user.getRole().name()
                    );


            return ResponseEntity.ok(response);


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(exception.getMessage());
        }
    }
}