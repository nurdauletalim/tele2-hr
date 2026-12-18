package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.entity.SyncState;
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
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Pattern;

import static kz.space.Json.str;
import static kz.space.Validation.error;
import static kz.space.Validation.require;

@Service
public class VacancyServiceImpl implements VacancyService {
    private static final String[] EDITABLE_FIELDS =
            {"title", "city", "dir", "type", "format", "body", "skills", "exp", "conditions", "meta", "closed"};
    private static final List<String> TEXT_FIELDS = List.of("title", "city", "body", "exp", "conditions", "skills");
    private static final Set<String> TYPES = Set.of("full", "part");
    private static final Set<String> FORMATS = Set.of("office", "remote", "hybrid");
    private static final int DIRECTION_COUNT = 4;
    private static final Pattern META_KEY = Pattern.compile("seo(Title)?(Kk|En)?");
    private static final long MIN_MANUAL_ID = 1_000_000_000_000L;
    private static final long MAX_MANUAL_ID = 9_000_000_000_000_000L;

    private final ObjectMapper json;
    private final VacancyRepository vacancies;
    private final SyncStateRepository syncState;
    private final SobesClient sobes;
    private final AlertService alerts;

    public VacancyServiceImpl(ObjectMapper json, VacancyRepository vacancies, SyncStateRepository syncState,
                              SobesClient sobes, AlertService alerts) {
        this.json = json;
        this.vacancies = vacancies;
        this.syncState = syncState;
        this.sobes = sobes;
        this.alerts = alerts;
    }

    @Override
    public Catalog catalog() {
        SyncState state = syncState.current();
        ArrayNode jobs = json.createArrayNode();
        vacancies.findByClosedFalseOrderByPublishedAtDesc().forEach(vacancy -> jobs.add(vacancy.toJson(json)));
        return new Catalog(jobs, state.getLastOk(), state.getProblem(), sobes.isTestMode());
    }

    @Override
    public Optional<ObjectNode> find(String id) {
        return vacancies.findById(id)
                .filter(vacancy -> !vacancy.isClosed())
                .map(vacancy -> vacancy.toJson(json));
    }

    @Override
    public ArrayNode privateList() {
        ArrayNode result = json.createArrayNode();
        vacancies.findBySourceOrderByCreatedAtDesc(Vacancy.MANUAL).forEach(v -> result.add(v.toAdminJson(json)));
        vacancies.findBySourceAndClosedTrue(Vacancy.REMOTE).forEach(v -> result.add(v.toAdminJson(json)));
        return result;
    }

    @Override
    @Transactional
    public boolean setClosed(String id, boolean closed) {
        requireEditable();
        require(!id.isEmpty(), 422, "status");
        Catalog previous = catalog();
        Vacancy vacancy = vacancies.findById(id).orElseThrow(() -> error(409, "source"));
        vacancy.setClosed(closed);
        vacancies.save(vacancy);
        alerts.queue(previous, catalog().jobs());
        return closed;
    }

    @Override
    @Transactional
    public ObjectNode upsert(Actor user, ObjectNode body) {
        requireEditable();
        Catalog previous = catalog();
        String id = str(body, "id");
        Vacancy existing = id.isBlank() ? null : vacancies.findById(id).filter(Vacancy::isManual).orElse(null);
        require(id.isBlank() || existing != null, 409, "source");
        validate(body);

        Vacancy vacancy = existing != null ? existing : newManualVacancy(user);
        vacancy.setTitle(str(body, "title"));
        vacancy.setCity(str(body, "city"));
        vacancy.setDir(body.path("dir").asInt(-1));
        vacancy.setType(str(body, "type"));
        vacancy.setFormat(str(body, "format"));
        vacancy.setBody(str(body, "body"));
        vacancy.setExp(str(body, "exp"));
        vacancy.setConditions(str(body, "conditions"));
        vacancy.setSkills(str(body, "skills"));
        vacancy.setSource(Vacancy.MANUAL);
        vacancy.setClosed(body.path("closed").asBoolean());
        vacancy.setUrl("");
        vacancy.setSalary("");
        if (body.has("meta")) {
            vacancy.setMeta(meta(body.get("meta")));
        }
        vacancies.save(vacancy);
        alerts.queue(previous, catalog().jobs());
        return vacancy.toAdminJson(json);
    }

    private void requireEditable() {
        require(!sobes.isTestMode(), 403, "read_only");
    }

    /**
     * Drops unknown fields and normalizes text fields to stripped strings, so the body can be read with
     * {@code str()} afterwards.
     */
    private void validate(ObjectNode body) {
        body.retain(EDITABLE_FIELDS);
        for (String field : TEXT_FIELDS) {
            JsonNode value = body.path(field);
            require(value.isMissingNode() || value.isTextual(), 422, "input");
            body.put(field, str(body, field));
        }
        int dir = body.path("dir").asInt(-1);
        require(!str(body, "title").isBlank()
                && !str(body, "city").isBlank()
                && !str(body, "body").isBlank()
                && body.path("dir").isInt() && dir >= 0 && dir < DIRECTION_COUNT
                && TYPES.contains(str(body, "type"))
                && FORMATS.contains(str(body, "format")), 422, "input");
        if (body.has("meta")) {
            JsonNode meta = body.get("meta");
            require(meta.isObject(), 422, "meta");
            for (Map.Entry<String, JsonNode> entry : meta.properties()) {
                require(META_KEY.matcher(entry.getKey()).matches() && entry.getValue().isTextual(), 422, "meta");
            }
        }
    }

    private static Map<String, String> meta(JsonNode node) {
        Map<String, String> meta = new LinkedHashMap<>();
        node.properties().forEach(entry -> meta.put(entry.getKey(), entry.getValue().asText()));
        return meta;
    }

    private static Vacancy newManualVacancy(Actor author) {
        var vacancy = new Vacancy();
        vacancy.setId(Long.toString(ThreadLocalRandom.current().nextLong(MIN_MANUAL_ID, MAX_MANUAL_ID)));
        vacancy.setStaffId(author.id());
        vacancy.setPublishedAt(Instant.now());
        return vacancy;
    }
}
