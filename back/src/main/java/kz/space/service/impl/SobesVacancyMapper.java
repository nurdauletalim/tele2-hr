package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.jsoup.Jsoup;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Instant;
import java.util.Properties;
import java.util.Set;

import static kz.space.Json.str;
import static kz.space.service.impl.SobesClient.check;

@Component
public class SobesVacancyMapper {
    private final ObjectMapper json;
    private final Properties directions = new Properties();

    public SobesVacancyMapper(ObjectMapper json) throws IOException {
        this.json = json;
        try (var stream = getClass().getResourceAsStream("/directions.properties")) {
            directions.load(stream);
        }
    }

    static String salary(JsonNode v) {
        String min = str(v,"salaryMin"), max = str(v,"salaryMax");
        if (!min.matches("[1-9]\\d*(\\.\\d+)?")) min="";
        if (!max.matches("[1-9]\\d*(\\.\\d+)?")) max="";
        if (min.isEmpty() && max.isEmpty()) return "";
        String amount = min.isEmpty() ? "до "+max : max.isEmpty() ? "от "+min : min.equals(max) ? min : min+" – "+max;
        String net = switch(str(v,"salaryType")) {case "NET" -> " на руки"; case "GROSS" -> " до вычета налогов"; default -> "";};
        return (amount+" "+str(v,"currencyCode")+net).strip();
    }

    public ObjectNode map(JsonNode v, Set<String> dictionary) {
        String id=str(v,"vacancyIdNumber"), title=str(v,"name");
        check(id.matches("[1-9]\\d*") && !title.isBlank());
        int dir=-1;
        for (var category : v.path("categoriesIds")) {
            String key=category.asText();
            if (dictionary.contains(key) && directions.containsKey(key)) {
                dir=Integer.parseInt(directions.getProperty(key)); break;
            }
        }
        String date=str(v,"publishedAt");
        if (date.isEmpty()) date=str(v,"updatedAt");
        if (!date.isEmpty()) date=Instant.parse(date).toString();
        String body=str(v,"description");
        if (body.isBlank()) {
            body=str(v,"descriptionMarked");
            if (body.startsWith("[") || body.startsWith("{")) {
                try {
                    JsonNode ops=json.readTree(body);
                    if (ops.isObject()) ops=ops.path("ops");
                    StringBuilder plain=new StringBuilder();
                    for (var op:ops) if (op.path("insert").isTextual()) plain.append(op.get("insert").asText());
                    body=plain.toString().strip();
                } catch (IOException ex) { body=""; }
            }
        }
        if (body.matches("(?is).*<(p|div|br|li|span|strong|ul)\\b.*")) {
            var doc=Jsoup.parseBodyFragment(body);
            doc.select("br,p,li,div").before("\\n");
            body=doc.body().text().replace("\\n","\n").strip();
        }
        String exp=switch(str(v,"experience")) {
            case "NOT" -> "Без опыта"; case "LESS_1" -> "До 1 года";
            case "FROM_1_TO_3" -> "От 1 года до 3 лет"; case "FROM_3_TO_6" -> "От 3 до 6 лет";
            case "MORE_6" -> "Более 6 лет"; default -> "";
        };
        String type=switch(str(v,"employment")) {
            case "FULL" -> "full"; case "PART" -> "part"; case "PROJECT" -> "project";
            case "PROBATION" -> "probation"; default -> "";
        };
        String schedule=str(v,"schedule");
        String hours=switch(schedule) {
            case "FULLDAY" -> "Полный день"; case "SHIFT" -> "Сменный график";
            case "FLEXIBLE" -> "Гибкий график"; case "ROTATIONAL" -> "Вахтовый метод"; default -> "";
        };
        String format=schedule.equals("REMOTE") || str(v,"employment").equals("REMOTE") ? "remote" : "";
        String conditions=(hours+" "+str(v,"workMode")).strip();
        String url=str(v,"url");
        if (!url.equals("https://tele2.sobes.kz/vacancy/"+id)) url="";
        return json.createObjectNode().put("id",id).put("title",title).put("city",str(v,"city")).put("dir",dir)
                .put("exp",exp).put("type",type).put("format",format).put("conditions",conditions)
                .put("skills","").put("body",body).put("date",date).put("salary",salary(v)).put("url",url);
    }
}
