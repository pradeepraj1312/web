package com.mediassist.backend.controller;

import com.mediassist.backend.dto.MenstrualCycleRequest;
import com.mediassist.backend.dto.MenstrualCycleResponse;
import com.mediassist.backend.model.MenstrualCycle;
import com.mediassist.backend.service.MenstrualCycleService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/patient/menstrual")
public class MenstrualCycleController {


    private final MenstrualCycleService
            menstrualCycleService;


    public MenstrualCycleController(
            MenstrualCycleService menstrualCycleService
    ) {

        this.menstrualCycleService =
                menstrualCycleService;
    }


    // ==========================================
    // CREATE
    // ==========================================

    @PostMapping
    public ResponseEntity<?> createCycle(
            Authentication authentication,
            @Valid @RequestBody MenstrualCycleRequest request
    ) {

        try {

            MenstrualCycle cycle =
                    menstrualCycleService.createCycle(
                            authentication.getName(),
                            request
                    );


            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            new MenstrualCycleResponse(cycle)
                    );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // GET
    // ==========================================

    @GetMapping
    public ResponseEntity<?> getCycle(
            Authentication authentication
    ) {

        try {

            MenstrualCycle cycle =
                    menstrualCycleService.getCycle(
                            authentication.getName()
                    );


            return ResponseEntity.ok(
                    new MenstrualCycleResponse(cycle)
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // UPDATE
    // ==========================================

    @PutMapping
    public ResponseEntity<?> updateCycle(
            Authentication authentication,
            @Valid @RequestBody MenstrualCycleRequest request
    ) {

        try {

            MenstrualCycle cycle =
                    menstrualCycleService.updateCycle(
                            authentication.getName(),
                            request
                    );


            return ResponseEntity.ok(
                    new MenstrualCycleResponse(cycle)
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // ==========================================
    // DELETE
    // ==========================================

    @DeleteMapping
    public ResponseEntity<?> deleteCycle(
            Authentication authentication
    ) {

        try {

            menstrualCycleService.deleteCycle(
                    authentication.getName()
            );


            return ResponseEntity.ok(
                    "Menstrual cycle information deleted successfully"
            );


        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }
}