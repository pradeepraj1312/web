package com.mediassist.backend.dto;

import java.util.List;

public class PrescriptionAnalysisRequest {

    private List<String> medicineNames;

    public PrescriptionAnalysisRequest() {
    }

    public List<String> getMedicineNames() {
        return medicineNames;
    }

    public void setMedicineNames(
            List<String> medicineNames
    ) {
        this.medicineNames = medicineNames;
    }
}