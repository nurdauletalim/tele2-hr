package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import kz.space.model.dto.Finding;
import kz.space.model.dto.ResumeFile;
import kz.space.repository.JobApplicationRepository;
import kz.space.service.ApplicationService;
import kz.space.service.VacancyService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import static kz.space.Json.str;
import static kz.space.Validation.email;
import static kz.space.Validation.require;

@Service
public class ApplicationServiceImpl implements ApplicationService {
    private final JdbcTemplate db;
    private final ObjectMapper json;
    private final JobApplicationRepository applications;
    private final VacancyService vacancies;
    @Value("${tele2-hr.site-url}")
    private String site;

    public ApplicationServiceImpl(JdbcTemplate db, ObjectMapper json, JobApplicationRepository applications, VacancyService vacancies) {
        this.db = db;
        this.json = json;
        this.applications = applications;
        this.vacancies = vacancies;
    }

    /**
     * Postgres-specific "insert ... on conflict do nothing" has no clean JPA equivalent that preserves the 409-duplicate contract, so this one write stays on JdbcTemplate.
     */
    @Override
    @Transactional
    public Object apply(MultipartHttpServletRequest req) throws IOException {
        require(site.equals(req.getHeader("Origin")), 403, "origin");
        String address = email(ResumeValidator.field(req, "email"), "on".equals(ResumeValidator.field(req, "consent")));
        String name = ResumeValidator.field(req, "fullName"), phone = ResumeValidator.field(req, "phone");
        String motive = ResumeValidator.field(req, "motivation").replace("\r\n", "\n");
        require(!name.isBlank() && name.codePointCount(0, name.length()) <= 120 && name.chars().noneMatch(Character::isISOControl), 422, "name");
        require(motive.codePointCount(0, motive.length()) <= 2000 && !motive.contains("\0"), 422, "motivation");
        require(ResumeValidator.phone(phone), 422, "phone");
        require(req.getFileMap().size() == 1 && req.getFiles("resume").size() == 1, 422, "resume");
        var file = req.getFile("resume");
        String filename = String.valueOf(file.getOriginalFilename()).toLowerCase(Locale.ROOT);
        String ext = filename.substring(Math.max(0, filename.lastIndexOf('.')));
        byte[] bytes = file.getBytes();
        require(ResumeValidator.valid(ext, bytes), 422, "resume");
        String job = ResumeValidator.field(req, "job");
        var vacancy = vacancies.find(job).orElse(null);
        require(vacancy != null, 409, "closed");
        int n = db.update("""
                insert into applications(job,title,email,full_name,phone,resume_ext,resume,motivation)
                values (?,?,?,?,?,?,?,?) on conflict do nothing
                """, job, str(vacancy, "title"), address, name, phone, ext, bytes, motive);
        require(n > 0, 409, "duplicate");
        return Map.of("ok", true);
    }

    @Override
    public Object list() {
        return applications.findAllByOrderByConsentAtDescIdDesc().stream()
                .map(a -> json.createObjectNode().put("id", a.getId()).put("job", a.getJob())
                        .put("title", a.getTitle()).put("email", a.getEmail()).put("cv", ReviewEngine.samples.getOrDefault(a.getSample(), ""))
                        .put("stage", a.getStage()).put("at", a.getConsentAt().toString()).put("fullName", a.getFullName())
                        .put("phone", a.getPhone()).put("ext", a.getResumeExt()).put("motivation", a.getMotivation()))
                .toList();
    }

    @Override
    public ResumeFile resume(long id) {
        var application = applications.findById(id).filter(a -> a.getResume() != null).orElse(null);
        require(application != null, 404, "resume");
        require(Set.of(".pdf", ".docx").contains(application.getResumeExt()), 404, "resume");
        return new ResumeFile(application.getResumeExt(), application.getResume());
    }

    @Override
    @Transactional
    public void stage(long id, String stage) {
        require(Set.of("new", "short", "interview", "hold").contains(stage), 400, "stage");
        var application = applications.findById(id).orElse(null);
        require(application != null, 404, "application");
        application.setStage(stage);
        applications.save(application);
    }

    @Override
    public List<Finding> review(long id) {
        var application = applications.findById(id).orElse(null);
        require(application != null, 404, "application");
        String cv = ReviewEngine.samples.get(application.getSample());
        require(cv != null, 422, "no_sample");
        var job = vacancies.find(application.getJob()).orElse(null);
        require(job != null, 409, "closed");
        return ReviewEngine.review(str(job, "skills"), cv);
    }
}
