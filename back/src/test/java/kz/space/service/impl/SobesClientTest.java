package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SobesClientTest {
    private final ObjectMapper json=new ObjectMapper();
    private final SobesClient sobes;
    SobesClientTest() throws Exception {
        var mapper=new SobesVacancyMapper(json);
        var mockSource=new SobesMockSource(json);
        sobes=new SobesClient(json,mapper,mockSource);
    }

    @Test void completePagination() {
        List<JsonNode> rows=SobesClient.pages(i->page(i,i));
        assertEquals(2,rows.size());
        assertThrows(IllegalArgumentException.class,()->SobesClient.pages(i->page(i,1)));
        assertThrows(IllegalArgumentException.class,()->SobesClient.pages(i->page(i,i).put("totalDocs",3)));
        assertThrows(IllegalArgumentException.class,()->SobesClient.pages(i->page(1,i)));
        assertThrows(IllegalArgumentException.class,()->SobesClient.pages(i->page(i,i).put("totalPages",i==1?2:3)));
    }
    ObjectNode page(int n,int id) {
        var page=json.createObjectNode().put("page",n).put("totalPages",2).put("totalDocs",2);
        page.putArray("docs").addObject().put("id","%024x".formatted(id));
        return page;
    }

    @Test void mockAndFailureScenarios() throws Exception {
        Assumptions.assumeFalse(sobes.test);
        assertEquals(16,sobes.load("ok").size());
        assertEquals(17,sobes.load("new").size());
        assertEquals(15,sobes.load("closed").size());
        assertEquals(0,sobes.load("empty").size());
        assertThrows(java.io.IOException.class,()->sobes.load("offline"));
    }
}
