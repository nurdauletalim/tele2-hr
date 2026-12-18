package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.function.IntFunction;
import java.util.stream.Collectors;

@Component
public class SobesClient {
    private static final String BASE_URL = "https://api.sobes.kz/hr/";
    private static final int MAX_PAGES = 100;
    private static final int MAX_RESPONSE_BYTES = 16 * 1024 * 1024;
    private static final int DETAIL_FETCH_THREADS = 3;

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();
    private final ObjectMapper json;
    private final SobesVacancyMapper mapper;
    private final SobesMockSource mockSource;
    private final boolean testMode;

    public SobesClient(ObjectMapper json, SobesVacancyMapper mapper, SobesMockSource mockSource) {
        this.json = json;
        this.mapper = mapper;
        this.mockSource = mockSource;
        String mode = System.getenv().getOrDefault("SOBES_MODE", "mock");
        check(Set.of("test", "mock").contains(mode));
        this.testMode = mode.equals("test");
    }

    /**
     * {@code true} when talking to the real Sobes API; {@code false} when serving local fixtures.
     */
    public boolean isTestMode() {
        return testMode;
    }

    public ArrayNode load(String mode) throws Exception {
        if (!testMode) {
            return mockSource.mock(mode);
        }
        check("ok".equals(mode));
        String token = login();
        Set<String> categories = pages(page -> get("dictionaries/vacancy-categories?limit=100&page=" + page, token))
                .stream()
                .filter(category -> !category.path("isDeleted").asBoolean())
                .map(category -> category.get("id").asText())
                .collect(Collectors.toSet());
        List<JsonNode> listed = pages(page -> get("vacancies?status=PUBLISHED&limit=20&page=" + page, token));
        return loadDetails(listed, categories, token);
    }

    static void check(boolean valid) {
        if (!valid) {
            throw new IllegalArgumentException("schema");
        }
    }

    static List<JsonNode> pages(IntFunction<JsonNode> fetch) {
        List<JsonNode> result = new ArrayList<>();
        Set<String> ids = new HashSet<>();
        int totalDocs = -1;
        int totalPages = -1;
        for (int page = 1; page <= MAX_PAGES; page++) {
            JsonNode data = fetch.apply(page);
            if (page == 1) {
                totalDocs = data.path("totalDocs").asInt(-1);
                totalPages = data.path("totalPages").asInt(-1);
            }
            check(data.path("docs").isArray()
                    && data.path("page").asInt() == page
                    && totalDocs >= 0
                    && totalDocs == data.path("totalDocs").asInt(-1)
                    && totalPages == data.path("totalPages").asInt(-1)
                    && totalPages >= page
                    && totalPages <= MAX_PAGES);
            for (JsonNode doc : data.get("docs")) {
                String id = doc.path("id").asText();
                check(id.matches("[a-f0-9]{24}") && ids.add(id));
                result.add(doc);
            }
            if (page == totalPages) {
                check(result.size() == totalDocs);
                return result;
            }
        }
        throw new IllegalArgumentException("pages");
    }

    static boolean visible(JsonNode vacancy) {
        check(vacancy.path("status").isTextual());
        return "PUBLISHED".equals(vacancy.get("status").asText())
                && !vacancy.path("isHidden").asBoolean()
                && !vacancy.path("isDeleted").asBoolean();
    }

    private ArrayNode loadDetails(List<JsonNode> listed, Set<String> categories, String token) throws Exception {
        ArrayNode jobs = json.createArrayNode();
        Set<String> ids = new HashSet<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(DETAIL_FETCH_THREADS)) {
            List<Future<JsonNode>> details = new ArrayList<>();
            for (JsonNode item : listed) {
                if (visible(item)) {
                    details.add(pool.submit(() -> getDetail(item.get("id").asText(), token)));
                }
            }
            try {
                for (Future<JsonNode> task : details) {
                    JsonNode vacancy = task.get();
                    if (!visible(vacancy)) {
                        continue;
                    }
                    var job = mapper.map(vacancy, categories);
                    check(ids.add(job.get("id").asText()));
                    jobs.add(job);
                }
            } finally {
                pool.shutdownNow();
            }
        }
        return jobs;
    }

    private JsonNode getDetail(String id, String token) {
        JsonNode detail = get("vacancies/" + id, token);
        check(id.equals(detail.path("id").asText()));
        return detail;
    }

    private String login() {
        HttpRequest request;
        try {
            String payload = json.writeValueAsString(credentials());
            request = request("auth/login")
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
        } catch (IOException e) {
            throw new IllegalStateException("unavailable");
        }
        return send(request).path("access_token").asText("");
    }

    private Map<String, String> credentials() throws IOException {
        String phone = System.getenv("SOBES_PHONE");
        String password = System.getenv("SOBES_PASSWORD");
        if (phone == null || password == null) {
            var file = Path.of(System.getenv().getOrDefault("SOBES_CREDENTIALS_FILE", "/run/secrets/sobes"));
            JsonNode stored = json.readTree(Files.readString(file));
            phone = stored.path("phone").asText("");
            password = stored.path("password").asText("");
        }
        check(!phone.isBlank() && !password.isBlank());
        return Map.of("phone", phone, "password", password, "role", "HR");
    }

    private JsonNode get(String path, String token) {
        check(!token.isBlank());
        return send(request(path).header("Authorization", "Bearer " + token).GET().build());
    }

    private static HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create(BASE_URL + path))
                .timeout(Duration.ofSeconds(15))
                .header("Accept", "application/json");
    }

    private JsonNode send(HttpRequest request) {
        try {
            HttpResponse<InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream body = response.body()) {
                if (response.statusCode() / 100 != 2) {
                    throw new IllegalStateException("http_" + response.statusCode());
                }
                byte[] bytes = body.readNBytes(MAX_RESPONSE_BYTES + 1);
                check(bytes.length <= MAX_RESPONSE_BYTES);
                return json.readTree(bytes);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("interrupted");
        } catch (IOException e) {
            throw new IllegalStateException("unavailable");
        }
    }
}
