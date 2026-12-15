package com.mediassist.backend.dto;

public class FoodSuitabilityResponse {

    private Double bmi;
    private String bmiCategory;
    private String foodName;
    private Double quantityInGrams;
    private Double estimatedCalories;
    private String suitability;
    private String guidance;

    public FoodSuitabilityResponse(
            Double bmi,
            String bmiCategory,
            String foodName,
            Double quantityInGrams,
            Double estimatedCalories,
            String suitability,
            String guidance
    ) {
        this.bmi = bmi;
        this.bmiCategory = bmiCategory;
        this.foodName = foodName;
        this.quantityInGrams = quantityInGrams;
        this.estimatedCalories = estimatedCalories;
        this.suitability = suitability;
        this.guidance = guidance;
    }

    public Double getBmi() {
        return bmi;
    }

    public String getBmiCategory() {
        return bmiCategory;
    }

    public String getFoodName() {
        return foodName;
    }

    public Double getQuantityInGrams() {
        return quantityInGrams;
    }

    public Double getEstimatedCalories() {
        return estimatedCalories;
    }

    public String getSuitability() {
        return suitability;
    }

    public String getGuidance() {
        return guidance;
    }
}