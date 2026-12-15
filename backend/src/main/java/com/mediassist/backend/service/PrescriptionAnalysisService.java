package com.mediassist.backend.service;

import com.mediassist.backend.dto.MedicineResponse;
import com.mediassist.backend.dto.PrescriptionAnalysisResponse;
import com.mediassist.backend.model.Medicine;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class PrescriptionAnalysisService {

    private final MedicineService medicineService;

    private final PdfTextExtractionService
            pdfTextExtractionService;

    private final AIAnalysisService aiAnalysisService;


    public PrescriptionAnalysisService(
            MedicineService medicineService,
            PdfTextExtractionService pdfTextExtractionService,
            AIAnalysisService aiAnalysisService
    ) {

        this.medicineService =
                medicineService;

        this.pdfTextExtractionService =
                pdfTextExtractionService;

        this.aiAnalysisService =
                aiAnalysisService;
    }


    public PrescriptionAnalysisResponse analyzePrescription(
            List<String> medicineNames
    ) {

        if (medicineNames == null ||
                medicineNames.isEmpty()) {

            throw new RuntimeException(
                    "Please provide at least one medicine name"
            );
        }

        List<MedicineResponse> medicines =
                new ArrayList<>();

        List<String> notFoundMedicines =
                new ArrayList<>();


        for (String medicineName : medicineNames) {

            if (medicineName == null ||
                    medicineName.trim().isEmpty()) {

                continue;
            }


            try {

                Medicine medicine =
                        medicineService
                                .getMedicineByName(
                                        medicineName.trim()
                                );

                medicines.add(
                        new MedicineResponse(medicine)
                );

            } catch (RuntimeException exception) {

                notFoundMedicines.add(
                        medicineName.trim()
                );
            }
        }


        String message;


        if (medicines.isEmpty()) {

            message =
                    "No matching medicines were found "
                    + "in the MediAssist AI medicine database.";

        } else {

            message =
                    "Prescription analysis completed. "
                    + medicines.size()
                    + " medicine(s) matched.";
        }


        if (!notFoundMedicines.isEmpty()) {

            message +=
                    " The following medicine(s) were not "
                    + "found: "
                    + String.join(
                            ", ",
                            notFoundMedicines
                    );
        }


        String safetyWarning =
                "This information is for educational purposes "
                + "only. Do not start, stop, or change a "
                + "medicine or dosage based only on this "
                + "information. Follow your prescription and "
                + "consult a qualified healthcare professional "
                + "for medication decisions.";


        return new PrescriptionAnalysisResponse(
                message,
                medicines,
                safetyWarning
        );
    }


    public PrescriptionAnalysisResponse analyzePrescriptionPdf(
            MultipartFile file
    ) throws IOException {


        if (file == null ||
                file.isEmpty()) {

            throw new RuntimeException(
                    "Please select a prescription PDF"
            );
        }


        String contentType =
                file.getContentType();


        if (contentType == null ||
                !contentType.equalsIgnoreCase(
                        "application/pdf"
                )) {

            throw new RuntimeException(
                    "Only PDF prescription files are supported"
            );
        }


        if (file.getSize() >
                10 * 1024 * 1024) {

            throw new RuntimeException(
                    "File size must be less than 10 MB"
            );
        }


        String extractedText =
                pdfTextExtractionService
                        .extractText(file);


        if (extractedText == null ||
                extractedText.trim().isEmpty()) {

            throw new RuntimeException(
                    "No readable text was found in the "
                    + "prescription PDF"
            );
        }


        /*
         * Use OpenAI to identify medicine names
         * from the complete extracted prescription text.
         */

        List<String> medicineNames =
                extractMedicineNamesWithAI(
                        extractedText
                );


        if (medicineNames.isEmpty()) {

            throw new RuntimeException(
                    "No medicine names could be identified "
                    + "from the prescription PDF."
            );
        }


        return analyzePrescription(
                medicineNames
        );
    }


    private List<String> extractMedicineNamesWithAI(
            String extractedText
    ) {

        String prompt =
                """
                You are a prescription medicine-name extraction
                assistant.

                Read the prescription text below and identify
                all medicine or tablet names.

                IMPORTANT RULES:

                1. Return ONLY medicine names.
                2. Return one medicine name per line.
                3. Do not return dosage amounts.
                4. Do not return tablet counts.
                5. Do not return frequency instructions.
                6. Do not return explanations.
                7. Do not return composition information.
                8. Do not return headings.
                9. Do not invent medicine names.
                10. If no medicine name can be identified,
                    return exactly:
                    NONE

                Examples:

                Input:
                Paracetamol 500 mg - 1 tablet after food

                Output:
                Paracetamol

                Input:
                Cetirizine 10 mg once daily

                Output:
                Cetirizine

                Prescription text:

                -------------------------
                %s
                -------------------------
                """.formatted(
                        extractedText
                );


        String aiResponse =
                aiAnalysisService
                        .generateText(prompt);


        List<String> medicineNames =
                new ArrayList<>();


        if (aiResponse == null ||
                aiResponse.trim().isEmpty()) {

            return medicineNames;
        }


        String cleanedResponse =
                aiResponse
                        .replace("```text", "")
                        .replace("```", "")
                        .trim();


        if (cleanedResponse.equalsIgnoreCase(
                "NONE"
        )) {

            return medicineNames;
        }


        String[] lines =
                cleanedResponse.split(
                        "\\r?\\n"
                );


        for (String line : lines) {

            String medicineName =
                    cleanMedicineName(line);


            if (medicineName.isEmpty()) {
                continue;
            }


            if (medicineName.equalsIgnoreCase(
                    "NONE"
            )) {
                continue;
            }


            if (!medicineNames.contains(
                    medicineName
            )) {

                medicineNames.add(
                        medicineName
                );
            }
        }


        return medicineNames;
    }


    private String cleanMedicineName(
            String line
    ) {

        if (line == null) {
            return "";
        }


        String cleaned =
                line.trim();


        /*
         * Remove bullet points.
         */

        cleaned =
                cleaned.replaceFirst(
                        "^[-*•]\\s*",
                        ""
                );


        /*
         * Remove numbering such as:
         *
         * 1. Paracetamol
         * 2) Cetirizine
         */

        cleaned =
                cleaned.replaceFirst(
                        "^\\d+[.)]\\s*",
                        ""
                );


        /*
         * Remove quotation marks.
         */

        cleaned =
                cleaned.replace(
                        "\"",
                        ""
                )
                .replace(
                        "'",
                        ""
                );


        /*
         * Remove unnecessary spaces.
         */

        cleaned =
                cleaned.trim();


        return cleaned;
    }
}