package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.Properties;
import java.util.Set;
import java.util.regex.Pattern;

import static kz.space.Json.str;
import static kz.space.service.impl.SobesClient.check;

@Component
public class SobesVacancyMapper {
    private static final Pattern AMOUNT = Pattern.compile("[1-9]\\d*(\\.\\d+)?");
    private static final Pattern HTML_MARKUP = Pattern.compile("(?is).*<(p|div|br|li|span|strong|ul)\\b.*");
    private static final String VACANCY_URL_PREFIX = "https://tele2.sobes.kz/vacancy/";
    private static final String NEWLINE_MARKER = "\\n";

    private final ObjectMapper json;
    private final Properties directions = new Properties();

    public SobesVacancyMapper(ObjectMapper json) throws IOException {
        this.json = json;
        try (InputStream stream = getClass().getResourceAsStream("/directions.properties")) {
            directions.load(stream);
        }
    }

    public ObjectNode map(JsonNode vacancy, Set<String> categories) {
        String id = str(vacancy, "vacancyIdNumber");
        String title = str(vacancy, "name");
        check(id.matches("[1-9]\\d*") && !title.isBlank());
        String schedule = str(vacancy, "schedule");
        String employment = str(vacancy, "employment");
        String format = schedule.equals("REMOTE") || employment.equals("REMOTE") ? "remote" : "";
        String conditions = (hours(schedule) + " " + str(vacancy, "workMode")).strip();
        String url = str(vacancy, "url");
        return json.createObjectNode()
                .put("id", id)
                .put("title", title)
                .put("city", str(vacancy, "city"))
                .put("dir", direction(vacancy, categories))
                .put("exp", experience(str(vacancy, "experience")))
                .put("type", employmentType(employment))
                .put("format", format)
                .put("conditions", conditions)
                .put("skills", "")
                .put("body", description(vacancy))
                .put("date", publishedAt(vacancy))
                .put("salary", salary(vacancy))
                .put("url", url.equals(VACANCY_URL_PREFIX + id) ? url : "");
    }

    static String salary(JsonNode vacancy) {
        String min = amount(str(vacancy, "salaryMin"));
        String max = amount(str(vacancy, "salaryMax"));
        if (min.isEmpty() && max.isEmpty()) {
            return "";
        }
        String range;
        if (min.isEmpty()) {
            range = "до " + max;
        } else if (max.isEmpty()) {
            range = "от " + min;
        } else {
            range = min.equals(max) ? min : min + " – " + max;
        }
        String taxation = switch (str(vacancy, "salaryType")) {
            case "NET" -> " на руки";
            case "GROSS" -> " до вычета налогов";
            default -> "";
        };
        return (range + " " + str(vacancy, "currencyCode") + taxation).strip();
    }

    private static String amount(String value) {
        return AMOUNT.matcher(value).matches() ? value : "";
    }

    private int direction(JsonNode vacancy, Set<String> categories) {
        for (JsonNode category : vacancy.path("categoriesIds")) {
            String key = category.asText();
            if (categories.contains(key) && directions.containsKey(key)) {
                return Integer.parseInt(directions.getProperty(key));
            }
        }
        return -1;
    }

    private static String publishedAt(JsonNode vacancy) {
        String date = str(vacancy, "publishedAt");
        if (date.isEmpty()) {
            date = str(vacancy, "updatedAt");
        }
        return date.isEmpty() ? "" : Instant.parse(date).toString();
    }

    private String description(JsonNode vacancy) {
        String body = str(vacancy, "description");
        if (body.isBlank()) {
            body = str(vacancy, "descriptionMarked");
            if (body.startsWith("[") || body.startsWith("{")) {
                body = quillToText(body);
            }
        }
        return HTML_MARKUP.matcher(body).matches() ? htmlToText(body) : body;
    }

    private String quillToText(String delta) {
        try {
            JsonNode ops = json.readTree(delta);
            if (ops.isObject()) {
                ops = ops.path("ops");
            }
            StringBuilder text = new StringBuilder();
            for (JsonNode op : ops) {
                if (op.path("insert").isTextual()) {
                    text.append(op.get("insert").asText());
                }
            }
            return text.toString().strip();
        } catch (IOException e) {
            return "";
        }
    }

    private static String htmlToText(String html) {
        // Jsoup's text() collapses whitespace, so block boundaries are marked first and turned into newlines after.
        Document document = Jsoup.parseBodyFragment(html);
        document.select("br,p,li,div").before(NEWLINE_MARKER);
        return document.body().text().replace(NEWLINE_MARKER, "\n").strip();
    }

    private static String experience(String code) {
        return switch (code) {
            case "NOT" -> "Без опыта";
            case "LESS_1" -> "До 1 года";
            case "FROM_1_TO_3" -> "От 1 года до 3 лет";
            case "FROM_3_TO_6" -> "От 3 до 6 лет";
            case "MORE_6" -> "Более 6 лет";
            default -> "";
        };
    }

    private static String employmentType(String code) {
        return switch (code) {
            case "FULL" -> "full";
            case "PART" -> "part";
            case "PROJECT" -> "project";
            case "PROBATION" -> "probation";
            default -> "";
        };
    }

    private static String hours(String schedule) {
        return switch (schedule) {
            case "FULLDAY" -> "Полный день";
            case "SHIFT" -> "Сменный график";
            case "FLEXIBLE" -> "Гибкий график";
            case "ROTATIONAL" -> "Вахтовый метод";
            default -> "";
        };
    }
}
