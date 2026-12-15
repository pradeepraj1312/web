package com.mediassist.backend.service;

import com.mediassist.backend.dto.HealthRecommendationResponse;
import com.mediassist.backend.model.PatientProfile;

import org.springframework.stereotype.Service;

@Service
public class HealthRecommendationService {

    private final PatientProfileService patientProfileService;

    public HealthRecommendationService(
            PatientProfileService patientProfileService
    ) {
        this.patientProfileService =
                patientProfileService;
    }

    public HealthRecommendationResponse
    getRecommendation(String email) {

        PatientProfile profile =
                patientProfileService.getProfile(email);

        Double height = profile.getHeight();
        Double weight = profile.getWeight();

        if (
            height == null ||
            weight == null ||
            height <= 0 ||
            weight <= 0
        ) {
            throw new RuntimeException(
                    "Valid height and weight are required"
            );
        }

        double heightInMeters =
                height / 100.0;

        double bmi =
                weight /
                (heightInMeters * heightInMeters);

        String category;
        String recommendation;

        if (bmi < 18.5) {

            category = "Underweight";

            recommendation =
                    "Focus on balanced, nutrient-dense meals " +
                    "and consider discussing healthy weight goals " +
                    "with a healthcare professional.";

        } else if (bmi < 25) {

            category = "Normal weight";

            recommendation =
                    "Maintain a balanced diet, regular physical " +
                    "activity, adequate sleep, and good hydration.";

        } else if (bmi < 30) {

            category = "Overweight";

            recommendation =
                    "Focus on balanced portions, nutrient-rich " +
                    "foods, regular physical activity, and healthy " +
                    "lifestyle habits.";

        } else {

            category = "Obesity";

            recommendation =
                    "Focus on sustainable healthy lifestyle habits " +
                    "and consider discussing personalized goals " +
                    "with a healthcare professional.";
        }

        return new HealthRecommendationResponse(
                bmi,
                category,
                recommendation
        );
    }
}