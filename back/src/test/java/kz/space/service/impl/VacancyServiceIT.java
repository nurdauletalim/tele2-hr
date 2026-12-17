package kz.space.service.impl;

import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import kz.space.IntegrationBase;
import kz.space.security.Actor;
import kz.space.service.VacancyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Transactional
class VacancyServiceIT extends IntegrationBase {
    @Autowired VacancyService vacancies;

    private static final Actor ADMIN=new Actor(42,List.of("super-admin"));

    @Test void publishingAManualVacancyMakesItVisibleAndEditable() {
        var body=JsonNodeFactory.instance.objectNode()
            .put("title","QA Engineer").put("city","Алматы").put("dir",0)
            .put("type","full").put("format","office").put("body","Тестовая вакансия");
        var created=vacancies.upsert(ADMIN,body);
        String id=created.get("id").asText();
        assertTrue(created.get("manual").asBoolean());
        assertEquals(42,created.get("staff").asLong());
        assertNotNull(vacancies.catalog().find(id));
        assertTrue(vacancies.find(id).isPresent());

        var edit=JsonNodeFactory.instance.objectNode().put("id",id)
            .put("title","Senior QA Engineer").put("city","Алматы").put("dir",0)
            .put("type","full").put("format","remote").put("body","Обновлённое описание");
        var updated=vacancies.upsert(ADMIN,edit);
        assertEquals("Senior QA Engineer",updated.get("title").asText());
        assertEquals(id,updated.get("id").asText());
    }

    @Test void closingAVacancyHidesItFromTheCatalogAndReopeningRestoresIt() {
        var body=JsonNodeFactory.instance.objectNode()
            .put("title","Closable role").put("city","Астана").put("dir",1)
            .put("type","part").put("format","hybrid").put("body","Описание");
        String id=vacancies.upsert(ADMIN,body).get("id").asText();

        vacancies.setClosed(id,true);
        assertNull(vacancies.catalog().find(id));
        assertTrue(vacancies.find(id).isEmpty());

        vacancies.setClosed(id,false);
        assertNotNull(vacancies.catalog().find(id));
    }

    @Test void upsertRejectsAnUnknownId() {
        var body=JsonNodeFactory.instance.objectNode().put("id","9999999999999");
        assertThrows(ResponseStatusException.class,()->vacancies.upsert(ADMIN,body));
    }

    @Test void setClosedRejectsAnUnknownId() {
        assertThrows(ResponseStatusException.class,()->vacancies.setClosed("no-such-id",true));
    }
}
