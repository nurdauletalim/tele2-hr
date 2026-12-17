package kz.space.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import kz.space.model.dto.Catalog;

public interface AlertService {
    void subscribe(String email, JsonNode raw);
    boolean verify(String token, boolean confirm);
    void queue(Catalog old, ArrayNode jobs);
    long pendingCount();
}
