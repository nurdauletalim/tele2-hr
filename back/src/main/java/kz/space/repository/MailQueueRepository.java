package kz.space.repository;

import kz.space.entity.MailQueueItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MailQueueRepository extends JpaRepository<MailQueueItem, Long> {
    long countBySentAtIsNull();
}
