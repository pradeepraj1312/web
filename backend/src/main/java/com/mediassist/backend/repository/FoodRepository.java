package com.mediassist.backend.repository;

import com.mediassist.backend.model.Food;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FoodRepository
        extends JpaRepository<Food, Long> {

    Optional<Food> findByFoodNameIgnoreCase(
            String foodName
    );
}