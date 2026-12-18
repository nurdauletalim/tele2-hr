package kz.space.service;

import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.model.dto.Finding;
import kz.space.model.dto.ResumeFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.List;
import java.util.Map;

public interface ApplicationService {
    Map<String, Boolean> apply(MultipartHttpServletRequest request) throws IOException;

    List<ObjectNode> list();

    ResumeFile resume(long id);

    void stage(long id, String stage);

    List<Finding> review(long id);
}
