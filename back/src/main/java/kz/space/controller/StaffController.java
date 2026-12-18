package kz.space.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import kz.space.model.dto.Catalog;
import kz.space.model.dto.Finding;
import kz.space.model.dto.ResumeFile;
import kz.space.security.Actor;
import kz.space.security.ActorResolver;
import kz.space.service.ApplicationService;
import kz.space.service.StaffLogService;
import kz.space.service.VacancyService;
import kz.space.service.VacancySyncService;
import kz.space.service.impl.SobesClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

import static kz.space.Json.str;
import static kz.space.Validation.require;

@Tag(name = "Staff", description = "Эндпоинты кабинета рекрутера (/private/*), требуют сессионную cookie сотрудника")
@RestController
@RequestMapping("/private")
public class StaffController {
    private static final Set<String> SYNC_MODES =
            Set.of("ok", "new", "closed", "offline", "limit", "auth", "empty", "partial");
    private static final String VACANCY_EXAMPLE = """
            {"title":"QA Engineer","city":"Алматы","dir":0,"type":"full","format":"office",
             "body":"Описание вакансии","exp":"От 1 года до 3 лет",
             "conditions":"Полный день","skills":"SQL, Python"}""";

    private final ActorResolver actors;
    private final ApplicationService applications;
    private final VacancyService vacancies;
    private final VacancySyncService sync;
    private final StaffLogService staffLog;
    private final SobesClient sobes;

    public StaffController(ActorResolver actors, ApplicationService applications, VacancyService vacancies,
                           VacancySyncService sync, StaffLogService staffLog, SobesClient sobes) {
        this.actors = actors;
        this.applications = applications;
        this.vacancies = vacancies;
        this.sync = sync;
        this.staffLog = staffLog;
        this.sobes = sobes;
    }

    @Operation(summary = "Получить текущего сотрудника",
            description = "Резолвит личность и роли вызывающего по сессионной cookie через CMS.")
    @GetMapping("/me")
    public Actor me(HttpServletRequest request) {
        return actors.resolve(request);
    }

    @Operation(summary = "Получить статистику по работе staff",
            description = "Агрегированные счётчики из журнала действий сотрудников. Доступно только admin.")
    @GetMapping("/stats")
    public JsonNode stats(HttpServletRequest request) {
        require(staff(request).admin(), 403, "role");
        return staffLog.stats();
    }

    @Operation(summary = "Список заявок кандидатов",
            description = "Возвращает все поданные заявки с данными кандидата и текущим этапом воронки.")
    @GetMapping("/applications")
    public List<ObjectNode> applications(HttpServletRequest request) {
        staff(request);
        return applications.list();
    }

    @Operation(summary = "Скачать резюме кандидата",
            description = "Отдаёт сохранённый файл резюме (pdf/docx) по id заявки.")
    @GetMapping("/resume")
    public ResponseEntity<byte[]> resume(HttpServletRequest request,
                                         @Parameter(description = "Id заявки", example = "42")
                                         @RequestParam("id") long id) {
        Actor user = staff(request);
        ResumeFile file = applications.resume(id);
        staffLog.audit(user, "download", id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=resume-" + id + file.ext())
                .body(file.bytes());
    }

    @Operation(summary = "Перевести заявку на другой этап",
            description = "Допустимые значения stage: new, short, interview, hold.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"id\":42,\"stage\":\"short\"}"))))
    @PostMapping("/stage")
    public boolean stage(HttpServletRequest request, @RequestBody JsonNode body) {
        Actor user = staff(request);
        long id = body.path("id").asLong();
        String stage = str(body, "stage");
        applications.stage(id, stage);
        staffLog.audit(user, "stage:" + stage, id);
        return true;
    }

    @Operation(summary = "Запустить автоматический разбор резюме",
            description = "Сопоставляет демо-резюме кандидата с требуемыми навыками вакансии "
                    + "и возвращает список замечаний.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"id\":42}"))))
    @PostMapping("/review")
    public List<Finding> review(HttpServletRequest request, @RequestBody JsonNode body) {
        Actor user = staff(request);
        long id = body.path("id").asLong();
        List<Finding> findings = applications.review(id);
        staffLog.audit(user, "review", id);
        return findings;
    }

    @Operation(summary = "Запустить синхронизацию каталога с Sobes",
            description = "mode=ok доступен любому сотруднику; остальные демо-режимы (new, closed, offline, limit, "
                    + "auth, empty, partial) — только admin и только в mock/test-режиме.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"mode\":\"ok\"}"))))
    @PostMapping("/sync")
    public Catalog sync(HttpServletRequest request, @RequestBody JsonNode body) {
        Actor user = staff(request);
        String mode = str(body, "mode");
        require(mode.equals("ok") || (user.admin() && !sobes.isTestMode()), 403, "role");
        require(SYNC_MODES.contains(mode), 400, "mode");
        boolean refreshed = sync.refresh(mode);
        staffLog.audit(user, "sync", mode);
        Catalog catalog = vacancies.catalog();
        require(refreshed || !catalog.error().isEmpty(), 409, "busy");
        return catalog;
    }

    @Operation(summary = "Список вакансий для управления",
            description = "Включает ручные вакансии и закрытые вакансии из Sobes, "
                    + "со служебными полями (closed, staff).")
    @GetMapping("/vacancies")
    public ArrayNode listVacancies(HttpServletRequest request) {
        staff(request);
        return vacancies.privateList();
    }

    @Operation(summary = "Открыть или закрыть вакансию",
            description = "Переключает видимость вакансии в публичном каталоге без удаления записи.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"id\":\"56112\",\"closed\":true}"))))
    @PostMapping("/vacancy-status")
    public boolean vacancyStatus(HttpServletRequest request, @RequestBody ObjectNode body) {
        Actor user = staff(request);
        String id = str(body, "id");
        require(!id.isEmpty() && body.path("closed").isBoolean(), 422, "status");
        boolean closed = body.get("closed").booleanValue();
        vacancies.setClosed(id, closed);
        staffLog.audit(user, closed ? "vacancy:closed" : "vacancy:active", id);
        return true;
    }

    @Operation(summary = "Создать или обновить ручную вакансию",
            description = "Upsert вакансии с source=manual. Передай существующий id для редактирования, "
                    + "без id — для создания новой.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = VACANCY_EXAMPLE))))
    @PostMapping("/vacancies")
    public ObjectNode publishVacancy(HttpServletRequest request, @RequestBody ObjectNode body) {
        Actor user = staff(request);
        ObjectNode vacancy = vacancies.upsert(user, body);
        staffLog.audit(user, "vacancy", vacancy.get("id").asText());
        return vacancy;
    }

    private Actor staff(HttpServletRequest request) {
        Actor user = actors.resolve(request);
        user.requireStaff();
        return user;
    }
}
