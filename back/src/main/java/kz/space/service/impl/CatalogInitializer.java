package kz.space.service.impl;

import kz.space.service.VacancyService;
import kz.space.service.VacancySyncService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Component
public record CatalogInitializer(VacancySyncService sync, VacancyService vacancies, SobesClient sobes, JdbcTemplate db) implements ApplicationRunner {
    public void run(ApplicationArguments args) {
        if (args.getNonOptionArgs().contains("sync")) return;
        var prev=vacancies.catalog();
        if (prev.last()==null || prev.last().isBefore(Instant.now().minus(Duration.ofDays(1))) || sobes.test) {
            if (!sync.refresh("ok")) System.err.println("catalog_sync_failed");
        }
        if (!sobes.test && "yes".equals(System.getenv("SEED_EXAMPLES"))) {
            for (var name: List.of("analytics","data","service"))
                db.update("insert into applications(job,title,email,sample) values ('56112','Продуктовый аналитик',?,?) on conflict do nothing",name+"@example.org",name);
        }
    }
}
