package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.function.IntFunction;

@Component
public class SobesClient {
    private static final String BASE = "https://api.sobes.kz/hr/";
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6))
            .followRedirects(HttpClient.Redirect.NEVER).build();
    private final ObjectMapper json;
    private final SobesVacancyMapper mapper;
    private final SobesMockSource mockSource;
    public final boolean test;

    public SobesClient(ObjectMapper json, SobesVacancyMapper mapper, SobesMockSource mockSource) {
        this.json = json; this.mapper = mapper; this.mockSource = mockSource;
        String mode = System.getenv().getOrDefault("SOBES_MODE","mock");
        check(Set.of("test","mock").contains(mode));
        test = mode.equals("test");
    }

    static void check(boolean valid) {
        if (!valid) throw new IllegalArgumentException("schema");
    }

    private JsonNode call(String path, String token) {
        try {
            var request = HttpRequest.newBuilder(URI.create(BASE + path)).timeout(Duration.ofSeconds(15))
                    .header("Accept","application/json");
            if (path.equals("auth/login")) {
                String phone = System.getenv("SOBES_PHONE"), password = System.getenv("SOBES_PASSWORD");
                if (phone == null || password == null) {
                    var file = Path.of(System.getenv().getOrDefault("SOBES_CREDENTIALS_FILE","/run/secrets/sobes"));
                    var creds = json.readTree(Files.readString(file));
                    phone = creds.path("phone").asText(""); password = creds.path("password").asText("");
                }
                check(!phone.isBlank() && !password.isBlank());
                var payload = Map.of("phone",phone,"password",password,"role","HR");
                request.header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(payload)));
            } else {
                check(!token.isBlank());
                request.header("Authorization","Bearer " + token).GET();
            }
            var response = client.send(request.build(),HttpResponse.BodyHandlers.ofInputStream());
            try (var body = response.body()) {
                if (response.statusCode()/100 != 2) throw new IllegalStateException("http_" + response.statusCode());
                byte[] bytes = body.readNBytes(16_777_217);
                check(bytes.length <= 16_777_216);
                return json.readTree(bytes);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("interrupted");
        } catch (IOException e) {
            throw new IllegalStateException("unavailable");
        }
    }

    public static List<JsonNode> pages(IntFunction<JsonNode> fetch) {
        List<JsonNode> result = new ArrayList<>();
        Set<String> ids = new HashSet<>();
        int count = -1, last = -1;
        for (int page=1; page<=100; page++) {
            var data = fetch.apply(page);
            if (page==1) {
                count = data.path("totalDocs").asInt(-1);
                last = data.path("totalPages").asInt(-1);
            }
            check(data.path("docs").isArray() && data.path("page").asInt()==page
                    && count>=0 && count==data.path("totalDocs").asInt(-1)
                    && last==data.path("totalPages").asInt(-1) && last>=page && last<=100);
            for (JsonNode v : data.get("docs")) {
                check(v.path("id").asText().matches("[a-f0-9]{24}") && ids.add(v.path("id").asText()));
                result.add(v);
            }
            if (page==last) {
                check(result.size()==count);
                return result;
            }
        }
        throw new IllegalArgumentException("pages");
    }

    public static boolean visible(JsonNode v) {
        check(v.path("status").isTextual());
        return "PUBLISHED".equals(v.get("status").asText()) && !v.path("isHidden").asBoolean() && !v.path("isDeleted").asBoolean();
    }

    public ArrayNode load(String mode) throws Exception {
        if (!test) return mockSource.mock(mode);
        check("ok".equals(mode));
        String token = call("auth/login","").path("access_token").asText("");
        Set<String> dictionary = new HashSet<>();
        pages(p -> call("dictionaries/vacancy-categories?limit=100&page="+p,token))
                .stream().filter(v -> !v.path("isDeleted").asBoolean()).forEach(v -> dictionary.add(v.get("id").asText()));
        var list = pages(p -> call("vacancies?status=PUBLISHED&limit=20&page="+p,token));
        ArrayNode data = json.createArrayNode();
        Set<String> ids = new HashSet<>();
        try (var pool = Executors.newFixedThreadPool(3)) {
            List<Future<JsonNode>> details = new ArrayList<>();
            for (var item : list) if (visible(item)) details.add(pool.submit(() -> {
                String id = item.get("id").asText();
                var detail = call("vacancies/"+id,token);
                check(id.equals(detail.path("id").asText()));
                return detail;
            }));
            try {
                for (var task : details) {
                    var v = task.get();
                    if (!visible(v)) continue;
                    var job = mapper.map(v,dictionary);
                    check(ids.add(job.get("id").asText()));
                    data.add(job);
                }
            } finally { pool.shutdownNow(); }
        }
        return data;
    }
}
