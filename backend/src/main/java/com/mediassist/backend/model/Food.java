package com.mediassist.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "foods")
public class Food {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String foodName;

    @Column(nullable = false)
    private Double caloriesPer100g;

    private Double proteinPer100g;
    private Double carbohydratesPer100g;
    private Double fatPer100g;

    @Column(columnDefinition = "TEXT")
    private String healthNote;

    public Food() {
    }

    public Long getId() {
        return id;
    }

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }

    public Double getCaloriesPer100g() {
        return caloriesPer100g;
    }

    public void setCaloriesPer100g(
            Double caloriesPer100g
    ) {
        this.caloriesPer100g = caloriesPer100g;
    }

    public Double getProteinPer100g() {
        return proteinPer100g;
    }

    public void setProteinPer100g(
            Double proteinPer100g
    ) {
        this.proteinPer100g = proteinPer100g;
    }

    public Double getCarbohydratesPer100g() {
        return carbohydratesPer100g;
    }

    public void setCarbohydratesPer100g(
            Double carbohydratesPer100g
    ) {
        this.carbohydratesPer100g =
                carbohydratesPer100g;
    }

    public Double getFatPer100g() {
        return fatPer100g;
    }

    public void setFatPer100g(
            Double fatPer100g
    ) {
        this.fatPer100g = fatPer100g;
    }

    public String getHealthNote() {
        return healthNote;
    }

    public void setHealthNote(String healthNote) {
        this.healthNote = healthNote;
    }
}