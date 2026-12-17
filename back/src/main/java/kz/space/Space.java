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

import java.util.Arrays;

@SpringBootApplication
@EnableScheduling
public class Space {
    public static void main(String[] args) {
        if (Arrays.asList(args).contains("probe")) {
            try {
                var json=new ObjectMapper();
                var mapper=new SobesVacancyMapper(json);
                var mockSource=new SobesMockSource(json);
                var source=new SobesClient(json,mapper,mockSource);
                if (!source.test) throw new IllegalArgumentException();
                var jobs=source.load("ok");
                System.out.println("Sobes OK · "+jobs.size()+" вакансий");
            } catch (Exception ex) {
                System.err.println("Sobes недоступен. Проверь режим, доступы и соединение.");
                System.exit(1);
            }
            return;
        }
        boolean job = Arrays.asList(args).contains("sync");
        SpringApplication app = new SpringApplication(Space.class);
        if (job) System.setProperty("space.sync","true");
        if (job) app.setWebApplicationType(WebApplicationType.NONE);
        var context=app.run(args);
        if (job) {
            boolean ok=context.getBean(VacancySyncService.class).refresh("ok");
            context.close();
            System.exit(ok ? 0 : 1);
        }
    }
}
