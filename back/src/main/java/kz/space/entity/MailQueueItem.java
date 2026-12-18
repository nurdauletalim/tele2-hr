package kz.space.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.Instant;

/**
 * Read-only mapping, see {@link Alert} for why the queue is written through JdbcTemplate.
 */
@Data
@NoArgsConstructor
@Entity
@Table(name = "mail_queue")
public class MailQueueItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne
    @JoinColumn(name = "alert")
    private Alert alert;
    private String job;
    @Column(columnDefinition = "text")
    private String body;
    private int attempts;
    private Instant nextTry;
    private Instant sentAt;
}
