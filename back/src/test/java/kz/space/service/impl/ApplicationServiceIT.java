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

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Transactional
class ApplicationServiceIT extends IntegrationBase {
    @Autowired ApplicationService applications;

    private MockMultipartHttpServletRequest request(String email) { return request(email,"56112"); }

    private MockMultipartHttpServletRequest request(String email, String job) {
        var req=new MockMultipartHttpServletRequest();
        req.addHeader("Origin","http://localhost:8080");
        req.addFile(new MockMultipartFile("resume","cv.pdf","application/pdf","%PDF-1.4\n%%EOF".getBytes()));
        req.addParameter("email",email);
        req.addParameter("consent","on");
        req.addParameter("fullName","Тестовый Кандидат");
        req.addParameter("phone","+7 700 000 00 00");
        req.addParameter("motivation","Хочу работать в Tele2.");
        req.addParameter("job",job);
        return req;
    }

    @SuppressWarnings("unchecked")
    private List<ObjectNode> applicationList() {
        return (List<ObjectNode>) applications.list();
    }

    @Test void applyingTwiceForTheSameJobAndEmailIsRejectedAsDuplicate() throws Exception {
        applications.apply(request("candidate-1@example.org"));
        assertThrows(ResponseStatusException.class,()->applications.apply(request("candidate-1@example.org")));
    }

    @Test void applyingToAnUnknownJobIsRejected() throws Exception {
        var req=request("candidate-2@example.org","no-such-job");
        assertThrows(ResponseStatusException.class,()->applications.apply(req));
    }

    @Test void applyThenListThenStageTransition() throws Exception {
        applications.apply(request("candidate-3@example.org"));
        long id=applicationList().stream()
            .filter(o->o.get("email").asText().equals("candidate-3@example.org"))
            .findFirst().orElseThrow().get("id").asLong();

        applications.stage(id,"short");

        String stage=applicationList().stream()
            .filter(o->o.get("id").asLong()==id)
            .findFirst().orElseThrow().get("stage").asText();
        assertEquals("short",stage);
    }
}
