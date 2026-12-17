package kz.space.service;

import kz.space.model.dto.Finding;
import kz.space.model.dto.ResumeFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.List;

public interface ApplicationService {
    Object apply(MultipartHttpServletRequest req) throws IOException;
    Object list();
    ResumeFile resume(long id);
    void stage(long id, String stage);
    List<Finding> review(long id);
}
