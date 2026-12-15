package com.mediassist.backend.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PdfTextExtractionService {

    public String extractText(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("PDF file is empty");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.equalsIgnoreCase("application/pdf")) {

            throw new RuntimeException(
                    "Only PDF files are supported at this stage"
            );
        }

        try {

            byte[] pdfBytes = file.getBytes();

            try (PDDocument document =
                         Loader.loadPDF(pdfBytes)) {

                PDFTextStripper pdfTextStripper =
                        new PDFTextStripper();

                String extractedText =
                        pdfTextStripper.getText(document);

                if (extractedText == null ||
                        extractedText.trim().isEmpty()) {

                    return "No readable text found in this PDF.";
                }

                return extractedText.trim();
            }

        } catch (Exception exception) {

            throw new RuntimeException(
                    "Unable to extract text from PDF: "
                            + exception.getMessage()
            );
        }
    }
}