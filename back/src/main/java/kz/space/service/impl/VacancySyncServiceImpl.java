package kz.space.service.impl;

import jakarta.persistence.EntityManager;
import kz.space.entity.Vacancy;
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
import java.util.stream.Collectors;

import static kz.space.Json.str;

@Service
public class VacancySyncServiceImpl implements VacancySyncService {
    private final EntityManager em;
    private final JdbcTemplate db;
    private final SobesClient sobes;
    private final VacancyService vacancies;
    private final VacancyRepository vacancyRepository;
    private final SyncStateRepository syncState;
    private final AlertService alerts;

    public VacancySyncServiceImpl(EntityManager em, JdbcTemplate db, SobesClient sobes, VacancyService vacancies,
                               VacancyRepository vacancyRepository, SyncStateRepository syncState, AlertService alerts) {
        this.em=em; this.db=db; this.sobes=sobes; this.vacancies=vacancies;
        this.vacancyRepository=vacancyRepository; this.syncState=syncState; this.alerts=alerts;
    }

    @Override
    @Transactional
    public boolean refresh(String mode) {
        Boolean locked=(Boolean) em.createNativeQuery("select pg_try_advisory_xact_lock(720014)").getSingleResult();
        if (!Boolean.TRUE.equals(locked)) return false;
        com.fasterxml.jackson.databind.node.ArrayNode jobs;
        try { jobs=sobes.load(mode); }
        catch (Exception ex) {
            var state=syncState.current();
            state.setProblem("sync_failed");
            syncState.save(state);
            return false;
        }
        var old=vacancies.catalog();
        List<String> incomingIds=new ArrayList<>();
        for (var v:jobs) incomingIds.add(str(v,"id"));
        Map<String,Boolean> closedById = incomingIds.isEmpty() ? Map.of() :
            vacancyRepository.findBySourceAndIdIn("remote",incomingIds).stream()
                .collect(Collectors.toMap(Vacancy::getId, Vacancy::isClosed));
        vacancyRepository.deleteBySource("remote");
        List<Vacancy> entities=new ArrayList<>();
        for (var v:jobs) {
            var entity=Vacancy.fromRemote(v);
            entity.setClosed(closedById.getOrDefault(entity.getId(),false));
            entities.add(entity);
        }
        vacancyRepository.saveAll(entities);
        var state=syncState.current();
        state.setLastOk(Instant.now());
        state.setProblem("");
        syncState.save(state);
        alerts.queue(old,vacancies.catalog().jobs());
        db.update("delete from alerts where not active and consent_at<now()-interval '24 hours'");
        System.out.println("catalog_synced count="+jobs.size());
        return true;
    }
}
