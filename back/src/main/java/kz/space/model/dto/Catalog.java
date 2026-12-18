package kz.space.model.dto;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;

import java.time.Instant;

import static kz.space.Json.str;

public record Catalog(ArrayNode jobs, Instant last, String error, boolean remote) {
    public JsonNode find(String id) {
        for (JsonNode job : jobs) {
            if (str(job, "id").equals(id)) {
                return job;
            }
        }
        return null;
    }

    public boolean contains(String id) {
        return find(id) != null;
    }
}
