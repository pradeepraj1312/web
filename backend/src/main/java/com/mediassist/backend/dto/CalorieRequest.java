package com.mediassist.backend.dto;

public class CalorieRequest {

    private String foodName;
    private Double quantityInGrams;

    public CalorieRequest() {
    }

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }

    public Double getQuantityInGrams() {
        return quantityInGrams;
    }

    public void setQuantityInGrams(Double quantityInGrams) {
        this.quantityInGrams = quantityInGrams;
    }
}