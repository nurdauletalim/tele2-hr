package kz.space.exception;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/** Cross-cutting concerns shared by every controller: no-store caching and uniform error bodies. */
@RestControllerAdvice
public class ApiAdvice {
    @ModelAttribute
    void noCache(HttpServletResponse response) { response.setHeader("Cache-Control","no-store"); }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> error(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("error",String.valueOf(e.getReason())));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<?> tooBig() { return ResponseEntity.unprocessableEntity().body(Map.of("error","resume")); }

    @ExceptionHandler(org.springframework.dao.DataAccessException.class)
    ResponseEntity<?> unavailable() { return ResponseEntity.status(503).body(Map.of("error","unavailable")); }
}
