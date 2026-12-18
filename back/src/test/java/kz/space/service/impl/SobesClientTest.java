package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assumptions.assumeFalse;

class SobesClientTest {
    private final ObjectMapper json = new ObjectMapper();
    private final SobesClient sobes;

    SobesClientTest() throws IOException {
        sobes = new SobesClient(json, new SobesVacancyMapper(json), new SobesMockSource(json));
    }

    @Test
    void completePagination() {
        List<JsonNode> rows = SobesClient.pages(i -> page(i, i));
        assertEquals(2, rows.size());
        assertThrows(IllegalArgumentException.class, () -> SobesClient.pages(i -> page(i, 1)));
        assertThrows(IllegalArgumentException.class, () -> SobesClient.pages(i -> page(i, i).put("totalDocs", 3)));
        assertThrows(IllegalArgumentException.class, () -> SobesClient.pages(i -> page(1, i)));
        assertThrows(IllegalArgumentException.class,
                () -> SobesClient.pages(i -> page(i, i).put("totalPages", i == 1 ? 2 : 3)));
    }

    @Test
    void mockAndFailureScenarios() throws Exception {
        assumeFalse(sobes.isTestMode());
        assertEquals(16, sobes.load("ok").size());
        assertEquals(17, sobes.load("new").size());
        assertEquals(15, sobes.load("closed").size());
        assertEquals(0, sobes.load("empty").size());
        assertThrows(IOException.class, () -> sobes.load("offline"));
    }

    private ObjectNode page(int number, int id) {
        var page = json.createObjectNode().put("page", number).put("totalPages", 2).put("totalDocs", 2);
        page.putArray("docs").addObject().put("id", "%024x".formatted(id));
        return page;
    }
}
