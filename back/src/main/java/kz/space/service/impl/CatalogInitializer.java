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
public class CatalogInitializer implements ApplicationRunner {
    private static final Duration MAX_CATALOG_AGE = Duration.ofDays(1);
    private static final List<String> EXAMPLE_SAMPLES = List.of("analytics", "data", "service");

    private final VacancySyncService sync;
    private final VacancyService vacancies;
    private final SobesClient sobes;
    private final JdbcTemplate db;

    public CatalogInitializer(VacancySyncService sync, VacancyService vacancies, SobesClient sobes, JdbcTemplate db) {
        this.sync = sync;
        this.vacancies = vacancies;
        this.sobes = sobes;
        this.db = db;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (args.getNonOptionArgs().contains("sync")) {
            return;
        }
        if (shouldSyncOnStartup() && !sync.refresh("ok")) {
            System.err.println("catalog_sync_failed");
        }
        if (!sobes.isTestMode() && "yes".equals(System.getenv("SEED_EXAMPLES"))) {
            seedExampleApplications();
        }
    }

    private boolean shouldSyncOnStartup() {
        Instant lastSync = vacancies.catalog().last();
        return lastSync == null || lastSync.isBefore(Instant.now().minus(MAX_CATALOG_AGE)) || sobes.isTestMode();
    }

    private void seedExampleApplications() {
        for (String sample : EXAMPLE_SAMPLES) {
            db.update("insert into applications(job,title,email,sample) values ('56112','Продуктовый аналитик',?,?) "
                    + "on conflict do nothing", sample + "@example.org", sample);
        }
    }
}
