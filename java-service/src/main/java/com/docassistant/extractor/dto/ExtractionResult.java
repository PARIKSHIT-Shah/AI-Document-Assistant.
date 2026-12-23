package com.docassistant.extractor.dto;

/**
 * Result returned to the Node.js API.
 *
 * @param text   the extracted plain text
 * @param pages  number of pages (PDF only, otherwise null)
 * @param engine which parser produced the text
 */
public record ExtractionResult(String text, Integer pages, String engine) {}
