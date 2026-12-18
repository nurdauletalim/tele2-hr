package kz.space.service;

import com.fasterxml.jackson.databind.JsonNode;
import kz.space.security.Actor;

public interface StaffLogService {
    void audit(Actor user, String action, Object target);

    JsonNode stats();
}
