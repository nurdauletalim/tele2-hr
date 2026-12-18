package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import kz.space.model.dto.Finding;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import static kz.space.Json.str;

public final class ReviewEngine {
    public static final Map<String, String> SAMPLES = Map.of(
            "analytics", "Пишу запросы на SQL для анализа оттока. Проводил A/B-тесты тарифов. "
                    + "Собираю воронки в Power BI. Планирую изучить Python.",
            "service", "Вёл обращения в CRM. Контроль качества консультаций в контакт-центре. "
                    + "Использую Excel для отчётов. Изучаю SQL.",
            "data", "Разрабатывал пайплайны на Python. Использую PostgreSQL для витрин. "
                    + "Внедрил Airflow в проекте. Нет опыта со Spark.",
            "network", "Отвечал за мониторинг LTE и 5G. Настраивал Zabbix в Linux. "
                    + "Базовые станции проверял на выездах.");

    private static final Map<String, List<String>> ALIASES = Map.of(
            "sql", List.of("sql", "postgresql", "mysql"),
            "a b тесты", List.of("a b тесты", "a b тестирование", "сплит тесты"),
            "go", List.of("golang", "go"),
            "power bi", List.of("power bi", "powerbi"),
            "python", List.of("python", "питон"));

    // A tiny naive Bayes over hand-picked wording; it is only meant for the synthetic sample CVs.
    private static final List<String> NEGATIVE = List.of(("нет опыта изучаю изучить хочу планирую не пробовал "
            + "не использовал учусь пока осваиваю в планах не работал без опыта никогда").split(" "));
    private static final List<String> POSITIVE = List.of(("внедрил разрабатывал применял применяю писал пишу "
            + "анализировал собираю проводил делал использую создавал отвечал настраивал проверял вёл реализовал")
            .split(" "));
    private static final Set<String> VOCABULARY = vocabulary();
    private static final Set<String> STOP_WORDS =
            Set.of("нет", "не", "без", "изучаю", "хочу", "планирую", "учусь", "никогда");
    private static final double SUPPORT_THRESHOLD = 0.1;
    private static final int MAX_SUGGESTIONS = 5;

    private ReviewEngine() {
    }

    public static List<Finding> review(String skills, String cv) {
        List<Finding> findings = new ArrayList<>();
        for (String raw : skills.split(",")) {
            String skill = raw.strip();
            if (!skill.isEmpty()) {
                findings.add(assess(skill, cv));
            }
        }
        return findings;
    }

    public static List<String> suggest(JsonNode jobs, JsonNode skills) {
        Map<String, Integer> scores = new LinkedHashMap<>();
        for (JsonNode job : jobs) {
            String text = str(job, "skills");
            if (text.isBlank()) {
                text = str(job, "body") + " " + str(job, "title");
            }
            int score = 0;
            for (JsonNode skill : skills) {
                if (mentions(text, skill.asText())) {
                    score++;
                }
            }
            if (score > 0) {
                scores.put(str(job, "id"), score);
            }
        }
        return scores.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(MAX_SUGGESTIONS)
                .map(Map.Entry::getKey)
                .toList();
    }

    private static Finding assess(String skill, String cv) {
        Finding finding = new Finding(skill, "missing", "", "В каких задачах вам приходилось применять " + skill + "?");
        for (String clause : cv.split("\\.")) {
            if (!mentions(clause, skill)) {
                continue;
            }
            if (supported(clause)) {
                return new Finding(skill, "example", clause.strip(),
                        "Какой результат вы получили с помощью " + skill + " и как его измеряли?");
            }
            finding = new Finding(skill, "clarify", clause.strip(),
                    "Какой практический опыт с " + skill + " у вас есть сейчас?");
        }
        return finding;
    }

    static String normalize(String text) {
        return text.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}+#]+", " ").trim();
    }

    static boolean mentions(String text, String skill) {
        String key = normalize(skill);
        String line = " " + normalize(text) + " ";
        return !key.isEmpty() && ALIASES.getOrDefault(key, List.of(key)).stream()
                .anyMatch(alias -> line.contains(" " + alias + " "));
    }

    static boolean supported(String clause) {
        double odds = 0;
        for (String word : normalize(clause).split(" ")) {
            if (STOP_WORDS.contains(word)) {
                return false;
            }
            if (VOCABULARY.contains(word)) {
                odds += Math.log((Collections.frequency(POSITIVE, word) + 1.0) / (POSITIVE.size() + VOCABULARY.size()));
                odds -= Math.log((Collections.frequency(NEGATIVE, word) + 1.0) / (NEGATIVE.size() + VOCABULARY.size()));
            }
        }
        return odds > SUPPORT_THRESHOLD;
    }

    private static Set<String> vocabulary() {
        Set<String> words = new HashSet<>(NEGATIVE);
        words.addAll(POSITIVE);
        return words;
    }
}
