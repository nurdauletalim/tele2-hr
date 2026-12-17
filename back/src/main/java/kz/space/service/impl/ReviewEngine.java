package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import kz.space.model.dto.Finding;

import java.util.*;

import static kz.space.Json.str;

public final class ReviewEngine {
    private ReviewEngine() {}

    public static final Map<String,String> samples=Map.of(
        "analytics","Пишу запросы на SQL для анализа оттока. Проводил A/B-тесты тарифов. Собираю воронки в Power BI. Планирую изучить Python.",
        "service","Вёл обращения в CRM. Контроль качества консультаций в контакт-центре. Использую Excel для отчётов. Изучаю SQL.",
        "data","Разрабатывал пайплайны на Python. Использую PostgreSQL для витрин. Внедрил Airflow в проекте. Нет опыта со Spark.",
        "network","Отвечал за мониторинг LTE и 5G. Настраивал Zabbix в Linux. Базовые станции проверял на выездах.");
    static final Map<String,List<String>> aliases=Map.of(
        "sql",List.of("sql","postgresql","mysql"),"a b тесты",List.of("a b тесты","a b тестирование","сплит тесты"),
        "go",List.of("golang","go"),"power bi",List.of("power bi","powerbi"),"python",List.of("python","питон"));
    static String norm(String text) { return text.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}+#]+"," ").trim(); }
    static boolean mentions(String text,String skill) {
        String key=norm(skill),line=" "+norm(text)+" ";
        return !key.isEmpty() && aliases.getOrDefault(key,List.of(key)).stream().anyMatch(k->line.contains(" "+k+" "));
    }
    // Naive Bayes classifies wording in synthetic examples only.
    static final List<String> negative=List.of("нет опыта изучаю изучить хочу планирую не пробовал не использовал учусь пока осваиваю в планах не работал без опыта никогда".split(" "));
    static final List<String> positive=List.of("внедрил разрабатывал применял применяю писал пишу анализировал собираю проводил делал использую создавал отвечал настраивал проверял вёл реализовал".split(" "));
    static boolean supported(String clause) {
        var vocabulary=new HashSet<>(negative);
        vocabulary.addAll(positive);
        double odds=0;
        for (String word:norm(clause).split(" ")) {
            if (Set.of("нет","не","без","изучаю","хочу","планирую","учусь","никогда").contains(word)) return false;
            if (vocabulary.contains(word)) {
                odds+=Math.log((Collections.frequency(positive,word)+1.0)/(positive.size()+vocabulary.size()));
                odds-=Math.log((Collections.frequency(negative,word)+1.0)/(negative.size()+vocabulary.size()));
            }
        }
        return odds>0.1;
    }
    public static List<Finding> review(String skills,String cv) {
        List<Finding> result=new ArrayList<>();
        for (String raw:skills.split(",")) {
            String s=raw.strip();
            if (s.isEmpty()) continue;
            var f=new Finding(s,"missing","","В каких задачах вам приходилось применять "+s+"?");
            for (var clause:cv.split("\\.")) if (mentions(clause,s)) {
                if (supported(clause)) {
                    f=new Finding(s,"example",clause.strip(),"Какой результат вы получили с помощью "+s+" и как его измеряли?");
                    break;
                }
                f=new Finding(s,"clarify",clause.strip(),"Какой практический опыт с "+s+" у вас есть сейчас?");
            }
            result.add(f);
        }
        return result;
    }
    public static List<String> suggest(JsonNode jobs,JsonNode skills) {
        Map<String,Integer> scores=new LinkedHashMap<>();
        for (var job:jobs) {
            int score=0;
            for (var skill:skills) {
                String text=str(job,"skills");
                if (text.isBlank()) text=str(job,"body")+" "+str(job,"title");
                if (mentions(text,skill.asText())) score++;
            }
            if (score>0) scores.put(str(job,"id"),score);
        }
        return scores.entrySet().stream().sorted(Map.Entry.<String,Integer>comparingByValue().reversed())
                .limit(5).map(Map.Entry::getKey).toList();
    }
}
