package kz.space.repository;

import kz.space.entity.Vacancy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface VacancyRepository extends JpaRepository<Vacancy, String> {
    List<Vacancy> findByClosedFalseOrderByPublishedAtDesc();

    List<Vacancy> findBySourceOrderByCreatedAtDesc(String source);

    List<Vacancy> findBySourceAndClosedTrue(String source);

    List<Vacancy> findBySourceAndIdIn(String source, Collection<String> ids);

    long deleteBySource(String source);
}
