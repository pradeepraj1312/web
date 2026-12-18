package com.mediassist.backend.service;

import com.mediassist.backend.dto.CalorieResponse;
import com.mediassist.backend.dto.FoodSuitabilityResponse;
import com.mediassist.backend.dto.PersonalCalorieResponse;
import com.mediassist.backend.model.Food;
import com.mediassist.backend.model.PatientProfile;
import com.mediassist.backend.repository.FoodRepository;
import com.mediassist.backend.dto.DietGuidanceResponse;

import org.springframework.stereotype.Service;

@Service
public class CalorieService {

    private final FoodRepository foodRepository;
    private final PatientProfileService patientProfileService;

    public CalorieService(
            FoodRepository foodRepository,
            PatientProfileService patientProfileService
    ) {
        this.foodRepository = foodRepository;
        this.patientProfileService =
                patientProfileService;
    }

    public CalorieResponse calculateCalories(
            String foodName,
            Double quantityInGrams
    ) {

        if (foodName == null ||
                foodName.trim().isEmpty()) {

            throw new RuntimeException(
                    "Food name is required"
            );
        }

        if (quantityInGrams == null ||
                quantityInGrams <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }

        Food food =
                foodRepository
                        .findByFoodNameIgnoreCase(
                                foodName.trim()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Food not found"
                                )
                        );

        double estimatedCalories =
                Math.round(
                        (food.getCaloriesPer100g()
                                * quantityInGrams
                                / 100.0) * 10.0
                ) / 10.0;

        Double proteinGrams = food.getProteinPer100g() != null
                ? Math.round((food.getProteinPer100g() * quantityInGrams / 100.0) * 10.0) / 10.0
                : null;
        Double carbsGrams = food.getCarbohydratesPer100g() != null
                ? Math.round((food.getCarbohydratesPer100g() * quantityInGrams / 100.0) * 10.0) / 10.0
                : null;
        Double fatGrams = food.getFatPer100g() != null
                ? Math.round((food.getFatPer100g() * quantityInGrams / 100.0) * 10.0) / 10.0
                : null;

        String healthGuidance =
                generateHealthGuidance(
                        estimatedCalories
                );

