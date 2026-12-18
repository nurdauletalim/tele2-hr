package kz.space.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import kz.space.model.dto.Catalog;

public interface AlertService {
    void subscribe(String email, JsonNode filters);

    boolean verify(String token, boolean confirm);

    void queue(Catalog previous, ArrayNode jobs);

    long pendingCount();
}
