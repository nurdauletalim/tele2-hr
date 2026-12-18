package kz.space.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import kz.space.model.dto.Catalog;
import kz.space.service.AlertService;
import kz.space.service.VacancyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import static kz.space.Validation.require;

@Tag(name = "Operations", description = "Служебные эндпоинты для проверки живости и сбора метрик")
@RestController
public class OperationsController {
    private final VacancyService vacancies;
    private final AlertService alerts;

    public OperationsController(VacancyService vacancies, AlertService alerts) {
        this.vacancies = vacancies;
        this.alerts = alerts;
    }

    @Operation(summary = "Проверка живости сервиса",
            description = "Возвращает true, если каталог хотя бы раз успешно синхронизировался. "
                    + "Используется liveness/readiness-пробой оркестратора.")
    @GetMapping("/healthz")
    public boolean health() {
        require(vacancies.catalog().last() != null, 503, "catalog");
        return true;
    }

    @Operation(summary = "Метрики Prometheus",
            description = "Отдаёт число открытых вакансий, размер очереди писем и время последней синхронизации "
                    + "в текстовом формате Prometheus.")
    @GetMapping(value = "/metrics", produces = "text/plain")
    public String metrics() {
        Catalog catalog = vacancies.catalog();
        long lastSync = catalog.last() == null ? 0 : catalog.last().getEpochSecond();
        return """
                space_open_jobs %d
                space_mail_pending %d
                space_last_sync_seconds %d
                """.formatted(catalog.jobs().size(), alerts.pendingCount(), lastSync);
    }
}
