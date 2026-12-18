package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import jakarta.persistence.EntityManager;
import kz.space.entity.SyncState;
import kz.space.entity.Vacancy;
import kz.space.model.dto.Catalog;
import kz.space.repository.SyncStateRepository;
import kz.space.repository.VacancyRepository;
import kz.space.service.AlertService;
import kz.space.service.VacancyService;
import kz.space.service.VacancySyncService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.stream.Collectors;

import static kz.space.Json.str;

@Service
public class VacancySyncServiceImpl implements VacancySyncService {
    private static final long SYNC_LOCK_KEY = 720014;

    private final EntityManager em;
    private final JdbcTemplate db;
    private final SobesClient sobes;
    private final VacancyService vacancies;
    private final VacancyRepository vacancyRepository;
    private final SyncStateRepository syncState;
    private final AlertService alerts;

    public VacancySyncServiceImpl(EntityManager em, JdbcTemplate db, SobesClient sobes, VacancyService vacancies,
                                  VacancyRepository vacancyRepository, SyncStateRepository syncState,
                                  AlertService alerts) {
        this.em = em;
        this.db = db;
        this.sobes = sobes;
        this.vacancies = vacancies;
        this.vacancyRepository = vacancyRepository;
        this.syncState = syncState;
        this.alerts = alerts;
    }

    @Override
    @Transactional
    public boolean refresh(String mode) {
        // Transaction-scoped advisory lock: a concurrent sync (CLI job, startup or staff button) simply backs off.
        if (!tryLock()) {
            return false;
        }
        ArrayNode jobs;
        try {
            jobs = sobes.load(mode);
        } catch (Exception e) {
            updateState(state -> state.setProblem("sync_failed"));
            return false;
        }

        Catalog previous = vacancies.catalog();
        replaceRemoteVacancies(jobs);
        updateState(state -> {
            state.setLastOk(Instant.now());
            state.setProblem("");
        });
        alerts.queue(previous, vacancies.catalog().jobs());
        db.update("delete from alerts where not active and consent_at<now()-interval '24 hours'");
        System.out.println("catalog_synced count=" + jobs.size());
        return true;
    }

    private boolean tryLock() {
        Object locked = em.createNativeQuery("select pg_try_advisory_xact_lock(" + SYNC_LOCK_KEY + ")")
                .getSingleResult();
        return Boolean.TRUE.equals(locked);
    }

    /**
     * Rewrites all remote rows from the fresh payload while keeping the staff-set {@code closed} flag.
     */
    private void replaceRemoteVacancies(ArrayNode jobs) {
        List<String> incomingIds = new ArrayList<>();
        jobs.forEach(job -> incomingIds.add(str(job, "id")));
        Map<String, Boolean> closedById = closedFlags(incomingIds);

        vacancyRepository.deleteBySource(Vacancy.REMOTE);
        List<Vacancy> fresh = new ArrayList<>();
        for (JsonNode job : jobs) {
            Vacancy vacancy = Vacancy.fromRemote(job);
            vacancy.setClosed(closedById.getOrDefault(vacancy.getId(), false));
            fresh.add(vacancy);
        }
        vacancyRepository.saveAll(fresh);
    }

    private Map<String, Boolean> closedFlags(List<String> ids) {
        if (ids.isEmpty()) {
            return Map.of();
        }
        return vacancyRepository.findBySourceAndIdIn(Vacancy.REMOTE, ids).stream()
                .collect(Collectors.toMap(Vacancy::getId, Vacancy::isClosed));
    }

    private void updateState(Consumer<SyncState> change) {
        SyncState state = syncState.current();
        change.accept(state);
        syncState.save(state);
    }
}
