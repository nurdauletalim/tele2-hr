package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;

import static kz.space.Json.str;

@Component
public class SobesMockSource {
    private final ObjectMapper json;

    public SobesMockSource(ObjectMapper json) { this.json = json; }

    public ArrayNode mock(String mode) throws IOException {
        if (Set.of("auth","offline","limit").contains(mode)) throw new IOException("mock_"+mode);
        ArrayNode jobs=json.createArrayNode();
        if ("empty".equals(mode)) return jobs;
        ArrayNode list=(ArrayNode) json.readTree(getClass().getResourceAsStream("/fixtures/jobs.json"));
        if ("new".equals(mode)) list.insert(0,json.readTree(getClass().getResourceAsStream("/fixtures/extra.json")));
        for (var v:list) {
            if (!str(v,"status").equals("open") || v.path("employer_id").asInt()!=122339) continue;
            if ("closed".equals(mode) && str(v,"id").equals("56112")) continue;
            boolean partial="partial".equals(mode) && jobs.isEmpty();
            jobs.addObject().put("id",str(v,"id")).put("title",str(v,"name")).put("city",str(v.path("city"),"name"))
                .put("dir",v.path("category").path("id").asInt()/101-1).put("exp",str(v,"experience"))
                .put("type",str(v,"employment")).put("format",partial?"":str(v,"format")).put("body",partial?"":str(v,"description"))
                .put("skills",str(v,"requirements")).put("conditions",str(v,"conditions")).put("date",str(v,"published_at")).put("url",str(v,"url"));
        }
        return jobs;
    }
}
