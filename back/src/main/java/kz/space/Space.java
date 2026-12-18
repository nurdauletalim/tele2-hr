package kz.space;

import com.fasterxml.jackson.databind.ObjectMapper;
import kz.space.service.VacancySyncService;
import kz.space.service.impl.SobesClient;
import kz.space.service.impl.SobesMockSource;
import kz.space.service.impl.SobesVacancyMapper;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.List;

@SpringBootApplication
@EnableScheduling
public class Space {
    public static void main(String[] args) {
        List<String> commands = List.of(args);
        if (commands.contains("probe")) {
            probeSobes();
            return;
        }

        boolean syncOnly = commands.contains("sync");
        SpringApplication app = new SpringApplication(Space.class);
        if (syncOnly) {
            System.setProperty("space.sync", "true");
            app.setWebApplicationType(WebApplicationType.NONE);
        }
        var context = app.run(args);
        if (syncOnly) {
            boolean synced = context.getBean(VacancySyncService.class).refresh("ok");
            context.close();
            System.exit(synced ? 0 : 1);
        }
    }

    private static void probeSobes() {
        try {
            var json = new ObjectMapper();
            var sobes = new SobesClient(json, new SobesVacancyMapper(json), new SobesMockSource(json));
            if (!sobes.isTestMode()) {
                throw new IllegalArgumentException();
            }
            System.out.println("Sobes OK · " + sobes.load("ok").size() + " вакансий");
        } catch (Exception e) {
            System.err.println("Sobes недоступен. Проверь режим, доступы и соединение.");
            System.exit(1);
        }
    }
}
