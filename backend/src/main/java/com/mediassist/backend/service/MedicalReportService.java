package com.mediassist.backend.service;

import com.mediassist.backend.model.MedicalReport;
import com.mediassist.backend.model.User;
import com.mediassist.backend.repository.MedicalReportRepository;
import com.mediassist.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;


@Service
public class MedicalReportService {

    private final MedicalReportRepository reportRepository;
    private final UserRepository userRepository;
    private final PdfTextExtractionService pdfTextExtractionService;
    private final AIAnalysisService aiAnalysisService;

    public MedicalReportService(
            MedicalReportRepository reportRepository,
            UserRepository userRepository,
            PdfTextExtractionService pdfTextExtractionService,
            AIAnalysisService aiAnalysisService
    ) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.pdfTextExtractionService = pdfTextExtractionService;
        this.aiAnalysisService =
                aiAnalysisService;
    }

    public MedicalReport uploadReport(
            String email,
            MultipartFile file
    ) throws IOException {

        // Find the logged-in user
        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        // Check whether a file was selected
        if (file == null || file.isEmpty()) {
            throw new RuntimeException(
                    "Please select a file"
            );
        }

        // Check file type
        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.equalsIgnoreCase(
                        "application/pdf"
                )) {

            throw new RuntimeException(
                    "Only PDF files are supported"
            );
        }

        // Check file size
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new RuntimeException(
                    "File size must be less than 10 MB"
            );
        }

        // Extract text from the PDF
        String extractedText =
                pdfTextExtractionService.extractText(file);

        // Analyze the extracted medical report text
        String aiAnalysis =
                aiAnalysisService
                        .analyzeReport(extractedText);

        // Create MedicalReport object
        MedicalReport report = new MedicalReport();

        report.setUser(user);

        report.setFileName(
                file.getOriginalFilename()
        );

        report.setFileType(
                file.getContentType()
        );

        report.setFileSize(
                file.getSize()
        );

        report.setExtractedText(
                extractedText
        );

        report.setAiAnalysis(
                aiAnalysis
        );

        // Save report into MySQL
        return reportRepository.save(report);
    }

    public List<MedicalReport> getMyReports(
            String email
    ) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );

        return reportRepository.findByUser(user);
    }

    public MedicalReport getReport(
            String email,
            Long reportId
    ) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );

        MedicalReport report =
                reportRepository
                        .findById(reportId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Medical report not found"
                                )
                        );

        // Make sure the logged-in user owns this report
        if (!report.getUser().getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to access this report"
            );
        }

        return report;
    }

    public void deleteReport(
            String email,
            Long reportId
    ) {

        // First verify that the report belongs
        // to the logged-in user
        MedicalReport report =
                getReport(email, reportId);

        // Delete the report
        reportRepository.delete(report);
    }
}