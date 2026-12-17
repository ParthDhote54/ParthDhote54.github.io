package dev.parth.portfolio.contact;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.HexFormat;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class ContactQuota {
  private final JdbcTemplate jdbc;

  public ContactQuota(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  public boolean allow(String address) {
    String key;
    try {
      key =
          HexFormat.of()
              .formatHex(
                  MessageDigest.getInstance("SHA-256")
                      .digest(
                          (java.time.LocalDate.now(java.time.ZoneOffset.UTC) + address)
                              .getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
    Integer count =
        jdbc.queryForObject(
            "INSERT INTO contact_quota(client_hash,window_start,attempts) VALUES (?,now(),1) ON CONFLICT(client_hash) DO UPDATE SET attempts=CASE WHEN contact_quota.window_start < now()-interval '1 hour' THEN 1 ELSE contact_quota.attempts+1 END, window_start=CASE WHEN contact_quota.window_start < now()-interval '1 hour' THEN now() ELSE contact_quota.window_start END RETURNING attempts",
            Integer.class,
            key);
    return count != null && count <= 5;
  }

  @org.springframework.scheduling.annotation.Scheduled(fixedDelay = 3600000)
  public void purge() {
    jdbc.update("DELETE FROM contact_quota WHERE window_start < now()-interval '1 day'");
    jdbc.update("DELETE FROM contact_message WHERE created_at < now()-interval '90 days'");
  }
}
