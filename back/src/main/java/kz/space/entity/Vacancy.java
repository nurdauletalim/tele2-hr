package kz.space.entity;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import static kz.space.Json.str;

@Data
@NoArgsConstructor
@Entity
@Table(name = "vacancy")
public class Vacancy {
    public static final String REMOTE = "remote";
    public static final String MANUAL = "manual";

    @Id
    private String id;
    private String title;
    private String city;
    private int dir = -1;
    private String exp;
    private String type;
    private String format;
    private String conditions;
    private String skills;
    @Column(columnDefinition = "text")
    private String body;
    private String salary;
    private String url;
    private Instant publishedAt;
    private String source = REMOTE;
    private boolean closed;
    private Long staffId;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, String> meta = new LinkedHashMap<>();
    private Instant createdAt = Instant.now();

    public static Vacancy fromRemote(JsonNode job) {
        var vacancy = new Vacancy();
        vacancy.id = str(job, "id");
        vacancy.title = str(job, "title");
        vacancy.city = str(job, "city");
        vacancy.dir = job.path("dir").asInt(-1);
        vacancy.exp = str(job, "exp");
        vacancy.type = str(job, "type");
        vacancy.format = str(job, "format");
        vacancy.conditions = str(job, "conditions");
        vacancy.skills = str(job, "skills");
        vacancy.body = str(job, "body");
        vacancy.salary = str(job, "salary");
        vacancy.url = str(job, "url");
        String date = str(job, "date");
        vacancy.publishedAt = date.isEmpty() ? null : Instant.parse(date);
        return vacancy;
    }

    public boolean isManual() {
        return MANUAL.equals(source);
    }

    /**
     * Public catalog shape. The fields must match the frontend catalog schema; {@code closed} and {@code staff}
     * are internal and only exposed through {@link #toAdminJson}.
     */
    public ObjectNode toJson(ObjectMapper json) {
        ObjectNode node = json.createObjectNode()
                .put("id", id)
                .put("title", title)
                .put("city", city)
                .put("dir", dir)
                .put("exp", exp)
                .put("type", type)
                .put("format", format)
                .put("conditions", conditions)
                .put("skills", skills)
                .put("body", body)
                .put("date", publishedAt == null ? "" : publishedAt.toString())
                .put("salary", salary)
                .put("url", url);
        if (isManual()) {
            node.put("manual", true);
        }
        if (!meta.isEmpty()) {
            ObjectNode metaNode = node.putObject("meta");
            meta.forEach(metaNode::put);
        }
        return node;
    }

    public ObjectNode toAdminJson(ObjectMapper json) {
        ObjectNode node = toJson(json);
        node.put("closed", closed);
        if (staffId != null) {
            node.put("staff", staffId);
        }
        return node;
    }
}
