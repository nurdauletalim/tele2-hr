package kz.space.service.impl;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ResumeValidatorTest {
    @Test
    void phoneAcceptsDigitsWithinRange() {
        assertTrue(ResumeValidator.isValidPhone("+7 700 000 00 00"));
        assertFalse(ResumeValidator.isValidPhone("    "));
    }

    @Test
    void validChecksPdfAndDocxSignatures() {
        assertFalse(ResumeValidator.isValidResume(".pdf", "text".getBytes()));
        assertTrue(ResumeValidator.isValidResume(".pdf", "%PDF-1.4\n%%EOF".getBytes()));
        assertFalse(ResumeValidator.isValidResume(".docx", "%PDF-1.4\n%%EOF".getBytes()));
    }
}
