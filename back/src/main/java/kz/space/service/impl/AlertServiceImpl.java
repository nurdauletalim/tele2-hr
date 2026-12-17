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
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import static java.nio.charset.StandardCharsets.UTF_8;
import static kz.space.Json.str;
import static kz.space.Validation.require;

@Service
public class AlertServiceImpl implements AlertService {
    private final JdbcTemplate db;
    private final ObjectMapper json;
    private final MailQueueRepository mailQueue;
    private final String site,secret;

    public AlertServiceImpl(JdbcTemplate db, ObjectMapper json, MailQueueRepository mailQueue,
                         @Value("${tele2-hr.site-url}") String site, @Value("${tele2-hr.signing-secret}") String secret) {
        this.db=db; this.json=json; this.mailQueue=mailQueue; this.site=site; this.secret=secret;
        if (secret.length()<32) throw new IllegalArgumentException("SIGNING_SECRET");
    }

    static String digest(String token) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(UTF_8))); }
        catch (GeneralSecurityException ex) { throw new IllegalStateException(); }
    }

    private String key(long id) {
        try {
            Mac mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(UTF_8),"HmacSHA256"));
            return id+"-"+HexFormat.of().formatHex(mac.doFinal(Long.toString(id).getBytes(UTF_8)));
        } catch (GeneralSecurityException e) { throw new IllegalStateException(); }
    }

    private String footer(long id) { return "\n\nОтписаться\n"+site+"/#unsubscribe/"+key(id); }

    @Override
    @Transactional
    public void subscribe(String email,JsonNode raw) {
        require(raw.isObject(),422,"invalid");
        ObjectNode filters=json.createObjectNode();
        raw.fields().forEachRemaining(entry->{
            String k=entry.getKey(),v=entry.getValue().asText();
            require(Set.of("q","city","dir","cat","type","format","exp").contains(k) && entry.getValue().isTextual()
                    && v.length()<=240 && v.chars().noneMatch(Character::isISOControl),422,"invalid");
            if (!v.isBlank()) filters.put(k,v);
        });
        byte[] bytes=new byte[32];
        new SecureRandom().nextBytes(bytes);
        String token=HexFormat.of().formatHex(bytes);
        var ids=db.queryForList("""
                insert into alerts(email,filters,token_hash) values (?,?::jsonb,?)
                on conflict(email,filters) do update set token_hash=excluded.token_hash,consent_at=now()
                where not alerts.active and alerts.consent_at<now()-interval '1 minute' returning id
                """,Long.class,email,filters.toString(),digest(token));
        if (ids.isEmpty()) return;
        long id=ids.getFirst();
        db.update("""
                insert into mail_queue(alert,job,body) values (?,'confirm',?)
                on conflict(alert,job) do update set body=excluded.body,attempts=0,sent_at=null,next_try=now()
                """,id,"Подтверди подписку на вакансии Tele2 Space в течение суток.\n"+site+"/#confirm/"+token+footer(id));
    }

    @Override
    public boolean verify(String token,boolean confirm) {
        if (confirm) return db.update("update alerts set active=true where token_hash=? and consent_at>now()-interval '24 hours'",digest(token))>0;
        if (!token.matches("[1-9][0-9]{0,17}-[a-f0-9]{64}")) return false;
        long id=Long.parseLong(token.split("-")[0]);
        return MessageDigest.isEqual(key(id).getBytes(UTF_8),token.getBytes(UTF_8)) && db.update("delete from alerts where id=?",id)>0;
    }

    public static boolean matches(JsonNode filters,JsonNode job) {
        String haystack=String.join(" ",str(job,"title"),str(job,"city"),str(job,"body"),str(job,"skills")).toLowerCase(Locale.ROOT);
        for (String word:str(filters,"q").toLowerCase(Locale.ROOT).split("\\s+")) if (!haystack.contains(word)) return false;
        for (String key:List.of("dir","cat","city","type","exp","format"))
            if (filters.has(key) && !str(filters,key).equals(str(job,key.equals("cat")?"dir":key))) return false;
        return true;
    }

    @Override
    public void queue(Catalog old,ArrayNode jobs) {
        var recipients=db.queryForList("select id,filters::text as filter from alerts where active for share");
        for (var job:jobs) {
            String id=str(job,"id");
            if (old.find(id)!=null) continue;
            for (var row:recipients) {
                long alert=((Number)row.get("id")).longValue();
                try {
                    if (matches(json.readTree((String)row.get("filter")),job))
                        db.update("insert into mail_queue(alert,job,body) values (?,?,?) on conflict do nothing",
                            alert,id,"Новая вакансия Tele2 Space\n"+str(job,"title")+" · "+str(job,"city")+"\n"+site+"/vacancies/"+id+footer(alert));
                } catch (java.io.IOException ex) { throw new IllegalStateException(); }
            }
        }
    }

    @Override
    public long pendingCount() {
        return mailQueue.countBySentAtIsNull();
    }
}
