package kz.space.service.impl;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ResumeValidatorTest {
    @Test void phoneAcceptsDigitsWithinRange() {
        assertTrue(ResumeValidator.phone("+7 700 000 00 00"));
        assertFalse(ResumeValidator.phone("    "));
    }

    @Test void validChecksPdfAndDocxSignatures() {
        assertFalse(ResumeValidator.valid(".pdf","text".getBytes()));
        assertTrue(ResumeValidator.valid(".pdf","%PDF-1.4\n%%EOF".getBytes()));
        assertFalse(ResumeValidator.valid(".docx","%PDF-1.4\n%%EOF".getBytes()));
    }
}
