package kz.space.service;

import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.model.dto.Catalog;
import kz.space.security.Actor;

import java.util.Optional;

public interface VacancyService {
    Catalog catalog();

    Optional<ObjectNode> find(String id);

    ArrayNode privateList();

    boolean setClosed(String id, boolean closed);

    ObjectNode upsert(Actor user, ObjectNode body);
}
