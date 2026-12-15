package com.mediassist.backend.controller;

import com.mediassist.backend.dto.MedicalReportResponse;
import com.mediassist.backend.model.MedicalReport;
import com.mediassist.backend.service.MedicalReportService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/patient/reports")
public class MedicalReportController {

    private final MedicalReportService reportService;

    public MedicalReportController(
            MedicalReportService reportService
    ) {
        this.reportService = reportService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadReport(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) {

        try {

            MedicalReport report =
                    reportService.uploadReport(
                            authentication.getName(),
                            file
                    );

            MedicalReportResponse response =
                    new MedicalReportResponse(report);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IOException |
                 RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getMyReports(
            Authentication authentication
    ) {

        try {

            List<MedicalReport> reports =
                    reportService.getMyReports(
                            authentication.getName()
                    );

            List<MedicalReportResponse> response =
                    reports.stream()
                            .map(MedicalReportResponse::new)
                            .toList();

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getReport(
            Authentication authentication,
            @PathVariable Long id
    ) {

        try {

            MedicalReport report =
                    reportService.getReport(
                            authentication.getName(),
                            id
                    );

            MedicalReportResponse response =
                    new MedicalReportResponse(report);

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReport(
            Authentication authentication,
            @PathVariable Long id
    ) {

        try {

            reportService.deleteReport(
                    authentication.getName(),
                    id
            );

            return ResponseEntity.ok(
                    "Medical report deleted successfully"
            );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }
}