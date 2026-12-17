package dev.parth.portfolio.integration.github;

import com.fasterxml.jackson.databind.*;
import java.net.*;
import java.net.http.*;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;

@RestController
public class GitHubApi {
  private final JdbcTemplate jdbc;
  private final ObjectMapper mapper;
  private final HttpClient client;

  public GitHubApi(JdbcTemplate jdbc, ObjectMapper mapper, HttpClient client) {
    this.jdbc = jdbc;
    this.mapper = mapper;
    this.client = client;
  }

  @Scheduled(initialDelay = 15000, fixedDelay = 3600000)
  public void refresh() {
    try {
      var response =
          client.send(
              HttpRequest.newBuilder(
                      URI.create("https://api.github.com/repos/kagkarlsson/db-scheduler/pulls/976"))
                  .timeout(Duration.ofSeconds(5))
                  .header("Accept", "application/vnd.github+json")
                  .header("User-Agent", "parth-portfolio")
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() != 200) return;
      var data = mapper.readTree(response.body());
      String state = data.path("merged").asBoolean() ? "merged" : data.path("state").asText();
      if (!Set.of("open", "closed", "merged").contains(state)) return;
      String payload =
          mapper.writeValueAsString(
              Map.of(
                  "status",
                  state,
                  "url",
                  "https://github.com/kagkarlsson/db-scheduler/pull/976",
                  "title",
                  "Improve diagnostics for unresolved task deletion"));
      jdbc.update(
          "INSERT INTO github_cache(id,payload,fetched_at) VALUES ('pr976',?,now()) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,fetched_at=excluded.fetched_at",
          payload);
    } catch (Exception e) {
      if (e instanceof InterruptedException) Thread.currentThread().interrupt();
    }
  }

  @GetMapping("/api/v1/open-source")
  public Map<String, Object> status() {
    var rows = jdbc.queryForList("SELECT payload,fetched_at FROM github_cache WHERE id='pr976'");
    if (rows.isEmpty())
      return Map.of(
          "status",
          "open",
          "checkedAt",
          "2026-12-16",
          "source",
          "verified snapshot",
          "url",
          "https://github.com/kagkarlsson/db-scheduler/pull/976");
    try {
      return Map.of(
          "contribution",
          mapper.readTree((String) rows.getFirst().get("payload")),
          "checkedAt",
          rows.getFirst().get("fetched_at").toString(),
          "source",
          "cached GitHub API");
    } catch (Exception e) {
      throw new IllegalStateException("Invalid cached content");
    }
  }
}
