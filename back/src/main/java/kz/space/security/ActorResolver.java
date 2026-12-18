package kz.space.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import static kz.space.Hashing.sha256Hex;
import static kz.space.Validation.require;

/**
 * Resolves the caller of a /private/* endpoint by asking Payload who owns the session cookie.
 * <p>
 * Successful lookups are cached for a few seconds, keyed by a hash of the cookie, so that a cabinet page firing
 * several requests in a row does not hit Payload each time. Failures are never cached and the TTL is short, so a
 * revoked role takes effect almost immediately.
 */
@Component
public class ActorResolver {
    private final HttpClient client = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(3))
            .build();
    private final Map<String, CachedActor> cache = new ConcurrentHashMap<>();
    private final ObjectMapper json;
    private final String staffOrigin;
    private final String cmsUrl;
    private final int cacheSeconds;

    public ActorResolver(ObjectMapper json,
                         @Value("${STAFF_URL:http://127.0.0.1:8081}") String staffOrigin,
                         @Value("${CMS_ORIGIN:http://web:3000}") String cmsUrl,
                         @Value("${space.actor-cache-seconds:5}") int cacheSeconds) {
        this.json = json;
        this.staffOrigin = staffOrigin;
        this.cmsUrl = cmsUrl;
        this.cacheSeconds = cacheSeconds;
    }

    public Actor resolve(HttpServletRequest request) {
        String cookie = request.getHeader("Cookie");
        require(cookie != null && !cookie.isBlank(), 401, "login");
        if (!"GET".equals(request.getMethod())) {
            require(staffOrigin.equals(request.getHeader("Origin")), 403, "origin");
        }

        String key = sha256Hex(cookie);
        CachedActor cached = cache.get(key);
        if (cached != null && cached.expiresAt().isAfter(Instant.now())) {
            return cached.actor();
        }
        Actor actor = fetch(cookie);
        cache.put(key, new CachedActor(actor, Instant.now().plusSeconds(cacheSeconds)));
        return actor;
    }

    private Actor fetch(String cookie) {
        try {
            var request = HttpRequest.newBuilder(URI.create(cmsUrl + "/api/users/me"))
                    .timeout(Duration.ofSeconds(6))
                    .header("Cookie", cookie)
                    .GET()
                    .build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            require(response.statusCode() == 200, 401, "login");

            JsonNode user = json.readTree(response.body()).path("user");
            require(user.path("id").asLong() > 0 && user.path("roles").isArray(), 401, "login");
            List<String> roles = new ArrayList<>();
            user.get("roles").forEach(role -> roles.add(role.asText()));
            return new Actor(user.get("id").asLong(), roles);
        } catch (IOException | InterruptedException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "identity");
        }
    }

    @Scheduled(fixedDelay = 60_000, initialDelay = 60_000)
    void evictExpired() {
        Instant now = Instant.now();
        cache.values().removeIf(entry -> !entry.expiresAt().isAfter(now));
    }

    private record CachedActor(Actor actor, Instant expiresAt) {
    }
}