        return new CalorieResponse(
                food.getFoodName(),
                quantityInGrams,
                estimatedCalories,
                healthGuidance,
                proteinGrams,
                carbsGrams,
                fatGrams,
                food.getCaloriesPer100g(),
                food.getHealthNote()
        );
    }

    public PersonalCalorieResponse
            calculatePersonalCalories(
                    String email,
                    String foodName,
                    Double quantityInGrams
            ) {

        if (foodName == null ||
                foodName.trim().isEmpty()) {

            throw new RuntimeException(
                    "Food name is required"
            );
        }

        if (quantityInGrams == null ||
                quantityInGrams <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }

        PatientProfile profile =
        patientProfileService
                .getProfile(email);

        if (profile.getHeight() == null ||
                profile.getWeight() == null) {

            throw new RuntimeException(
                    "Please complete your height and weight "
                    + "in your patient profile first"
            );
        }

        double heightInMeters =
                profile.getHeight() / 100.0;

        double bmi =
                profile.getWeight()
                        / (heightInMeters * heightInMeters);

        String bmiCategory =
                getBmiCategory(bmi);

        Food food =
                foodRepository
                        .findByFoodNameIgnoreCase(
                                foodName.trim()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Food not found"
                                )
                        );

        double estimatedCalories =
                food.getCaloriesPer100g()
                        * quantityInGrams
                        / 100.0;

        String guidance =
                generatePersonalGuidance(
                        bmiCategory,
                        estimatedCalories
                );

        return new PersonalCalorieResponse(
                bmi,
                bmiCategory,
                food.getFoodName(),
                quantityInGrams,
                estimatedCalories,
                guidance
        );
    }

    private String getBmiCategory(
            double bmi
    ) {

        if (bmi < 18.5) {
            return "Underweight";

        } else if (bmi < 25) {
            return "Normal weight";

        } else if (bmi < 30) {
            return "Overweight";

        } else {
            return "Obesity";
        }
    }

    private String generateHealthGuidance(
            double calories
    ) {

        if (calories < 100) {

            return "This is a relatively small "
                    + "calorie amount. Consider the "
                    + "overall meal and your personal "
                    + "nutrition needs.";

        } else if (calories < 300) {

            return "This may fit into a moderate "
                    + "meal or snack depending on "
                    + "your overall daily intake.";

        } else if (calories < 600) {

            return "This is a moderate-to-higher "
                    + "calorie amount. Consider "
                    + "portion size and the balance "
                    + "of the rest of your meal.";

        } else {

            return "This is a higher calorie "
                    + "amount for the specified "
                    + "portion. Consider portion "
                    + "size and your overall "
                    + "daily nutrition needs.";
        }
    }

    private String generatePersonalGuidance(
            String bmiCategory,
            double calories
    ) {

        if ("Underweight".equals(bmiCategory)) {

            return "Your BMI falls in the underweight "
                    + "category. Consider balanced meals "
                    + "with adequate energy and nutrients. "
                    + "For personalized nutrition advice, "
                    + "consult a qualified healthcare "
                    + "professional or dietitian.";

        } else if ("Normal weight".equals(bmiCategory)) {

            return "Your BMI falls in the normal-weight "
                    + "category. Focus on a balanced diet, "
                    + "appropriate portions, vegetables, "
                    + "fruits, protein sources and regular "
                    + "physical activity.";

        } else if ("Overweight".equals(bmiCategory)) {

            return "Your BMI falls in the overweight "
                    + "category. Paying attention to portion "
                    + "sizes and overall dietary balance may "
                    + "be useful. Consider discussing "
                    + "personalized nutrition goals with a "
                    + "healthcare professional.";

        } else {

            return "Your BMI falls in the obesity "
                    + "category. Consider discussing "
                    + "nutrition, physical activity and "
                    + "health goals with a qualified "
                    + "healthcare professional.";
        }
    }
    public FoodSuitabilityResponse checkFoodSuitability(
        String email,
        String foodName,
        Double quantityInGrams
) {

    if (foodName == null ||
            foodName.trim().isEmpty()) {

        throw new RuntimeException(
                "Food name is required"
        );
    }

    if (quantityInGrams == null ||
            quantityInGrams <= 0) {

        throw new RuntimeException(
                "Quantity must be greater than zero"
        );
    }

    PatientProfile profile =
            patientProfileService.getProfile(email);

    if (profile.getHeight() == null ||
            profile.getWeight() == null) {

        throw new RuntimeException(
                "Please complete your height and weight "
                + "in your patient profile first"
        );
    }

    double heightInMeters =
            profile.getHeight() / 100.0;

    double bmi =
            profile.getWeight()
                    / (heightInMeters * heightInMeters);

    String bmiCategory =
            getBmiCategory(bmi);

    Food food =
            foodRepository
                    .findByFoodNameIgnoreCase(
                            foodName.trim()
                    )
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Food not found"
                            )
                    );

    double estimatedCalories =
            food.getCaloriesPer100g()
                    * quantityInGrams
                    / 100.0;

    String suitability;
    String guidance;

    if (estimatedCalories <= 300) {

        suitability = "YES";

        guidance =
                "This portion has a relatively moderate "
                + "calorie amount. It may fit into a "
                + "balanced diet depending on your overall "
                + "daily food intake.";

    } else if (estimatedCalories <= 600) {

        suitability = "WITH PORTION CONTROL";

        guidance =
                "This portion contains a moderate-to-higher "
                + "amount of calories. Consider a smaller "
                + "portion and balance the rest of your meal.";

    } else {

        suitability = "LIMIT PORTION";

        guidance =
                "This portion contains a higher calorie "
                + "amount. Consider reducing the portion "
                + "size and balancing the meal with "
                + "nutrient-rich foods.";
    }

    return new FoodSuitabilityResponse(
            bmi,
            bmiCategory,
            food.getFoodName(),
            quantityInGrams,
            estimatedCalories,
            suitability,
            guidance
    );
}
        public DietGuidanceResponse getDailyDietGuidance(
        String email
) {

    PatientProfile profile =
            patientProfileService.getProfile(email);

    if (profile.getHeight() == null ||
            profile.getWeight() == null) {

        throw new RuntimeException(
                "Please complete your height and weight "
                + "in your patient profile first"
        );
    }

    if (profile.getDateOfBirth() == null) {

        throw new RuntimeException(
                "Please add your date of birth "
                + "to calculate daily calorie needs"
        );
    }

    if (profile.getGender() == null ||
            profile.getGender().trim().isEmpty()) {

        throw new RuntimeException(
                "Please add your gender to calculate "
                + "daily calorie needs"
        );
    }

    double heightInMeters =
            profile.getHeight() / 100.0;

    double bmi =
            profile.getWeight()
                    / (heightInMeters * heightInMeters);

    String bmiCategory =
            getBmiCategory(bmi);

    java.time.LocalDate today =
            java.time.LocalDate.now();

    int age =
            today.getYear()
            - profile.getDateOfBirth().getYear();

    if (profile.getDateOfBirth()
            .plusYears(age)
            .isAfter(today)) {
        age--;
    }

    if (age <= 0 || age > 120) {

        throw new RuntimeException(
                "Please provide a valid date of birth"
        );
    }

    double bmr;

    if (profile.getGender()
            .equalsIgnoreCase("male")) {

        bmr =
                (10 * profile.getWeight())
                + (6.25 * profile.getHeight())
                - (5 * age)
                + 5;

    } else {

        bmr =
                (10 * profile.getWeight())
                + (6.25 * profile.getHeight())
                - (5 * age)
                - 161;
    }

    double estimatedDailyCalories =
            bmr * 1.375;

    String guidance =
            generateDietGuidance(
                    bmiCategory,
                    estimatedDailyCalories
            );

    return new DietGuidanceResponse(
            bmi,
            bmiCategory,
            age,
            profile.getGender(),
            Math.round(
                    estimatedDailyCalories * 10
            ) / 10.0,
            guidance
    );
}
private String generateDietGuidance(
        String bmiCategory,
        double calories
) {

    if ("Underweight".equals(bmiCategory)) {

        return "Focus on balanced meals with adequate "
                + "energy, protein, fruits, vegetables "
                + "and healthy fats. Consider discussing "
                + "your nutrition goals with a qualified "
                + "dietitian or healthcare professional.";

    } else if ("Normal weight".equals(bmiCategory)) {

        return "Aim for a balanced diet containing "
                + "vegetables, fruits, whole grains, "
                + "protein sources and appropriate "
                + "portion sizes.";

    } else if ("Overweight".equals(bmiCategory)) {

        return "Focus on balanced meals, appropriate "
                + "portion sizes, vegetables, fruits, "
                + "whole grains and regular physical "
                + "activity. Personalized goals should "
                + "be discussed with a healthcare "
                + "professional.";

    } else {

        return "Consider discussing nutrition, "
                + "physical activity and health goals "
                + "with a qualified healthcare "
                + "professional. Focus on balanced "
                + "foods and appropriate portions.";
    }
}
}