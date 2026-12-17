package kz.space.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/** Singleton row tracking the last successful Sobes sync. */
@Data
@NoArgsConstructor
@Entity
@Table(name="sync_state")
public class SyncState {
    @Id
    private Boolean singleton=Boolean.TRUE;
    private Instant lastOk;
    @Column(columnDefinition="text")
    private String problem;
}
