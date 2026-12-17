package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SobesVacancyMapperTest {
    private final ObjectMapper json=new ObjectMapper();
    private final SobesVacancyMapper mapper;
    SobesVacancyMapperTest() throws Exception { mapper=new SobesVacancyMapper(json); }

    @Test void protectFieldsAndDecodeDescription() {
        String category="66fd5069425cf31f0fe56cf5";
        var v=json.createObjectNode().put("status","PUBLISHED").put("vacancyIdNumber",22).put("name","Инженер")
                .put("descriptionMarked","[{\"insert\":\"Текст\\n\"},{\"insert\":{\"image\":\"x\"}},{\"insert\":\"Условия\"}]")
                .put("salaryMin",300000).put("currencyCode","KZT").put("workMode","5/2")
                .put("url","https://example.org/").put("privateData","secret");
        v.putArray("categoriesIds").add(category);
        assertTrue(SobesClient.visible(v));
        var j=mapper.map(v,Set.of(category));
        assertEquals("Текст\nУсловия",j.get("body").asText());
        assertEquals("от 300000 KZT",j.get("salary").asText());
        assertEquals(1,j.get("dir").asInt());
        assertEquals("",j.get("format").asText());
        assertEquals("",j.get("url").asText());
        assertFalse(j.has("privateData"));
        assertEquals(-1,mapper.map(v,Set.of()).get("dir").asInt());
        assertFalse(SobesClient.visible(v.put("isHidden",true)));
        assertFalse(SobesClient.visible(v.put("isHidden",false).put("status","ARCHIVED")));
        assertThrows(IllegalArgumentException.class,()->mapper.map(v.put("vacancyIdNumber","../bad"),Set.of()));
    }
}
