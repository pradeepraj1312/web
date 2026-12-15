package com.mediassist.backend.controller;

import com.mediassist.backend.dto.CalorieRequest;
import com.mediassist.backend.dto.CalorieResponse;
import com.mediassist.backend.dto.DietGuidanceResponse;
import com.mediassist.backend.dto.FoodResponse;
import com.mediassist.backend.dto.FoodSuitabilityResponse;
import com.mediassist.backend.dto.PersonalCalorieResponse;
import com.mediassist.backend.model.Food;
import com.mediassist.backend.repository.FoodRepository;
import com.mediassist.backend.service.AIAnalysisService;
import com.mediassist.backend.service.CalorieService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    private final FoodRepository foodRepository;
    private final CalorieService calorieService;
    private final AIAnalysisService aiAnalysisService;


    public FoodController(
            FoodRepository foodRepository,
            CalorieService calorieService,
            AIAnalysisService aiAnalysisService
    ) {

        this.foodRepository = foodRepository;
        this.calorieService = calorieService;
        this.aiAnalysisService = aiAnalysisService;
    }


    // =========================================================
    // ADD FOOD
    // =========================================================

    @PostMapping
    public ResponseEntity<?> addFood(
            @RequestBody Food food
    ) {

        try {

            if (food.getFoodName() == null ||
                    food.getFoodName()
                            .trim()
                            .isEmpty()) {

                throw new RuntimeException(
                        "Food name is required"
                );
            }

            if (food.getCaloriesPer100g() == null ||
                    food.getCaloriesPer100g() < 0) {

                throw new RuntimeException(
                        "Calories per 100g must be provided"
                );
            }

            if (foodRepository
                    .findByFoodNameIgnoreCase(
                            food.getFoodName()
                    )
                    .isPresent()) {

                throw new RuntimeException(
                        "Food already exists"
                );
            }

            Food savedFood =
                    foodRepository.save(food);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            new FoodResponse(savedFood)
                    );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // GET ALL FOODS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<FoodResponse>>
            getAllFoods() {

        List<FoodResponse> foods =
                foodRepository.findAll()
                        .stream()
                        .map(FoodResponse::new)
                        .toList();

        return ResponseEntity.ok(foods);
    }


    // =========================================================
    // GET FOOD BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getFood(
            @PathVariable Long id
    ) {

        try {

            Food food =
                    foodRepository
                            .findById(id)
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Food not found"
                                    )
                            );

            return ResponseEntity.ok(
                    new FoodResponse(food)
            );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // CALCULATE CALORIES
    // =========================================================

    @PostMapping("/calculate-calories")
    public ResponseEntity<?> calculateCalories(
            @RequestBody CalorieRequest request
    ) {

        try {

            CalorieResponse response =
                    calorieService.calculateCalories(
                            request.getFoodName(),
                            request.getQuantityInGrams()
                    );

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // CHECK FOOD SUITABILITY
    // =========================================================

    @PostMapping("/check-suitability")
    public ResponseEntity<?> checkFoodSuitability(
            Authentication authentication,
            @RequestBody CalorieRequest request
    ) {

        try {

            FoodSuitabilityResponse response =
                    calorieService.checkFoodSuitability(
                            authentication.getName(),
                            request.getFoodName(),
                            request.getQuantityInGrams()
                    );

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // PERSONAL CALORIE CALCULATION
    // =========================================================

    @PostMapping("/personal-calories")
    public ResponseEntity<?> calculatePersonalCalories(
            Authentication authentication,
            @RequestBody CalorieRequest request
    ) {

        try {

            PersonalCalorieResponse response =
                    calorieService.calculatePersonalCalories(
                            authentication.getName(),
                            request.getFoodName(),
                            request.getQuantityInGrams()
                    );

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // DAILY DIET GUIDANCE
    // =========================================================

    @GetMapping("/daily-diet")
    public ResponseEntity<?> getDailyDietGuidance(
            Authentication authentication
    ) {

        try {

            DietGuidanceResponse response =
                    calorieService.getDailyDietGuidance(
                            authentication.getName()
                    );

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }


    // =========================================================
    // FOOD PHOTO AI ANALYSIS
    // =========================================================

    @PostMapping(
            value = "/analyze-photo",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<?> analyzeFoodPhoto(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) {

        try {

            // Check file
            if (file == null ||
                    file.isEmpty()) {

                throw new RuntimeException(
                        "Please select a food image."
                );
            }


            // Check content type
            String contentType =
                    file.getContentType();


            if (contentType == null ||
                    !(
                        contentType.equalsIgnoreCase(
                                "image/jpeg"
                        )
                        ||
                        contentType.equalsIgnoreCase(
                                "image/png"
                        )
                        ||
                        contentType.equalsIgnoreCase(
                                "image/webp"
                        )
                    )) {

                throw new RuntimeException(
                        "Only JPG, PNG, or WEBP food images "
                        + "are supported."
                );
            }


            // Maximum 10 MB
            if (file.getSize() >
                    10 * 1024 * 1024) {

                throw new RuntimeException(
                        "Food image must be less than 10 MB."
                );
            }


            // Send image to OpenAI
            String analysis =
                    aiAnalysisService.analyzeFoodImage(
                            file.getBytes(),
                            contentType
                    );


            return ResponseEntity.ok(
                    analysis
            );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());

        } catch (Exception exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            "Food image analysis failed: "
                            + exception.getMessage()
                    );
        }
    }
}