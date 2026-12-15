package com.mediassist.backend.service;

import org.springframework.stereotype.Service;

@Service
public class MedicalReportAnalysisService {


    public String analyzeReport(String extractedText) {

        if (
            extractedText == null ||
            extractedText.trim().isEmpty()
        ) {

            return "No readable text was found in the medical report.";
        }


        String text =
                extractedText
                        .replaceAll("\\s+", " ")
                        .trim();


        StringBuilder analysis =
                new StringBuilder();


        analysis.append(
                "MEDICAL REPORT EDUCATIONAL SUMMARY\n\n"
        );


        analysis.append(
                "This summary is for educational purposes only. "
                + "It does not provide a medical diagnosis and "
                + "should not be used to change prescribed "
                + "medications or treatment.\n\n"
        );


        // ==========================================
        // REPORT SIZE
        // ==========================================

        analysis.append(
                "Report text successfully extracted.\n"
        );

        analysis.append(
                "Approximate extracted text length: "
        );

        analysis.append(text.length());

        analysis.append(
                " characters.\n\n"
        );


        // ==========================================
        // COMMON MEDICAL TERMS
        // ==========================================

        analysis.append(
                "Potentially relevant sections or terms:\n"
        );


        addTermIfPresent(
                analysis,
                text,
                "Hemoglobin",
                "Hemoglobin is a protein in red blood cells "
                + "that carries oxygen."
        );


        addTermIfPresent(
                analysis,
                text,
                "Glucose",
                "Glucose is a type of sugar measured in the blood "
                + "and is commonly used when evaluating blood-sugar "
                + "status."
        );


        addTermIfPresent(
                analysis,
                text,
                "Cholesterol",
                "Cholesterol is a lipid measured in blood. "
                + "Different cholesterol measurements can have "
                + "different clinical meanings."
        );


        addTermIfPresent(
                analysis,
                text,
                "Blood Pressure",
                "Blood pressure describes the pressure of blood "
                + "against artery walls."
        );


        addTermIfPresent(
                analysis,
                text,
                "TSH",
                "TSH is a hormone measurement commonly used when "
                + "evaluating thyroid function."
        );


        addTermIfPresent(
                analysis,
                text,
                "Creatinine",
                "Creatinine is a substance commonly measured "
                + "in blood as part of kidney-function evaluation."
        );


        addTermIfPresent(
                analysis,
                text,
                "Vitamin D",
                "Vitamin D is a nutrient involved in bone health "
                + "and other body functions."
        );


        addTermIfPresent(
                analysis,
                text,
                "Platelet",
                "Platelets are blood components involved in "
                + "blood clotting."
        );


        addTermIfPresent(
                analysis,
                text,
                "White Blood Cell",
                "White blood cells are part of the body's "
                + "immune system."
        );


        // ==========================================
        // GENERAL SAFETY MESSAGE
        // ==========================================

        analysis.append(
                "\nImportant:\n"
        );


        analysis.append(
                "Laboratory values should be interpreted using "
                + "the reference ranges provided by the laboratory "
                + "and the patient's clinical context. "
                + "Please discuss abnormal or concerning findings "
                + "with a qualified healthcare professional."
        );


        return analysis.toString();
    }


    // ==========================================
    // CHECK FOR MEDICAL TERM
    // ==========================================

    private void addTermIfPresent(
            StringBuilder analysis,
            String text,
            String term,
            String explanation
    ) {

        if (
            text.toLowerCase()
                    .contains(term.toLowerCase())
        ) {

            analysis.append("- ");

            analysis.append(term);

            analysis.append(": ");

            analysis.append(explanation);

            analysis.append("\n");
        }
    }
}