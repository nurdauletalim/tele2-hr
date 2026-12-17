package kz.space.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import java.lang.reflect.Field;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class ActorResolverTest {
    private HttpServer payload;
    private AtomicInteger calls;
    private ActorResolver resolver;

    @BeforeEach void startFakePayload() throws Exception {
        calls=new AtomicInteger();
        payload=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        payload.createContext("/api/users/me",exchange->{
            calls.incrementAndGet();
            byte[] body="{\"user\":{\"id\":1,\"roles\":[\"super-admin\"]}}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,body.length);
            try (var out=exchange.getResponseBody()) { out.write(body); }
        });
        payload.start();
        resolver=new ActorResolver(new ObjectMapper());
        set(resolver,"cms","http://127.0.0.1:"+payload.getAddress().getPort());
        set(resolver,"staff","http://127.0.0.1:1");
    }

    @AfterEach void stopFakePayload() { payload.stop(0); }

    private static void set(Object target,String field,Object value) throws Exception {
        Field f=ActorResolver.class.getDeclaredField(field);
        f.setAccessible(true);
        f.set(target,value);
    }

    private MockHttpServletRequest getRequest() {
        var req=new MockHttpServletRequest("GET","/private/me");
        req.addHeader("Cookie","session=abc");
        return req;
    }

    @Test void aSuccessfulResolutionIsCachedWithinTheTtl() throws Exception {
        set(resolver,"cacheSeconds",30);
        Actor first=resolver.resolve(getRequest());
        Actor second=resolver.resolve(getRequest());
        assertEquals(1,first.id());
        assertEquals(first,second);
        assertEquals(1,calls.get(),"Payload should only be called once while the cache entry is fresh");
    }

    @Test void aZeroTtlNeverServesFromCache() throws Exception {
        set(resolver,"cacheSeconds",0);
        resolver.resolve(getRequest());
        resolver.resolve(getRequest());
        assertEquals(2,calls.get(),"With a zero TTL every call must hit Payload again");
    }

    @Test void missingCookieIsRejectedWithoutCallingPayload() throws Exception {
        set(resolver,"cacheSeconds",30);
        var req=new MockHttpServletRequest("GET","/private/me");
        assertThrows(ResponseStatusException.class,()->resolver.resolve(req));
        assertEquals(0,calls.get());
    }
}
