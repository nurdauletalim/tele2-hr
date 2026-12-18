package kz.space.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ActorResolverTest {
    private static final String STAFF_ORIGIN = "http://127.0.0.1:1";

    private final AtomicInteger calls = new AtomicInteger();
    private HttpServer payload;

    @BeforeEach
    void startFakePayload() throws IOException {
        payload = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        payload.createContext("/api/users/me", exchange -> {
            calls.incrementAndGet();
            byte[] body = "{\"user\":{\"id\":1,\"roles\":[\"super-admin\"]}}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (var out = exchange.getResponseBody()) {
                out.write(body);
            }
        });
        payload.start();
    }

    @AfterEach
    void stopFakePayload() {
        payload.stop(0);
    }

    @Test
    void aSuccessfulResolutionIsCachedWithinTheTtl() {
        ActorResolver resolver = resolver(30);
        Actor first = resolver.resolve(getRequest());
        Actor second = resolver.resolve(getRequest());
        assertEquals(1, first.id());
        assertEquals(first, second);
        assertEquals(1, calls.get(), "Payload should only be called once while the cache entry is fresh");
    }

    @Test
    void aZeroTtlNeverServesFromCache() {
        ActorResolver resolver = resolver(0);
        resolver.resolve(getRequest());
        resolver.resolve(getRequest());
        assertEquals(2, calls.get(), "With a zero TTL every call must hit Payload again");
    }

    @Test
    void missingCookieIsRejectedWithoutCallingPayload() {
        ActorResolver resolver = resolver(30);
        var request = new MockHttpServletRequest("GET", "/private/me");
        assertThrows(ResponseStatusException.class, () -> resolver.resolve(request));
        assertEquals(0, calls.get());
    }

    private ActorResolver resolver(int cacheSeconds) {
        String cmsUrl = "http://127.0.0.1:" + payload.getAddress().getPort();
        return new ActorResolver(new ObjectMapper(), STAFF_ORIGIN, cmsUrl, cacheSeconds);
    }

    private static MockHttpServletRequest getRequest() {
        var request = new MockHttpServletRequest("GET", "/private/me");
        request.addHeader("Cookie", "session=abc");
        return request;
    }
}
