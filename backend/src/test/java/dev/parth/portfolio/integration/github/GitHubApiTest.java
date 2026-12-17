package dev.parth.portfolio.integration.github;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.http.HttpClient;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

class GitHubApiTest {
  @Test
  void emptyCacheReturnsDatedVerifiedSnapshot() {
    var jdbc = mock(JdbcTemplate.class);
    when(jdbc.queryForList(anyString())).thenReturn(List.of());
    var result = new GitHubApi(jdbc, new ObjectMapper(), mock(HttpClient.class)).status();
    assertThat(result)
        .containsEntry("status", "open")
        .containsEntry("checkedAt", "2026-12-16")
        .containsEntry("source", "verified snapshot");
  }

  @Test
  void persistedCacheCarriesFreshness() {
    var jdbc = mock(JdbcTemplate.class);
    when(jdbc.queryForList(anyString()))
        .thenReturn(
            List.of(
                Map.of(
                    "payload", "{\"status\":\"closed\"}", "fetched_at", "2026-12-16T10:00:00Z")));
    var result = new GitHubApi(jdbc, new ObjectMapper(), mock(HttpClient.class)).status();
    assertThat(result)
        .containsEntry("source", "cached GitHub API")
        .containsEntry("checkedAt", "2026-12-16T10:00:00Z");
  }

  @Test
  void failedRefreshDoesNotOverwriteLastGoodCache() throws Exception {
    var jdbc = mock(JdbcTemplate.class);
    var http = mock(HttpClient.class);
    when(http.<String>send(any(), any())).thenThrow(new IOException("Simulated outage"));
    new GitHubApi(jdbc, new ObjectMapper(), http).refresh();
    verifyNoInteractions(jdbc);
  }
}
