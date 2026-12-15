package com.mediassist.backend.controller;

import com.mediassist.backend.dto.PrescriptionAnalysisRequest;
import com.mediassist.backend.dto.PrescriptionAnalysisResponse;
import com.mediassist.backend.service.PrescriptionAnalysisService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/patient/prescription")
public class PrescriptionAnalysisController {

    private final PrescriptionAnalysisService
            prescriptionAnalysisService;

    public PrescriptionAnalysisController(
            PrescriptionAnalysisService
                    prescriptionAnalysisService
    ) {
        this.prescriptionAnalysisService =
                prescriptionAnalysisService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzePrescription(
            @RequestBody PrescriptionAnalysisRequest request
    ) {

        try {

            PrescriptionAnalysisResponse response =
                    prescriptionAnalysisService
                            .analyzePrescription(
                                    request.getMedicineNames()
                            );

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @PostMapping("/analyze-pdf")
    public ResponseEntity<?> analyzePrescriptionPdf(
            @RequestParam("file") MultipartFile file
    ) {

        try {

            PrescriptionAnalysisResponse response =
                    prescriptionAnalysisService
                            .analyzePrescriptionPdf(file);

            return ResponseEntity.ok(response);

        } catch (IOException |
                 RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(exception.getMessage());
        }
    }
}