package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import kz.space.security.Actor;
import kz.space.service.StaffLogService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import static kz.space.Json.parse;

@Service
public class StaffLogServiceImpl implements StaffLogService {
    private final JdbcTemplate db;
    private final ObjectMapper json;

    public StaffLogServiceImpl(JdbcTemplate db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Override
    public void audit(Actor user, String action, Object target) {
        db.update("insert into staff_log(actor,action,item) values (?,?,?)",
                String.valueOf(user.id()), action, String.valueOf(target));
    }

    @Override
    public JsonNode stats() {
        String stats = db.queryForObject("""
                select json_build_object('active',(select count(*) from alerts where active),
                'pending',(select count(*) from mail_queue where sent_at is null),
                'sent',(select count(*) from mail_queue where sent_at is not null),
                'events',(select json_object_agg(event,total) from metrics),
                'log',(select json_agg(x) from
                    (select at,actor,action,item from staff_log order by id desc limit 15)x))::text
                """, String.class);
        return parse(json, stats);
    }
}
