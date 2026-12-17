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

/** A row of the catalog: either synced from Sobes (source=remote) or created by staff (source=manual). */
@Data
@NoArgsConstructor
@Entity
@Table(name="vacancy")
public class Vacancy {
    @Id
    private String id;
    private String title;
    private String city;
    private int dir=-1;
    private String exp;
    private String type;
    private String format;
    private String conditions;
    private String skills;
    @Column(columnDefinition="text")
    private String body;
    private String salary;
    private String url;
    private Instant publishedAt;
    private String source="remote";
    private boolean closed;
    private Long staffId;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition="jsonb")
    private Map<String,String> meta=new LinkedHashMap<>();
    private Instant createdAt=Instant.now();

    public static Vacancy fromRemote(JsonNode v) {
        var e=new Vacancy();
        e.id=str(v,"id");
        e.source="remote";
        e.applyRemoteFields(v);
        return e;
    }

    public void applyRemoteFields(JsonNode v) {
        title=str(v,"title"); city=str(v,"city"); dir=v.path("dir").asInt(-1);
        exp=str(v,"exp"); type=str(v,"type"); format=str(v,"format");
        conditions=str(v,"conditions"); skills=str(v,"skills"); body=str(v,"body");
        salary=str(v,"salary"); url=str(v,"url");
        String date=str(v,"date");
        publishedAt=date.isEmpty() ? null : Instant.parse(date);
    }

    /**
     * The public /open/catalog shape. Required fields match exactly what the frontend's catalog
     * schema expects; "manual"/"meta" ride along for manual vacancies same as before (only
     * "closed" and "staff" are kept staff-only, stripped here).
     */
    public ObjectNode toJson(ObjectMapper json) {
        var node=json.createObjectNode().put("id",id).put("title",title).put("city",city).put("dir",dir)
            .put("exp",exp).put("type",type).put("format",format).put("conditions",conditions)
            .put("skills",skills).put("body",body).put("date",publishedAt==null?"":publishedAt.toString())
            .put("salary",salary).put("url",url);
        if (source.equals("manual")) node.put("manual",true);
        if (!meta.isEmpty()) {
            var metaNode=node.putObject("meta");
            meta.forEach(metaNode::put);
        }
        return node;
    }

    /** The staff-only shape used by the vacancy management list, with internal fields included. */
    public ObjectNode toAdminJson(ObjectMapper json) {
        var node=toJson(json);
        node.put("closed",closed);
        if (staffId!=null) node.put("staff",staffId);
        return node;
    }
}
