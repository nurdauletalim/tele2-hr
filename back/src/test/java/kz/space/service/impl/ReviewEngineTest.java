package kz.space.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import kz.space.model.dto.Finding;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ReviewEngineTest {
    private final ObjectMapper json = new ObjectMapper();

    @Test
    void classifiesExampleClarifyAndMissingSkills() {
        var findings = ReviewEngine.review("SQL, Python, Excel", ReviewEngine.SAMPLES.get("analytics"));
        assertEquals(List.of("example", "clarify", "missing"), findings.stream().map(Finding::state).toList());
    }

    @Test
    void suggestRanksJobsByMentionedSkillCount() {
        var jobs = json.createArrayNode();
        jobs.addObject().put("id", "1").put("skills", "SQL, Python");
        jobs.addObject().put("id", "2").put("skills", "Python");
        jobs.addObject().put("id", "3").put("skills", "Excel");
        var skills = json.createArrayNode().add("sql").add("python");
        assertEquals(List.of("1", "2"), ReviewEngine.suggest(jobs, skills));
    }
}
