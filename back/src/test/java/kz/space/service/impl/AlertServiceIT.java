package kz.space.service.impl;

import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import kz.space.IntegrationBase;
import kz.space.service.AlertService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;

@Transactional
class AlertServiceIT extends IntegrationBase {
    @Autowired
    AlertService alerts;
    @Autowired
    JdbcTemplate db;

    @Test
    void subscribingQueuesAConfirmationEmail() {
        var filters = JsonNodeFactory.instance.objectNode().put("city", "Алматы");
        alerts.subscribe("subscriber@example.org", filters);
        Long pending = db.queryForObject(
                "select count(*) from mail_queue q join alerts a on a.id=q.alert where a.email=? and q.job='confirm'",
                Long.class, "subscriber@example.org");
        assertEquals(1L, pending);
    }
}
