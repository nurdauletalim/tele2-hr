package kz.space.service.impl;

import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AlertServiceTest {
    @Test
    void matchesChecksFreeTextAndExactFilters() {
        var job = JsonNodeFactory.instance.objectNode().put("city", "Алматы").put("body", "SQL и Python");
        var filters = JsonNodeFactory.instance.objectNode().put("city", "Алматы").put("q", "python sql");
        assertTrue(AlertServiceImpl.matches(filters, job));
        assertFalse(AlertServiceImpl.matches(filters.put("city", "Астана"), job));
    }
}
