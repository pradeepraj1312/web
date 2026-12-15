package com.mediassist.backend.dto;

public class HealthRecommendationResponse {

    private Double bmi;

    private String bmiCategory;

    private String recommendation;

    public HealthRecommendationResponse(
            Double bmi,
            String bmiCategory,
            String recommendation
    ) {
        this.bmi = bmi;
        this.bmiCategory = bmiCategory;
        this.recommendation = recommendation;
    }

    public Double getBmi() {
        return bmi;
    }

    public String getBmiCategory() {
        return bmiCategory;
    }

    public String getRecommendation() {
        return recommendation;
    }
}