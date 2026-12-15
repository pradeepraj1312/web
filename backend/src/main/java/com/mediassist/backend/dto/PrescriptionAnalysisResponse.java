package com.mediassist.backend.dto;

import java.util.List;

public class PrescriptionAnalysisResponse {

    private String message;
    private List<MedicineResponse> medicines;
    private String safetyWarning;

    public PrescriptionAnalysisResponse(
            String message,
            List<MedicineResponse> medicines,
            String safetyWarning
    ) {
        this.message = message;
        this.medicines = medicines;
        this.safetyWarning = safetyWarning;
    }

    public String getMessage() {
        return message;
    }

    public List<MedicineResponse> getMedicines() {
        return medicines;
    }

    public String getSafetyWarning() {
        return safetyWarning;
    }
}