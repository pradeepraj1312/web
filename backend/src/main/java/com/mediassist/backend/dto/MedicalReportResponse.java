package com.mediassist.backend.dto;

import com.mediassist.backend.model.MedicalReport;

import java.time.LocalDateTime;

public class MedicalReportResponse {

    private Long id;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String extractedText;
    private String aiAnalysis;
    private LocalDateTime uploadedAt;

    public MedicalReportResponse(
            MedicalReport report
    ) {
        this.id = report.getId();
        this.fileName = report.getFileName();
        this.fileType = report.getFileType();
        this.fileSize = report.getFileSize();
        this.extractedText = report.getExtractedText();
        this.aiAnalysis = report.getAiAnalysis();
        this.uploadedAt = report.getUploadedAt();
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public String getExtractedText() {
        return extractedText;
    }

    public String getAiAnalysis() {
        return aiAnalysis;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}