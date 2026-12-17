package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.entity.Vacancy;
import kz.space.model.dto.Catalog;
import kz.space.repository.SyncStateRepository;
import kz.space.repository.VacancyRepository;
import kz.space.security.Actor;
import kz.space.service.AlertService;
import kz.space.service.VacancyService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

import static kz.space.Json.str;
import static kz.space.Validation.require;

/** Read/write access to the vacancy catalog, backed by normalized `vacancy` rows. */
@Service
public class VacancyServiceImpl implements VacancyService {
    private final ObjectMapper json;
    private final VacancyRepository vacancies;
    private final SyncStateRepository syncState;
    private final SobesClient sobes;
    private final AlertService alerts;

    public VacancyServiceImpl(ObjectMapper json, VacancyRepository vacancies, SyncStateRepository syncState, SobesClient sobes, AlertService alerts) {
        this.json=json; this.vacancies=vacancies; this.syncState=syncState; this.sobes=sobes; this.alerts=alerts;
    }

    @Override
    public Catalog catalog() {
        var state=syncState.current();
        ArrayNode jobs=json.createArrayNode();
        for (var v:vacancies.findByClosedFalseOrderByPublishedAtDesc()) jobs.add(v.toJson(json));
        return new Catalog(jobs,state.getLastOk(),state.getProblem(),sobes.test);
    }

    @Override
    public Optional<ObjectNode> find(String id) {
        return vacancies.findById(id).filter(v->!v.isClosed()).map(v->v.toJson(json));
    }

    @Override
    public ArrayNode privateList() {
        ArrayNode result=json.createArrayNode();
        for (var v:vacancies.findBySourceOrderByCreatedAtDesc("manual")) result.add(v.toAdminJson(json));
        for (var v:vacancies.findBySourceAndClosedTrue("remote")) result.add(v.toAdminJson(json));
        return result;
    }

    private void requireEditable() { require(!sobes.test,403,"read_only"); }

    @Override
    @Transactional
    public boolean setClosed(String id, boolean closed) {
        requireEditable();
        require(!id.isEmpty(),422,"status");
        var old=catalog();
        var vacancy=vacancies.findById(id).orElse(null);
        require(vacancy!=null,409,"source");
        vacancy.setClosed(closed);
        vacancies.save(vacancy);
        alerts.queue(old,catalog().jobs());
        return closed;
    }

    @Override
    @Transactional
    public ObjectNode upsert(Actor user, ObjectNode body) {
        requireEditable();
        var old=catalog();
        String id=str(body,"id");
        Vacancy existing=id.isBlank() ? null : vacancies.findById(id).filter(v->v.getSource().equals("manual")).orElse(null);
        require(id.isBlank() || existing!=null,409,"source");
        body.retain("title","city","dir","type","format","body","skills","exp","conditions","meta","closed");
        for (String field:List.of("title","city","body","exp","conditions","skills")) {
            require(body.path(field).isMissingNode() || body.path(field).isTextual(),422,"input");
            body.put(field,str(body,field));
        }
        int dir=body.path("dir").asInt(-1);
        require(!str(body,"title").isBlank() && !str(body,"city").isBlank() && !str(body,"body").isBlank()
            && body.path("dir").isInt() && dir>=0 && dir<4 && Set.of("full","part").contains(str(body,"type"))
            && Set.of("office","remote","hybrid").contains(str(body,"format")),422,"input");
        if (body.has("meta")) {
            require(body.get("meta").isObject(),422,"meta");
            body.get("meta").fields().forEachRemaining(e->require(e.getKey().matches("seo(Title)?(Kk|En)?") && e.getValue().isTextual(),422,"meta"));
        }
        var entity=existing!=null ? existing : new Vacancy();
        entity.setTitle(str(body,"title")); entity.setCity(str(body,"city")); entity.setDir(dir);
        entity.setType(str(body,"type")); entity.setFormat(str(body,"format")); entity.setBody(str(body,"body"));
        entity.setExp(str(body,"exp")); entity.setConditions(str(body,"conditions")); entity.setSkills(str(body,"skills"));
        entity.setSource("manual");
        entity.setClosed(body.path("closed").asBoolean());
        entity.setUrl("");
        entity.setSalary("");
        if (body.has("meta")) {
            java.util.Map<String,String> meta=new java.util.LinkedHashMap<>();
            body.get("meta").fields().forEachRemaining(e->meta.put(e.getKey(),e.getValue().asText()));
            entity.setMeta(meta);
        }
        if (existing==null) {
            entity.setId(Long.toString(ThreadLocalRandom.current().nextLong(1000000000000L,9000000000000000L)));
            entity.setStaffId(user.id());
            entity.setPublishedAt(Instant.now());
        }
        vacancies.save(entity);
        alerts.queue(old,catalog().jobs());
        return entity.toAdminJson(json);
    }
}
