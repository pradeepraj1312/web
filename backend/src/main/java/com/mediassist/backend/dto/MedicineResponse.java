package com.mediassist.backend.dto;

import com.mediassist.backend.model.Medicine;

public class MedicineResponse {

    private Long id;
    private String medicineName;
    private String composition;
    private String uses;
    private String sideEffects;
    private String safetyInformation;

    public MedicineResponse(Medicine medicine) {

        this.id = medicine.getId();
        this.medicineName = medicine.getMedicineName();
        this.composition = medicine.getComposition();
        this.uses = medicine.getUses();
        this.sideEffects = medicine.getSideEffects();
        this.safetyInformation =
                medicine.getSafetyInformation();
    }

    public Long getId() {
        return id;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public String getComposition() {
        return composition;
    }

    public String getUses() {
        return uses;
    }

    public String getSideEffects() {
        return sideEffects;
    }

    public String getSafetyInformation() {
        return safetyInformation;
    }
}