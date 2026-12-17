package kz.space.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import kz.space.security.Actor;
import kz.space.security.ActorResolver;
import kz.space.service.ApplicationService;
import kz.space.service.StaffLogService;
import kz.space.service.VacancyService;
import kz.space.service.VacancySyncService;
import kz.space.service.impl.SobesClient;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

import static kz.space.Json.str;
import static kz.space.Validation.require;

/** The authenticated /private/* surface used by the recruiting cabinet. */
@Tag(name="Staff", description="Эндпоинты кабинета рекрутера (/private/*), требуют сессионную cookie сотрудника")
@RestController
@RequestMapping("/private")
public class StaffController {
    private final ActorResolver actor;
    private final ApplicationService applications;
    private final VacancyService vacancies;
    private final VacancySyncService sync;
    private final StaffLogService staffLog;
    private final SobesClient sobes;

    public StaffController(ActorResolver actor, ApplicationService applications, VacancyService vacancies,
                            VacancySyncService sync, StaffLogService staffLog, SobesClient sobes) {
        this.actor=actor; this.applications=applications; this.vacancies=vacancies;
        this.sync=sync; this.staffLog=staffLog; this.sobes=sobes;
    }

    @Operation(summary="Получить текущего сотрудника",
        description="Резолвит личность и роли вызывающего по сессионной cookie через CMS.")
    @GetMapping("/me")
    public Actor me(HttpServletRequest req) { return actor.resolve(req); }

    @Operation(summary="Получить статистику по работе staff",
        description="Агрегированные счётчики из журнала действий сотрудников. Доступно только admin.")
    @GetMapping("/stats")
    public JsonNode stats(HttpServletRequest req) {
        Actor user=actor.resolve(req); user.requireStaff();
        require(user.admin(),403,"role");
        return staffLog.stats();
    }

    @Operation(summary="Список заявок кандидатов",
        description="Возвращает все поданные заявки с данными кандидата и текущим этапом воронки.")
    @GetMapping("/applications")
    public Object applications(HttpServletRequest req) {
        actor.resolve(req).requireStaff();
        return applications.list();
    }

    @Operation(summary="Скачать резюме кандидата",
        description="Отдаёт сохранённый файл резюме (pdf/docx) по id заявки.")
    @GetMapping("/resume")
    public ResponseEntity<byte[]> resume(HttpServletRequest req,
            @Parameter(description="Id заявки", example="42") @RequestParam("id") long id) {
        Actor user=actor.resolve(req); user.requireStaff();
        var file=applications.resume(id);
        staffLog.audit(user,"download",id);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM).header("X-Content-Type-Options","nosniff")
              .header("Content-Disposition","attachment; filename=resume-"+id+file.ext()).body(file.bytes());
    }

    @Operation(summary="Перевести заявку на другой этап",
        description="Допустимые значения stage: new, short, interview, hold.",
        requestBody=@RequestBody(content=@Content(mediaType=MediaType.APPLICATION_JSON_VALUE,
            examples=@ExampleObject(value="{\"id\":42,\"stage\":\"short\"}"))))
    @PostMapping("/stage")
    public boolean stage(HttpServletRequest req,@org.springframework.web.bind.annotation.RequestBody JsonNode body) {
        Actor user=actor.resolve(req); user.requireStaff();
        long id=body.path("id").asLong();
        String stage=str(body,"stage");
        applications.stage(id,stage);
        staffLog.audit(user,"stage:"+stage,id);
        return true;
    }

    @Operation(summary="Запустить автоматический разбор резюме",
        description="Сопоставляет демо-резюме кандидата с требуемыми навыками вакансии и возвращает список замечаний.",
        requestBody=@RequestBody(content=@Content(mediaType=MediaType.APPLICATION_JSON_VALUE,
            examples=@ExampleObject(value="{\"id\":42}"))))
    @PostMapping("/review")
    public Object review(HttpServletRequest req,@org.springframework.web.bind.annotation.RequestBody JsonNode body) {
        Actor user=actor.resolve(req); user.requireStaff();
        long id=body.path("id").asLong();
        var result=applications.review(id);
        staffLog.audit(user,"review",id);
        return result;
    }

    @Operation(summary="Запустить синхронизацию каталога с Sobes",
        description="mode=ok доступен любому сотруднику; остальные демо-режимы (new, closed, offline, limit, auth, empty, partial) — только admin и только в mock/test-режиме.",
        requestBody=@RequestBody(content=@Content(mediaType=MediaType.APPLICATION_JSON_VALUE,
            examples=@ExampleObject(value="{\"mode\":\"ok\"}"))))
    @PostMapping("/sync")
    public Object sync(HttpServletRequest req,@org.springframework.web.bind.annotation.RequestBody JsonNode body) {
        Actor user=actor.resolve(req); user.requireStaff();
        String mode=str(body,"mode");
        require(mode.equals("ok") || (user.admin() && !sobes.test),403,"role");
        require(Set.of("ok","new","closed","offline","limit","auth","empty","partial").contains(mode),400,"mode");
        boolean done=sync.refresh(mode);
        staffLog.audit(user,"sync",mode);
        var result=vacancies.catalog();
        require(done || !result.error().isEmpty(),409,"busy");
        return result;
    }

    @Operation(summary="Список вакансий для управления",
        description="Включает ручные вакансии и закрытые вакансии из Sobes, со служебными полями (closed, staff).")
    @GetMapping("/vacancies")
    public Object listVacancies(HttpServletRequest req) {
        actor.resolve(req).requireStaff();
        return vacancies.privateList();
    }

    @Operation(summary="Открыть или закрыть вакансию",
        description="Переключает видимость вакансии в публичном каталоге без удаления записи.",
        requestBody=@RequestBody(content=@Content(mediaType=MediaType.APPLICATION_JSON_VALUE,
            examples=@ExampleObject(value="{\"id\":\"56112\",\"closed\":true}"))))
    @PostMapping("/vacancy-status")
    public Object vacancyStatus(HttpServletRequest req,@org.springframework.web.bind.annotation.RequestBody ObjectNode body) {
        Actor user=actor.resolve(req); user.requireStaff();
        String id=str(body,"id");
        require(!id.isEmpty() && body.path("closed").isBoolean(),422,"status");
        boolean closed=body.get("closed").asBoolean();
        vacancies.setClosed(id,closed);
        staffLog.audit(user,closed?"vacancy:closed":"vacancy:active",id);
        return Boolean.TRUE;
    }

    @Operation(summary="Создать или обновить ручную вакансию",
        description="Upsert вакансии с source=manual. Передай существующий id для редактирования, без id — для создания новой.",
        requestBody=@RequestBody(content=@Content(mediaType=MediaType.APPLICATION_JSON_VALUE,
            examples=@ExampleObject(value="""
                {"title":"QA Engineer","city":"Алматы","dir":0,"type":"full","format":"office",
                 "body":"Описание вакансии","exp":"От 1 года до 3 лет","conditions":"Полный день","skills":"SQL, Python"}"""))))
    @PostMapping("/vacancies")
    public Object publishVacancy(HttpServletRequest req,@org.springframework.web.bind.annotation.RequestBody ObjectNode body) {
        Actor user=actor.resolve(req); user.requireStaff();
        var result=vacancies.upsert(user,body);
        staffLog.audit(user,"vacancy",result.get("id").asText());
        return result;
    }
}
