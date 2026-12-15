package com.mediassist.backend.dto;

public class DietGuidanceResponse {

    private Double bmi;
    private String bmiCategory;
    private Integer age;
    private String gender;
    private Double estimatedDailyCalories;
    private String guidance;

    public DietGuidanceResponse(
            Double bmi,
            String bmiCategory,
            Integer age,
            String gender,
            Double estimatedDailyCalories,
            String guidance
    ) {
        this.bmi = bmi;
        this.bmiCategory = bmiCategory;
        this.age = age;
        this.gender = gender;
        this.estimatedDailyCalories =
                estimatedDailyCalories;
        this.guidance = guidance;
    }

    public Double getBmi() {
        return bmi;
    }

    public String getBmiCategory() {
        return bmiCategory;
    }

    public Integer getAge() {
        return age;
    }

    public String getGender() {
        return gender;
    }

    public Double getEstimatedDailyCalories() {
        return estimatedDailyCalories;
    }

    public String getGuidance() {
        return guidance;
    }
}