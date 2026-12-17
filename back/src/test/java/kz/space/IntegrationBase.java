package kz.space;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * Base for tests that need the real schema (schema.sql + ddl-auto=validate) against a live Postgres.
 * The container is a "singleton" started once in a static initializer and never stopped by us (the
 * Testcontainers reaper cleans it up at JVM exit) so it's shared across every subclass instead of
 * being torn down after the first test class — {@code @Testcontainers}/{@code @Container} would stop
 * a static field in each class's own afterAll, breaking that sharing.
 */
@SpringBootTest(classes=Space.class)
public abstract class IntegrationBase {
    static final PostgreSQLContainer<?> POSTGRES=new PostgreSQLContainer<>("postgres:17-alpine");
    static { POSTGRES.start(); }

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("JDBC_URL",POSTGRES::getJdbcUrl);
        registry.add("DB_USER",POSTGRES::getUsername);
        registry.add("DB_PASSWORD",POSTGRES::getPassword);
        registry.add("SITE_URL",()->"http://localhost:8080");
        registry.add("SIGNING_SECRET",()->"test-signing-secret-at-least-32-characters-long");
    }
}
