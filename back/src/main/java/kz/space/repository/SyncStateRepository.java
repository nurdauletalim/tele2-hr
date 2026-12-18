package kz.space.repository;

import kz.space.entity.SyncState;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SyncStateRepository extends JpaRepository<SyncState, Boolean> {
    default SyncState current() {
        return findById(Boolean.TRUE).orElseThrow();
    }
}
