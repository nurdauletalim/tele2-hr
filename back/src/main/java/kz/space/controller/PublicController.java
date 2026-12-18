package kz.space.controller;

import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import kz.space.model.dto.Catalog;
import kz.space.service.AlertService;
import kz.space.service.ApplicationService;
import kz.space.service.MetricsService;
import kz.space.service.VacancyService;
import kz.space.service.impl.ReviewEngine;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static kz.space.Json.str;
import static kz.space.Validation.email;
import static kz.space.Validation.require;

@Tag(name = "Public", description = "Анонимные эндпоинты сайта: каталог вакансий, отклики, подписки на алерты")
@RestController
public class PublicController {
    private static final Set<String> TRACKED_EVENTS = Set.of("visit", "job_view", "apply_click", "subscribe",
            "article_view", "match", "share", "lang_change", "apply_success");
    private static final int MAX_MATCH_SKILLS = 40;
    private static final Map<String, Boolean> OK = Map.of("ok", true);

    private final VacancyService vacancies;
    private final ApplicationService applications;
    private final AlertService alerts;
    private final MetricsService metrics;

    public PublicController(VacancyService vacancies, ApplicationService applications, AlertService alerts,
                            MetricsService metrics) {
        this.vacancies = vacancies;
        this.applications = applications;
        this.alerts = alerts;
        this.metrics = metrics;
    }

    @Operation(summary = "Получить каталог вакансий",
            description = "Возвращает список открытых вакансий вместе со временем последней успешной синхронизации "
                    + "и текстом ошибки, если она была.")
    @GetMapping("/open/catalog")
    public Catalog catalog() {
        return vacancies.catalog();
    }

    @Operation(summary = "Записать событие аналитики",
            description = "Счётчик для фронтенда (visit, job_view, apply_click, subscribe, article_view, match, share, "
                    + "lang_change, apply_success).",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"event\":\"job_view\"}"))))
    @PostMapping("/open/event")
    public Map<String, Boolean> event(@RequestBody JsonNode body) {
        String event = str(body, "event");
        require(TRACKED_EVENTS.contains(event), 400, "event");
        metrics.record(event);
        return OK;
    }

    @Operation(summary = "Подобрать вакансии под набор навыков",
            description = "Ранжирует открытые вакансии по числу упомянутых навыков (регистр не важен), "
                    + "до 40 навыков за запрос.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"skills\":[\"sql\",\"python\"]}"))))
    @PostMapping("/open/match")
    public List<String> match(@RequestBody JsonNode body) {
        JsonNode skills = body.path("skills");
        require(skills.isArray() && skills.size() <= MAX_MATCH_SKILLS, 400, "skills");
        return ReviewEngine.suggest(vacancies.catalog().jobs(), skills);
    }

    @Operation(summary = "Подписаться на алерты по вакансиям",
            description = "Регистрирует email с заданными фильтрами; письмо-подтверждение ставится в очередь "
                    + "на отправку. Требует consent=true.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"email\":\"candidate@example.org\",\"consent\":true,"
                            + "\"filters\":{\"city\":\"Алматы\",\"q\":\"python\"}}"))))
    @PostMapping("/open/subscribe")
    public Map<String, Boolean> subscribe(@RequestBody JsonNode body) {
        JsonNode consent = body.path("consent");
        String address = email(str(body, "email"), consent.isBoolean() && consent.booleanValue());
        alerts.subscribe(address, body.path("filters"));
        return OK;
    }

    @Operation(summary = "Подтвердить или отменить подписку",
            description = "POST /open/confirm активирует подписку, POST /open/unsubscribe удаляет её. "
                    + "Токен берётся из ссылки в письме.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    examples = @ExampleObject(value = "{\"token\":\"42-3f9c6a1e...\"}"))))
    @PostMapping({"/open/confirm", "/open/unsubscribe"})
    public Map<String, Boolean> token(HttpServletRequest request, @RequestBody JsonNode body) {
        boolean confirm = request.getRequestURI().equals("/open/confirm");
        require(alerts.verify(str(body, "token"), confirm), 400, "token");
        return OK;
    }

    @Operation(summary = "Подать заявку на вакансию",
            description = "Multipart-форма: email, consent, fullName, phone, motivation, job (id вакансии) "
                    + "и файл resume (pdf или docx, до 5МБ).")
    @PostMapping(value = "/open/apply", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Boolean> apply(MultipartHttpServletRequest request) throws IOException {
        return applications.apply(request);
    }
}
