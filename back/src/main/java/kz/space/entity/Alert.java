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
 * Mapped only so that Hibernate validates the schema. Writes go through JdbcTemplate in AlertServiceImpl because
 * they rely on Postgres partial {@code on conflict ... where} upserts; the jsonb {@code filters} column is
 * deliberately left unmapped.
 */
@Data
@NoArgsConstructor
@Entity
@Table(name = "alerts")
public class Alert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String email;
    private String tokenHash;
    private Instant consentAt = Instant.now();
    private boolean active;
}
