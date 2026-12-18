package kz.space.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import kz.space.model.dto.Catalog;
import kz.space.repository.MailQueueRepository;
import kz.space.service.AlertService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import static java.nio.charset.StandardCharsets.UTF_8;
import static kz.space.Hashing.sha256Hex;
import static kz.space.Json.parse;
import static kz.space.Json.str;
import static kz.space.Validation.require;

@Service
public class AlertServiceImpl implements AlertService {
    private static final Set<String> FILTER_KEYS = Set.of("q", "city", "dir", "cat", "type", "format", "exp");
    private static final List<String> EXACT_FILTERS = List.of("dir", "cat", "city", "type", "exp", "format");
    private static final int MAX_FILTER_LENGTH = 240;
    private static final int MIN_SECRET_LENGTH = 32;
    private static final Pattern UNSUBSCRIBE_TOKEN = Pattern.compile("[1-9][0-9]{0,17}-[a-f0-9]{64}");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final JdbcTemplate db;
    private final ObjectMapper json;
    private final MailQueueRepository mailQueue;
    private final String site;
    private final String secret;

    public AlertServiceImpl(JdbcTemplate db, ObjectMapper json, MailQueueRepository mailQueue,
                            @Value("${tele2-hr.site-url}") String site,
                            @Value("${tele2-hr.signing-secret}") String secret) {
        if (secret.length() < MIN_SECRET_LENGTH) {
            throw new IllegalArgumentException("SIGNING_SECRET");
        }
        this.db = db;
        this.json = json;
        this.mailQueue = mailQueue;
        this.site = site;
        this.secret = secret;
    }

    @Override
    @Transactional
    public void subscribe(String email, JsonNode filters) {
        ObjectNode normalized = normalizeFilters(filters);
        String token = randomToken();
        // Re-subscribing refreshes the token only for a pending alert, and at most once a minute.
        List<Long> ids = db.queryForList("""
                insert into alerts(email,filters,token_hash) values (?,?::jsonb,?)
                on conflict(email,filters) do update set token_hash=excluded.token_hash,consent_at=now()
                where not alerts.active and alerts.consent_at<now()-interval '1 minute' returning id
                """, Long.class, email, normalized.toString(), sha256Hex(token));
        if (ids.isEmpty()) {
            return;
        }
        long alertId = ids.getFirst();
        String body = "Подтверди подписку на вакансии Tele2 Space в течение суток.\n"
                + site + "/#confirm/" + token + unsubscribeFooter(alertId);
        db.update("""
                insert into mail_queue(alert,job,body) values (?,'confirm',?)
                on conflict(alert,job) do update set body=excluded.body,attempts=0,sent_at=null,next_try=now()
                """, alertId, body);
    }

    @Override
    public boolean verify(String token, boolean confirm) {
        return confirm ? activate(token) : unsubscribe(token);
    }

    @Override
    public void queue(Catalog previous, ArrayNode jobs) {
        List<Subscription> subscriptions = db.query(
                "select id,filters::text as filter from alerts where active for share",
                (row, rowNum) -> new Subscription(row.getLong("id"), parse(json, row.getString("filter"))));
        for (JsonNode job : jobs) {
            String jobId = str(job, "id");
            if (previous.contains(jobId)) {
                continue;
            }
            for (Subscription subscription : subscriptions) {
                if (matches(subscription.filters(), job)) {
                    db.update("insert into mail_queue(alert,job,body) values (?,?,?) on conflict do nothing",
                            subscription.id(), jobId, newVacancyMail(job, subscription.id()));
                }
            }
        }
    }

    @Override
    public long pendingCount() {
        return mailQueue.countBySentAtIsNull();
    }

    public static boolean matches(JsonNode filters, JsonNode job) {
        String haystack = String.join(" ", str(job, "title"), str(job, "city"), str(job, "body"), str(job, "skills"))
                .toLowerCase(Locale.ROOT);
        boolean textMatches = Arrays.stream(str(filters, "q").toLowerCase(Locale.ROOT).split("\\s+"))
                .allMatch(haystack::contains);
        return textMatches && EXACT_FILTERS.stream()
                .filter(filters::has)
                .allMatch(key -> str(filters, key).equals(str(job, key.equals("cat") ? "dir" : key)));
    }

    private ObjectNode normalizeFilters(JsonNode raw) {
        require(raw.isObject(), 422, "invalid");
        ObjectNode filters = json.createObjectNode();
        for (Map.Entry<String, JsonNode> entry : raw.properties()) {
            String value = entry.getValue().asText();
            require(FILTER_KEYS.contains(entry.getKey())
                    && entry.getValue().isTextual()
                    && value.length() <= MAX_FILTER_LENGTH
                    && value.chars().noneMatch(Character::isISOControl), 422, "invalid");
            if (!value.isBlank()) {
                filters.put(entry.getKey(), value);
            }
        }
        return filters;
    }

    private boolean activate(String token) {
        return db.update("update alerts set active=true where token_hash=? and consent_at>now()-interval '24 hours'",
                sha256Hex(token)) > 0;
    }

    private boolean unsubscribe(String token) {
        if (!UNSUBSCRIBE_TOKEN.matcher(token).matches()) {
            return false;
        }
        long alertId = Long.parseLong(token.substring(0, token.indexOf('-')));
        return MessageDigest.isEqual(unsubscribeToken(alertId).getBytes(UTF_8), token.getBytes(UTF_8))
                && db.update("delete from alerts where id=?", alertId) > 0;
    }

    private String newVacancyMail(JsonNode job, long alertId) {
        return "Новая вакансия Tele2 Space\n" + str(job, "title") + " · " + str(job, "city") + "\n"
                + site + "/vacancies/" + str(job, "id") + unsubscribeFooter(alertId);
    }

    private String unsubscribeFooter(long alertId) {
        return "\n\nОтписаться\n" + site + "/#unsubscribe/" + unsubscribeToken(alertId);
    }

    private String unsubscribeToken(long alertId) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(UTF_8), "HmacSHA256"));
            return alertId + "-" + HexFormat.of().formatHex(mac.doFinal(Long.toString(alertId).getBytes(UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String randomToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    private record Subscription(long id, JsonNode filters) {
    }
}
