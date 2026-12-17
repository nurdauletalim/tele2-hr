package kz.space;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

public final class Json {
    private Json() {}

    public static String str(JsonNode v, String key) {
        return v.path(key).asText("").strip();
    }

    public static JsonNode parse(ObjectMapper json, String text) {
        try { return json.readTree(text); }
        catch (Exception e) { throw new IllegalStateException("storage"); }
    }
}
