package com.mediassist.backend.dto;

import com.mediassist.backend.model.Food;

public class FoodResponse {

    private Long id;
    private String foodName;
    private Double caloriesPer100g;
    private Double proteinPer100g;
    private Double carbohydratesPer100g;
    private Double fatPer100g;
    private String healthNote;

    public FoodResponse(Food food) {

        this.id = food.getId();
        this.foodName = food.getFoodName();
        this.caloriesPer100g =
                food.getCaloriesPer100g();

        this.proteinPer100g =
                food.getProteinPer100g();

        this.carbohydratesPer100g =
                food.getCarbohydratesPer100g();

        this.fatPer100g =
                food.getFatPer100g();

        this.healthNote =
                food.getHealthNote();
    }

    public Long getId() {
        return id;
    }

    public String getFoodName() {
        return foodName;
    }

    public Double getCaloriesPer100g() {
        return caloriesPer100g;
    }

    public Double getProteinPer100g() {
        return proteinPer100g;
    }

    public Double getCarbohydratesPer100g() {
        return carbohydratesPer100g;
    }

    public Double getFatPer100g() {
        return fatPer100g;
    }

    public String getHealthNote() {
        return healthNote;
    }
}