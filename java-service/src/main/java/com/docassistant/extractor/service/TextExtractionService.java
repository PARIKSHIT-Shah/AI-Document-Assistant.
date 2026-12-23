package com.docassistant.extractor.service;

import com.docassistant.extractor.dto.ExtractionResult;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Objects;

@Service
public class TextExtractionService {

    public ExtractionResult extract(MultipartFile file) throws IOException {
        String name = Objects.requireNonNullElse(file.getOriginalFilename(), "").toLowerCase(Locale.ROOT);
        byte[] bytes = file.getBytes();

        if (name.endsWith(".pdf")) {
            return extractPdf(bytes);
        }
        if (name.endsWith(".docx")) {
            return extractDocx(bytes);
        }
        if (name.endsWith(".txt") || name.endsWith(".md")) {
            return new ExtractionResult(new String(bytes, StandardCharsets.UTF_8), null, "java-plain");
        }
        throw new IllegalArgumentException("Unsupported file type. Use PDF, DOCX, TXT or MD.");
    }

    private ExtractionResult extractPdf(byte[] bytes) throws IOException {
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true); // keeps multi-column layouts readable
            String text = stripper.getText(doc);
            return new ExtractionResult(text, doc.getNumberOfPages(), "java-pdfbox");
        }
    }

    private ExtractionResult extractDocx(byte[] bytes) throws IOException {
        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(bytes));
             XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
            return new ExtractionResult(extractor.getText(), null, "java-poi");
        }
    }
}
