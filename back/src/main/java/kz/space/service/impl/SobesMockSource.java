package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.Set;

import static kz.space.Json.str;

/**
 * Serves the bundled fixtures and simulates the failure modes the staff cabinet can trigger for demos.
 */
@Component
public class SobesMockSource {
    private static final Set<String> FAILING_MODES = Set.of("auth", "offline", "limit");
    private static final int TELE2_EMPLOYER_ID = 122339;
    private static final String CLOSABLE_JOB_ID = "56112";

    private final ObjectMapper json;

    public SobesMockSource(ObjectMapper json) {
        this.json = json;
    }

    public ArrayNode mock(String mode) throws IOException {
        if (FAILING_MODES.contains(mode)) {
            throw new IOException("mock_" + mode);
        }
        ArrayNode jobs = json.createArrayNode();
        if ("empty".equals(mode)) {
            return jobs;
        }
        ArrayNode fixtures = (ArrayNode) readFixture("/fixtures/jobs.json");
        if ("new".equals(mode)) {
            fixtures.insert(0, readFixture("/fixtures/extra.json"));
        }
        for (JsonNode fixture : fixtures) {
            if (!str(fixture, "status").equals("open") || fixture.path("employer_id").asInt() != TELE2_EMPLOYER_ID) {
                continue;
            }
            if ("closed".equals(mode) && str(fixture, "id").equals(CLOSABLE_JOB_ID)) {
                continue;
            }
            boolean partial = "partial".equals(mode) && jobs.isEmpty();
            jobs.add(toJob(fixture, partial));
        }
        return jobs;
    }

    private JsonNode toJob(JsonNode fixture, boolean partial) {
        return json.createObjectNode()
                .put("id", str(fixture, "id"))
                .put("title", str(fixture, "name"))
                .put("city", str(fixture.path("city"), "name"))
                .put("dir", fixture.path("category").path("id").asInt() / 101 - 1)
                .put("exp", str(fixture, "experience"))
                .put("type", str(fixture, "employment"))
                .put("format", partial ? "" : str(fixture, "format"))
                .put("body", partial ? "" : str(fixture, "description"))
                .put("skills", str(fixture, "requirements"))
                .put("conditions", str(fixture, "conditions"))
                .put("date", str(fixture, "published_at"))
                .put("url", str(fixture, "url"));
    }

    private JsonNode readFixture(String resource) throws IOException {
        try (InputStream stream = getClass().getResourceAsStream(resource)) {
            return json.readTree(stream);
        }
    }
}
