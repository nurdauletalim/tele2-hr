package kz.space.service.impl;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class MailDispatcher {
    private final JdbcTemplate db;
    private final MailSender sender;

    public MailDispatcher(JdbcTemplate db, MailSender sender) {
        this.db = db;
        this.sender = sender;
    }

    @Scheduled(fixedDelay = 2000, initialDelay = 2000)
    @Transactional
    public void dispatch() {
        if (System.getProperty("space.sync") != null) {
            return;
        }
        var batch = db.queryForList("""
                select q.id,a.email,q.body from mail_queue q join alerts a on a.id=q.alert
                where q.sent_at is null and q.next_try<=now() and q.attempts<6 and (a.active or q.job='confirm')
                order by q.id limit 1 for update of q skip locked
                """);
        batch.forEach(this::send);
    }

    private void send(Map<String, Object> row) {
        var message = new SimpleMailMessage();
        message.setFrom("jobs@space.test");
        message.setTo((String) row.get("email"));
        message.setSubject("Tele2 Space | Jobs");
        message.setText((String) row.get("body"));
        try {
            sender.send(message);
            db.update("update mail_queue set sent_at=now(),body='' where id=?", row.get("id"));
        } catch (MailException e) {
            db.update("update mail_queue set attempts=attempts+1,next_try=now()+interval '30 seconds' where id=?",
                    row.get("id"));
        }
    }
}
