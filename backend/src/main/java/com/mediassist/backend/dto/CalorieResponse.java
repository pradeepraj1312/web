package com.mediassist.backend.dto;

public class CalorieResponse {

    private String foodName;
    private Double quantityInGrams;
    private Double estimatedCalories;
    private String healthGuidance;
    private Double proteinGrams;
    private Double carbohydratesGrams;
    private Double fatGrams;
    private Double caloriesPer100g;
    private String healthNote;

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

    public CalorieResponse(
            String foodName,
            Double quantityInGrams,
            Double estimatedCalories,
            String healthGuidance,
            Double proteinGrams,
            Double carbohydratesGrams,
            Double fatGrams,
            Double caloriesPer100g,
            String healthNote
    ) {
        this.foodName = foodName;
        this.quantityInGrams = quantityInGrams;
        this.estimatedCalories = estimatedCalories;
        this.healthGuidance = healthGuidance;
        this.proteinGrams = proteinGrams;
        this.carbohydratesGrams = carbohydratesGrams;
        this.fatGrams = fatGrams;
        this.caloriesPer100g = caloriesPer100g;
        this.healthNote = healthNote;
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

    public Double getProteinGrams() {
        return proteinGrams;
    }

    public Double getCarbohydratesGrams() {
        return carbohydratesGrams;
    }

    public Double getFatGrams() {
        return fatGrams;
    }

    public Double getCaloriesPer100g() {
        return caloriesPer100g;
    }

    public String getHealthNote() {
        return healthNote;
    }
}
