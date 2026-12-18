package kz.space.service.impl;

import kz.space.service.MetricsService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class MetricsServiceImpl implements MetricsService {
    private final JdbcTemplate db;

    public MetricsServiceImpl(JdbcTemplate db) {
        this.db = db;
    }

    @Override
    public void record(String event) {
        db.update("insert into metrics(event,total) values (?,1) "
                + "on conflict(event) do update set total=metrics.total+1", event);
    }
}
