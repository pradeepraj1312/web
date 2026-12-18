package com.mediassist.backend.service;

import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.responses.Response;
import com.openai.models.responses.ResponseCreateParams;
import com.openai.models.responses.ResponseInputImage;
import com.openai.models.responses.ResponseInputItem;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AIAnalysisService {

    @Value("${OPENAI_MODEL:gpt-4o-mini}")
    private String model;

    private final OpenAIClient client;

    public AIAnalysisService() {
        String apiKey = System.getenv("OPENAI_API_KEY");
        if (apiKey != null && !apiKey.isBlank()) {
            this.client = OpenAIOkHttpClient.fromEnv();
        } else {
            this.client = null;
        }
    }

    public boolean isAiConfigured() {
        return client != null && model != null && !model.isBlank();
    }

    /*
     * =========================================================
     * GENERAL AI TEXT GENERATION
     * =========================================================
     */

    public String generateText(String prompt) {
        if (prompt == null || prompt.trim().isEmpty()) {
            throw new RuntimeException("AI prompt cannot be empty.");
        }

        if (!isAiConfigured()) {
            throw new RuntimeException("OpenAI API key is not configured.");
        }

        try {
            ResponseCreateParams params =
                    ResponseCreateParams.builder()
                            .input(prompt)
                            .model(model)
                            .build();

            Response response =
                    client.responses().create(params);

            StringBuilder result = new StringBuilder();

            response.output()
                    .stream()
                    .flatMap(item -> item.message().stream())
                    .flatMap(message -> message.content().stream())
                    .flatMap(content -> content.outputText().stream())
                    .forEach(outputText -> {
                        if (result.length() > 0) {
                            result.append("\n");
                        }
                        result.append(outputText.text());
                    });

            if (result.isEmpty()) {
                throw new RuntimeException("OpenAI returned no readable text.");
            }

            return result.toString();
        } catch (Exception exception) {
            throw new RuntimeException(
                    "OpenAI request failed: " + exception.getMessage()
            );
        }
    }

    /*
     * =========================================================
     * MEDICAL REPORT ANALYSIS (WITH STRUCTURED FALLBACK)
     * =========================================================
     */

    public String analyzeReport(String extractedText) {
        if (extractedText == null || extractedText.trim().isEmpty()) {
            return "No readable text was found in the medical report.";
        }

        if (isAiConfigured()) {
            try {
                String prompt = buildMedicalReportPrompt(extractedText);
                return generateText(prompt);
            } catch (RuntimeException ignored) {
                // Fall back to deterministic clinical report parser if OpenAI is unreachable
            }
        }

        return buildStructuredFallbackReportAnalysis(extractedText);
    }

    private String buildMedicalReportPrompt(String extractedText) {
        return """
                You are an educational medical-report
                explanation assistant.

                Analyze the medical report text below.

                IMPORTANT SAFETY RULES:

                1. Provide educational information only.
                2. Do not provide a medical diagnosis.
                3. Do not tell the patient to start, stop, or change any medicine.
                4. Do not recommend changing a prescribed dosage.
                5. Do not replace advice from a qualified healthcare professional.
                6. Use reference ranges from the report whenever they are available.
                7. Clearly distinguish normal, high, low, and unclear findings.
                8. Never invent laboratory values.
                9. If information is missing, clearly say that it cannot be determined from the report.
                10. If the report itself contains a potentially urgent or critical finding, advise the patient to seek prompt professional medical attention.
                11. Do not assume that a value is abnormal when the report does not provide enough information to determine this.
                12. Keep the language simple enough for a patient to understand.

                FORMAT THE RESPONSE USING THESE SECTIONS:

                1. Simple Summary

                2. Important Findings

                3. Normal Findings

                4. Findings That May Need Medical Review

                5. Explanation of Medical Terms

                6. Questions the Patient Can Ask Their Doctor

                7. Safety Note

                Medical report text:

                -------------------------
                %s
                -------------------------
                """.formatted(extractedText);
    }

    private String buildStructuredFallbackReportAnalysis(String extractedText) {
        String[] lines = extractedText.split("\\r?\\n");
        List<String> keyLines = new ArrayList<>();
        List<String> flaggedLines = new ArrayList<>();
        List<String> normalLines = new ArrayList<>();

        Pattern labPattern = Pattern.compile(
                ".*\\d+(?:\\.\\d+)?\\s*(?:mg/dL|g/dL|mmol/L|U/L|IU/L|%|K/uL|M/uL|mmHg|bpm|mIU/L|ng/mL|pg/mL).*",
                Pattern.CASE_INSENSITIVE
        );

        for (String raw : lines) {
            String line = raw.trim();
            if (line.length() < 4) {
                continue;
            }
            String lower = line.toLowerCase(Locale.ROOT);
            if (lower.contains("high") || lower.contains("low") || lower.contains("elevated")
                    || lower.contains("abnormal") || lower.contains("positive")
                    || lower.contains("borderline") || lower.contains("critical")) {
                flaggedLines.add("- " + line);
            } else if (lower.contains("normal") || lower.contains("within range") || lower.contains("negative")) {
                normalLines.add("- " + line);
            } else if (labPattern.matcher(line).matches() && keyLines.size() < 12) {
                keyLines.add("- " + line);
            }
        }

        List<String> terms = new ArrayList<>();
        String lowerFull = extractedText.toLowerCase(Locale.ROOT);
        if (lowerFull.contains("hemoglobin") || lowerFull.contains("hb")) {
            terms.add("- Hemoglobin (Hb): Protein in red blood cells that carries oxygen throughout the body.");
        }
        if (lowerFull.contains("glucose") || lowerFull.contains("hba1c")) {
            terms.add("- Glucose / HbA1c: Indicators of current blood sugar and ~3-month average blood glucose.");
        }
        if (lowerFull.contains("cholesterol") || lowerFull.contains("ldl") || lowerFull.contains("hdl") || lowerFull.contains("triglycerides")) {
            terms.add("- Lipid Panel (LDL/HDL/Triglycerides): Blood fats evaluated for cardiovascular risk assessment.");
        }
        if (lowerFull.contains("creatinine") || lowerFull.contains("egfr") || lowerFull.contains("urea")) {
            terms.add("- Creatinine / eGFR: Markers commonly used to evaluate kidney filtration function.");
        }
        if (lowerFull.contains("tsh") || lowerFull.contains("thyroid")) {
            terms.add("- TSH (Thyroid-Stimulating Hormone): Screening test that reflects thyroid gland activity.");
        }
        if (terms.isEmpty()) {
            terms.add("- Reference Range: The expected healthy interval provided by the testing laboratory for comparison.");
        }

        StringBuilder sb = new StringBuilder();
        sb.append("1. Simple Summary\n");
        sb.append("Your PDF medical report was processed and ");
        sb.append(lines.length).append(" text lines were extracted for review. ");
        if (!flaggedLines.isEmpty()) {
            sb.append("Some entries include markers such as High, Low, Borderline, or Abnormal that should be reviewed with your clinician.\n\n");
        } else {
            sb.append("Review the extracted test values against the laboratory reference intervals printed on your report.\n\n");
        }

        sb.append("2. Important Findings\n");
        if (!keyLines.isEmpty()) {
            sb.append(String.join("\n", keyLines)).append("\n\n");
        } else {
            sb.append("No standard numeric unit measurements were automatically matched; inspect the Extracted Information tab for full text.\n\n");
        }

        sb.append("3. Normal Findings\n");
        if (!normalLines.isEmpty()) {
            sb.append(String.join("\n", normalLines)).append("\n\n");
        } else {
            sb.append("Values not explicitly labeled normal or abnormal in the text cannot be automatically classified without laboratory reference intervals.\n\n");
        }

        sb.append("4. Findings That May Need Medical Review\n");
        if (!flaggedLines.isEmpty()) {
            sb.append(String.join("\n", flaggedLines)).append("\n\n");
        } else {
            sb.append("No explicit 'high', 'low', or 'abnormal' keywords were detected in the extracted text. Always confirm every value with your ordering physician.\n\n");
        }

        sb.append("5. Explanation of Medical Terms\n");
        sb.append(String.join("\n", terms)).append("\n\n");

        sb.append("6. Questions the Patient Can Ask Their Doctor\n");
        sb.append("- Which results are outside my personal target range given my age and medical history?\n");
        sb.append("- Should any borderline tests be repeated or followed up over time?\n");
        sb.append("- Are any lifestyle, diet, or follow-up steps recommended based on these results?\n\n");

        sb.append("7. Safety Note\n");
        sb.append("This summary was generated via structured document parsing (offline educational fallback) and does not constitute a medical diagnosis. Please consult a qualified healthcare professional to interpret your complete report.");

        return sb.toString();
    }

    /*
     * =========================================================
     * FOOD IMAGE ANALYSIS
     * =========================================================
     */

    public String analyzeFoodImage(
            byte[] imageBytes,
            String contentType
    ) {
        if (imageBytes == null || imageBytes.length == 0) {
            throw new RuntimeException("Food image cannot be empty.");
        }

        if (contentType == null || contentType.isBlank()) {
            throw new RuntimeException("Food image type is required.");
        }

        if (!isAiConfigured()) {
            return buildFallbackFoodPhotoResponse();
        }

        String base64Image = Base64.getEncoder().encodeToString(imageBytes);
        String dataUrl = "data:" + contentType + ";base64," + base64Image;

        String prompt = """
                You are a food and nutrition analysis assistant.

                Analyze the food image and provide an approximate
                nutritional estimate.

                IMPORTANT RULES:

                1. Identify the most likely food or foods visible in the image.
                2. Estimate the approximate serving size.
                3. Estimate approximate calories for the visible portion.
                4. Clearly state that calorie estimates from images are approximate.
                5. Do not claim exact calories when the portion cannot be measured accurately.
                6. Mention uncertainty when the food or portion cannot be identified confidently.
                7. Give simple general suitability guidance.
                8. Do not diagnose any disease.
                9. Do not replace advice from a qualified nutritionist or healthcare professional.

                FORMAT:

                Food Name:

                Estimated Portion:

                Approximate Calories:

                Suitability:

                Explanation:

                Important Note:

                The result is an image-based estimate and should
                not be treated as an exact nutritional measurement.
                """;

        try {
            ResponseInputItem imageInput =
                    ResponseInputItem.ofMessage(
                            ResponseInputItem.Message.builder()
                                    .role(ResponseInputItem.Message.Role.USER)
                                    .addInputTextContent(prompt)
                                    .addContent(
                                            ResponseInputImage.builder()
                                                    .detail(ResponseInputImage.Detail.AUTO)
                                                    .imageUrl(dataUrl)
                                                    .build()
                                    )
                                    .build()
                    );

            ResponseCreateParams params =
                    ResponseCreateParams.builder()
                            .model(model)
                            .inputOfResponse(List.of(imageInput))
                            .build();

            Response response = client.responses().create(params);

            StringBuilder result = new StringBuilder();

            response.output()
                    .stream()
                    .flatMap(item -> item.message().stream())
                    .flatMap(message -> message.content().stream())
                    .flatMap(content -> content.outputText().stream())
                    .forEach(outputText -> {
                        if (result.length() > 0) {
                            result.append("\n");
                        }
                        result.append(outputText.text());
                    });

            if (result.isEmpty()) {
                return buildFallbackFoodPhotoResponse();
            }

            return result.toString();
        } catch (Exception exception) {
            return buildFallbackFoodPhotoResponse();
        }
    }

    private String buildFallbackFoodPhotoResponse() {
        return """
                Food Name: Uploaded Meal Image (Live Vision Unavailable)

                Estimated Portion: Unable to visually measure portion without live Vision AI connection

                Approximate Calories: Use the Food & Calorie Lookup tool above by entering the meal items and estimated weight in grams for an accurate database calculation.

                Suitability: Balance meals with lean protein, high-fiber vegetables, whole grains, and controlled added oils/sugars.

                Explanation: Live OpenAI Vision analysis is currently unavailable in this environment (check OPENAI_API_KEY and model configuration). Your image was validated and received successfully.

                Important Note: Image-based calorie estimates are approximate and should not replace weighed food logs or guidance from a qualified dietitian.
                """;
    }
}
