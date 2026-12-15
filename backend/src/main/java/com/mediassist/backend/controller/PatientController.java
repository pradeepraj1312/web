package com.mediassist.backend.controller;

import com.mediassist.backend.dto.PatientProfileRequest;
import com.mediassist.backend.dto.PatientProfileResponse;
import com.mediassist.backend.dto.HealthRecommendationResponse;

import com.mediassist.backend.model.PatientProfile;

import com.mediassist.backend.service.PatientProfileService;
import com.mediassist.backend.service.HealthRecommendationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/patient")
public class PatientController {


    private final PatientProfileService patientProfileService;

    private final HealthRecommendationService
            healthRecommendationService;


    public PatientController(
            PatientProfileService patientProfileService,
            HealthRecommendationService healthRecommendationService
    ) {

        this.patientProfileService =
                patientProfileService;

        this.healthRecommendationService =
                healthRecommendationService;
    }


    // ==========================================
    // CREATE PROFILE
    // ==========================================

    @PostMapping("/profile")
    public ResponseEntity<?> createProfile(
            Authentication authentication,
            @Valid @RequestBody PatientProfileRequest request
    ) {

        try {

            PatientProfile profile =
                    patientProfileService.createProfile(
                            authentication.getName(),
                            request
                    );


            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            new PatientProfileResponse(profile)
                    );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // GET PROFILE
    // ==========================================

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            Authentication authentication
    ) {

        try {

            PatientProfile profile =
                    patientProfileService.getProfile(
                            authentication.getName()
                    );


            return ResponseEntity.ok(
                    new PatientProfileResponse(profile)
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @Valid @RequestBody PatientProfileRequest request
    ) {

        try {

            PatientProfile profile =
                    patientProfileService.updateProfile(
                            authentication.getName(),
                            request
                    );


            return ResponseEntity.ok(
                    new PatientProfileResponse(profile)
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // DELETE PROFILE
    // ==========================================

    @DeleteMapping("/profile")
    public ResponseEntity<?> deleteProfile(
            Authentication authentication
    ) {

        try {

            patientProfileService.deleteProfile(
                    authentication.getName()
            );


            return ResponseEntity.ok(
                    "Patient profile deleted successfully"
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // HEALTH RECOMMENDATION
    // ==========================================

    @GetMapping("/health-recommendation")
    public ResponseEntity<?> getHealthRecommendation(
            Authentication authentication
    ) {

        try {

            HealthRecommendationResponse response =
                    healthRecommendationService
                            .getRecommendation(
                                    authentication.getName()
                            );


            return ResponseEntity.ok(response);


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }
}