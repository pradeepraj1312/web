package com.mediassist.backend.dto;

public class CalorieResponse {

    private String foodName;
    private Double quantityInGrams;
    private Double estimatedCalories;
    private String healthGuidance;

    public CalorieResponse(
            String foodName,
            Double quantityInGrams,
            Double estimatedCalories,
            String healthGuidance
    ) {
        this.foodName = foodName;
        this.quantityInGrams = quantityInGrams;
        this.estimatedCalories = estimatedCalories;
        this.healthGuidance = healthGuidance;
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

    public String getHealthGuidance() {
        return healthGuidance;
    }
}