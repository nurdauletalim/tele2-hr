package kz.space;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * Shares one Postgres container across all integration test classes. It is started manually and left to the
 * Testcontainers reaper, because {@code @Container} on a static field would stop it after the first test class.
 */
@SpringBootTest(classes = Space.class)
public abstract class IntegrationBase {
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:17-alpine");

    static {
        POSTGRES.start();
    }

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("JDBC_URL", POSTGRES::getJdbcUrl);
        registry.add("DB_USER", POSTGRES::getUsername);
        registry.add("DB_PASSWORD", POSTGRES::getPassword);
        registry.add("SITE_URL", () -> "http://localhost:8080");
        registry.add("SIGNING_SECRET", () -> "test-signing-secret-at-least-32-characters-long");
    }
}
