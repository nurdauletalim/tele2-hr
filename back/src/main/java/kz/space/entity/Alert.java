package kz.space.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * A saved job-alert subscription. Documented as a JPA entity for schema validation; the
 * subscribe/verify/queue logic stays on JdbcTemplate (see AlertServiceImpl) because it relies on
 * Postgres-specific partial "on conflict ... where ..." upserts that have no clean JPA equivalent.
 * The jsonb "filters" column is intentionally left unmapped here since nothing reads it through JPA.
 */
@Data
@NoArgsConstructor
@Entity
@Table(name="alerts")
public class Alert {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private String email;
    private String tokenHash;
    private Instant consentAt=Instant.now();
    private boolean active;
}
