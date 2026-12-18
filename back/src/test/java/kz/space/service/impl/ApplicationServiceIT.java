package kz.space.service.impl;

import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.IntegrationBase;
import kz.space.service.ApplicationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.mock.web.MockMultipartHttpServletRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@Transactional
class ApplicationServiceIT extends IntegrationBase {
    @Autowired
    ApplicationService applications;

    @Test
    void applyingTwiceForTheSameJobAndEmailIsRejectedAsDuplicate() throws Exception {
        applications.apply(request("candidate-1@example.org"));
        assertThrows(ResponseStatusException.class, () -> applications.apply(request("candidate-1@example.org")));
    }

    @Test
    void applyingToAnUnknownJobIsRejected() {
        var request = request("candidate-2@example.org", "no-such-job");
        assertThrows(ResponseStatusException.class, () -> applications.apply(request));
    }

    @Test
    void applyThenListThenStageTransition() throws Exception {
        applications.apply(request("candidate-3@example.org"));
        long id = find("email", "candidate-3@example.org").get("id").asLong();

        applications.stage(id, "short");

        assertEquals("short", find("id", Long.toString(id)).get("stage").asText());
    }

    private ObjectNode find(String field, String value) {
        return applications.list().stream()
                .filter(application -> application.get(field).asText().equals(value))
                .findFirst()
                .orElseThrow();
    }

    private static MockMultipartHttpServletRequest request(String email) {
        return request(email, "56112");
    }

    private static MockMultipartHttpServletRequest request(String email, String job) {
        var request = new MockMultipartHttpServletRequest();
        request.addHeader("Origin", "http://localhost:8080");
        request.addFile(new MockMultipartFile("resume", "cv.pdf", "application/pdf", "%PDF-1.4\n%%EOF".getBytes()));
        request.addParameter("email", email);
        request.addParameter("consent", "on");
        request.addParameter("fullName", "Тестовый Кандидат");
        request.addParameter("phone", "+7 700 000 00 00");
        request.addParameter("motivation", "Хочу работать в Tele2.");
        request.addParameter("job", job);
        return request;
    }
}
