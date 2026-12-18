package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SobesVacancyMapperTest {
    private final ObjectMapper json = new ObjectMapper();
    private final SobesVacancyMapper mapper;

    SobesVacancyMapperTest() throws IOException {
        mapper = new SobesVacancyMapper(json);
    }

    @Test
    void protectFieldsAndDecodeDescription() {
        String category = "66fd5069425cf31f0fe56cf5";
        var vacancy = json.createObjectNode()
                .put("status", "PUBLISHED")
                .put("vacancyIdNumber", 22)
                .put("name", "Инженер")
                .put("descriptionMarked",
                        "[{\"insert\":\"Текст\\n\"},{\"insert\":{\"image\":\"x\"}},{\"insert\":\"Условия\"}]")
                .put("salaryMin", 300000)
                .put("currencyCode", "KZT")
                .put("workMode", "5/2")
                .put("url", "https://example.org/")
                .put("privateData", "secret");
        vacancy.putArray("categoriesIds").add(category);
        assertTrue(SobesClient.visible(vacancy));

        var job = mapper.map(vacancy, Set.of(category));
        assertEquals("Текст\nУсловия", job.get("body").asText());
        assertEquals("от 300000 KZT", job.get("salary").asText());
        assertEquals(1, job.get("dir").asInt());
        assertEquals("", job.get("format").asText());
        assertEquals("", job.get("url").asText());
        assertFalse(job.has("privateData"));
        assertEquals(-1, mapper.map(vacancy, Set.of()).get("dir").asInt());

        assertFalse(SobesClient.visible(vacancy.put("isHidden", true)));
        assertFalse(SobesClient.visible(vacancy.put("isHidden", false).put("status", "ARCHIVED")));
        assertThrows(IllegalArgumentException.class,
                () -> mapper.map(vacancy.put("vacancyIdNumber", "../bad"), Set.of()));
    }
}
