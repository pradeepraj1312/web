package com.mediassist.backend.service;

import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.responses.Response;
import com.openai.models.responses.ResponseCreateParams;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.openai.models.responses.ResponseInputImage;
import com.openai.models.responses.ResponseInputItem;

import java.util.Base64;
import java.util.List;
@Service
public class AIAnalysisService {

    @Value("${OPENAI_MODEL:gpt-5.6-luna}")
    private String model;

    private final OpenAIClient client;


    public AIAnalysisService() {

        /*
         * The OpenAI Java SDK reads the API key
         * from the OPENAI_API_KEY environment variable.
         */
        this.client =
                OpenAIOkHttpClient.fromEnv();
    }


    /*
     * =========================================================
     * GENERAL AI TEXT GENERATION
     * =========================================================
     *
     * This method is used by:
     *
     * 1. Medical report analysis
     * 2. Prescription medicine-name extraction
     *
     */

    public String generateText(
            String prompt
    ) {

        if (prompt == null ||
                prompt.trim().isEmpty()) {

            throw new RuntimeException(
                    "AI prompt cannot be empty."
            );
        }

        if (model == null ||
                model.isBlank()) {

            throw new RuntimeException(
                    "OpenAI model is not configured."
            );
        }

        try {

            ResponseCreateParams params =
                    ResponseCreateParams.builder()
                            .input(prompt)
                            .model(model)
                            .build();

            Response response =
                    client
                            .responses()
                            .create(params);

            StringBuilder result =
                    new StringBuilder();

            response.output()
                    .stream()
                    .flatMap(item ->
                            item.message().stream()
                    )
                    .flatMap(message ->
                            message.content().stream()
                    )
                    .flatMap(content ->
                            content.outputText().stream()
                    )
                    .forEach(outputText -> {

                        if (result.length() > 0) {

                            result.append("\n");
                        }

                        result.append(
                                outputText.text()
                        );
                    });

            if (result.isEmpty()) {

                throw new RuntimeException(
                        "OpenAI returned no readable text."
                );
            }

            return result.toString();

        } catch (Exception exception) {

            throw new RuntimeException(
                    "OpenAI request failed: "
                    + exception.getMessage()
            );
        }
    }


    /*
     * =========================================================
     * MEDICAL REPORT ANALYSIS
     * =========================================================
     */

    public String analyzeReport(
            String extractedText
    ) {

        if (extractedText == null ||
                extractedText.trim().isEmpty()) {

            return
                    "No readable text was found in the "
                    + "medical report.";
        }


        String prompt =
                buildMedicalReportPrompt(
                        extractedText
                );


        return generateText(prompt);
    }


    /*
     * =========================================================
     * MEDICAL REPORT PROMPT
     * =========================================================
     */

    private String buildMedicalReportPrompt(
            String extractedText
    ) {

        return """
                You are an educational medical-report
                explanation assistant.

                Analyze the medical report text below.

                IMPORTANT SAFETY RULES:

                1. Provide educational information only.

                2. Do not provide a medical diagnosis.

                3. Do not tell the patient to start,
                   stop, or change any medicine.

                4. Do not recommend changing a prescribed
                   dosage.

                5. Do not replace advice from a qualified
                   healthcare professional.

                6. Use reference ranges from the report
                   whenever they are available.

                7. Clearly distinguish normal, high, low,
                   and unclear findings.

                8. Never invent laboratory values.

                9. If information is missing, clearly say
                   that it cannot be determined from the
                   report.

                10. If the report itself contains a potentially
                    urgent or critical finding, advise the
                    patient to seek prompt professional
                    medical attention.

                11. Do not assume that a value is abnormal
                    when the report does not provide enough
                    information to determine this.

                12. Keep the language simple enough for a
                    patient to understand.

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
                """.formatted(
                        extractedText
                );
    }
    public String analyzeFoodImage(
        byte[] imageBytes,
        String contentType
) {

    if (imageBytes == null ||
            imageBytes.length == 0) {

        throw new RuntimeException(
                "Food image cannot be empty."
        );
    }

    if (contentType == null ||
            contentType.isBlank()) {

        throw new RuntimeException(
                "Food image type is required."
        );
    }

    String base64Image =
            Base64.getEncoder()
                    .encodeToString(imageBytes);

    String dataUrl =
            "data:"
            + contentType
            + ";base64,"
            + base64Image;

    String prompt = """
            You are a food and nutrition analysis assistant.

            Analyze the food image and provide an approximate
            nutritional estimate.

            IMPORTANT RULES:

            1. Identify the most likely food or foods visible
               in the image.

            2. Estimate the approximate serving size.

            3. Estimate approximate calories for the visible
               portion.

            4. Clearly state that calorie estimates from images
               are approximate.

            5. Do not claim exact calories when the portion
               cannot be measured accurately.

            6. Mention uncertainty when the food or portion
               cannot be identified confidently.

            7. Give simple general suitability guidance.

            8. Do not diagnose any disease.

            9. Do not replace advice from a qualified nutritionist
               or healthcare professional.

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
                        ResponseInputItem.Message
                                .builder()
                                .role(
                                        ResponseInputItem.Message.Role.USER
                                )
                                .addInputTextContent(prompt)
                                .addContent(
                                        ResponseInputImage
                                                .builder()
                                                .detail(
                                                        ResponseInputImage.Detail.AUTO
                                                )
                                                .imageUrl(dataUrl)
                                                .build()
                                )
                                .build()
                );

        ResponseCreateParams params =
                ResponseCreateParams
                        .builder()
                        .model(model)
                        .inputOfResponse(
                                List.of(imageInput)
                        )
                        .build();

        Response response =
                client
                        .responses()
                        .create(params);

        StringBuilder result =
                new StringBuilder();

        response.output()
                .stream()
                .flatMap(item ->
                        item.message().stream()
                )
                .flatMap(message ->
                        message.content().stream()
                )
                .flatMap(content ->
                        content.outputText().stream()
                )
                .forEach(outputText -> {

                    if (result.length() > 0) {
                        result.append("\n");
                    }

                    result.append(
                            outputText.text()
                    );
                });

        if (result.isEmpty()) {

            throw new RuntimeException(
                    "OpenAI returned no food analysis."
            );
        }

        return result.toString();

    } catch (Exception exception) {

        throw new RuntimeException(
                "Food image analysis failed: "
                + exception.getMessage()
        );
    }
}
}