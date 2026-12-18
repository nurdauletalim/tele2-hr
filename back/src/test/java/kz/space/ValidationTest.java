package kz.space;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ValidationTest {
    @Test
    void emailRequiresConsentAndLowercases() {
        assertThrows(ResponseStatusException.class, () -> Validation.email("a@example.org", false));
        assertEquals("a@example.org", Validation.email("A@example.org", true));
    }
}
