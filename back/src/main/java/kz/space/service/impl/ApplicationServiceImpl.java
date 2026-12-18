package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.servlet.http.HttpServletRequest;
import kz.space.entity.JobApplication;
import kz.space.model.dto.Finding;
import kz.space.model.dto.ResumeFile;
import kz.space.repository.JobApplicationRepository;
import kz.space.service.ApplicationService;
import kz.space.service.VacancyService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import static kz.space.Json.str;
import static kz.space.Validation.email;
import static kz.space.Validation.error;
import static kz.space.Validation.require;

@Service
public class ApplicationServiceImpl implements ApplicationService {
    private static final Set<String> STAGES = Set.of("new", "short", "interview", "hold");
    private static final Set<String> RESUME_EXTENSIONS = Set.of(".pdf", ".docx");
    private static final int MAX_NAME_LENGTH = 120;
    private static final int MAX_MOTIVATION_LENGTH = 2000;

    private final JdbcTemplate db;
    private final ObjectMapper json;
    private final JobApplicationRepository applications;
    private final VacancyService vacancies;
    private final String site;

    public ApplicationServiceImpl(JdbcTemplate db, ObjectMapper json, JobApplicationRepository applications,
                                  VacancyService vacancies, @Value("${tele2-hr.site-url}") String site) {
        this.db = db;
        this.json = json;
        this.applications = applications;
        this.vacancies = vacancies;
        this.site = site;
    }

    @Override
    @Transactional
    public Map<String, Boolean> apply(MultipartHttpServletRequest request) throws IOException {
        require(site.equals(request.getHeader("Origin")), 403, "origin");
        String address = email(field(request, "email"), "on".equals(field(request, "consent")));
        String name = field(request, "fullName");
        String phone = field(request, "phone");
        String motivation = field(request, "motivation").replace("\r\n", "\n");
        require(!name.isBlank()
                && name.codePointCount(0, name.length()) <= MAX_NAME_LENGTH
                && name.chars().noneMatch(Character::isISOControl), 422, "name");
        require(motivation.codePointCount(0, motivation.length()) <= MAX_MOTIVATION_LENGTH
                && !motivation.contains("\0"), 422, "motivation");
        require(ResumeValidator.isValidPhone(phone), 422, "phone");

        require(request.getFileMap().size() == 1 && request.getFiles("resume").size() == 1, 422, "resume");
        MultipartFile file = request.getFile("resume");
        String ext = extension(file.getOriginalFilename());
        byte[] resume = file.getBytes();
        require(ResumeValidator.isValidResume(ext, resume), 422, "resume");

        String job = field(request, "job");
        JsonNode vacancy = vacancies.find(job).orElseThrow(() -> error(409, "closed"));
        // "on conflict do nothing" makes the duplicate check atomic, which JPA cannot express.
        int inserted = db.update("""
                insert into applications(job,title,email,full_name,phone,resume_ext,resume,motivation)
                values (?,?,?,?,?,?,?,?) on conflict do nothing
                """, job, str(vacancy, "title"), address, name, phone, ext, resume, motivation);
        require(inserted > 0, 409, "duplicate");
        return Map.of("ok", true);
    }

    @Override
    public List<ObjectNode> list() {
        return applications.findAllByOrderByConsentAtDescIdDesc().stream()
                .map(this::toJson)
                .toList();
    }

    @Override
    public ResumeFile resume(long id) {
        JobApplication application = applications.findById(id)
                .filter(a -> a.getResume() != null && RESUME_EXTENSIONS.contains(a.getResumeExt()))
                .orElseThrow(() -> error(404, "resume"));
        return new ResumeFile(application.getResumeExt(), application.getResume());
    }

    @Override
    @Transactional
    public void stage(long id, String stage) {
        require(STAGES.contains(stage), 400, "stage");
        JobApplication application = findApplication(id);
        application.setStage(stage);
        applications.save(application);
    }

    @Override
    public List<Finding> review(long id) {
        JobApplication application = findApplication(id);
        String cv = ReviewEngine.SAMPLES.get(application.getSample());
        require(cv != null, 422, "no_sample");
        JsonNode job = vacancies.find(application.getJob()).orElseThrow(() -> error(409, "closed"));
        return ReviewEngine.review(str(job, "skills"), cv);
    }

    private JobApplication findApplication(long id) {
        return applications.findById(id).orElseThrow(() -> error(404, "application"));
    }

    private ObjectNode toJson(JobApplication application) {
        return json.createObjectNode()
                .put("id", application.getId())
                .put("job", application.getJob())
                .put("title", application.getTitle())
                .put("email", application.getEmail())
                .put("cv", ReviewEngine.SAMPLES.getOrDefault(application.getSample(), ""))
                .put("stage", application.getStage())
                .put("at", application.getConsentAt().toString())
                .put("fullName", application.getFullName())
                .put("phone", application.getPhone())
                .put("ext", application.getResumeExt())
                .put("motivation", application.getMotivation());
    }

    private static String extension(String filename) {
        String name = String.valueOf(filename).toLowerCase(Locale.ROOT);
        return name.substring(Math.max(0, name.lastIndexOf('.')));
    }

    private static String field(HttpServletRequest request, String name) {
        String[] values = request.getParameterValues(name);
        if (values == null) {
            return "";
        }
        require(values.length == 1, 422, "input");
        return values[0].strip();
    }
}
