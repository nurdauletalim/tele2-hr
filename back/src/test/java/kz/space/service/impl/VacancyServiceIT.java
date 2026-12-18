package kz.space.service.impl;

import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.IntegrationBase;
import kz.space.security.Actor;
import kz.space.service.VacancyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@Transactional
class VacancyServiceIT extends IntegrationBase {
    private static final Actor ADMIN = new Actor(42, List.of("super-admin"));

    @Autowired
    VacancyService vacancies;

    @Test
    void publishingAManualVacancyMakesItVisibleAndEditable() {
        var body = vacancy("QA Engineer", "Алматы", 0, "full", "office", "Тестовая вакансия");
        var created = vacancies.upsert(ADMIN, body);
        String id = created.get("id").asText();
        assertTrue(created.get("manual").asBoolean());
        assertEquals(42, created.get("staff").asLong());
        assertTrue(vacancies.catalog().contains(id));
        assertTrue(vacancies.find(id).isPresent());

        var edit = vacancy("Senior QA Engineer", "Алматы", 0, "full", "remote", "Обновлённое описание").put("id", id);
        var updated = vacancies.upsert(ADMIN, edit);
        assertEquals("Senior QA Engineer", updated.get("title").asText());
        assertEquals(id, updated.get("id").asText());
    }

    @Test
    void closingAVacancyHidesItFromTheCatalogAndReopeningRestoresIt() {
        var body = vacancy("Closable role", "Астана", 1, "part", "hybrid", "Описание");
        String id = vacancies.upsert(ADMIN, body).get("id").asText();

        vacancies.setClosed(id, true);
        assertFalse(vacancies.catalog().contains(id));
        assertTrue(vacancies.find(id).isEmpty());

        vacancies.setClosed(id, false);
        assertTrue(vacancies.catalog().contains(id));
    }

    @Test
    void upsertRejectsAnUnknownId() {
        var body = JsonNodeFactory.instance.objectNode().put("id", "9999999999999");
        assertThrows(ResponseStatusException.class, () -> vacancies.upsert(ADMIN, body));
    }

    @Test
    void setClosedRejectsAnUnknownId() {
        assertThrows(ResponseStatusException.class, () -> vacancies.setClosed("no-such-id", true));
    }

    private static ObjectNode vacancy(String title, String city, int dir, String type, String format, String body) {
        return JsonNodeFactory.instance.objectNode()
                .put("title", title)
                .put("city", city)
                .put("dir", dir)
                .put("type", type)
                .put("format", format)
                .put("body", body);
    }
}
