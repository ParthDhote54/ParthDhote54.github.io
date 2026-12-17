package dev.parth.portfolio.projects;

import static org.assertj.core.api.Assertions.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class ContentServiceTest {
  @Test
  void contentHasEvidenceAndCompleteArticles() throws Exception {
    var service = new ContentService(new ObjectMapper());
    assertThat(service.get("projects").size()).isEqualTo(3);
    assertThat(service.get("coding").path("snapshot").path("username").asText())
        .isEqualTo("ykwJND24");
    assertThat(service.get("coding").path("codeforces").path("peakRating").asInt()).isEqualTo(1459);
    for (var project : service.get("projects")) {
      assertThat(project.get("sections").size()).isEqualTo(16);
      assertThat(project.get("evidence").asText()).startsWith("/evidence/");
    }
    assertThatThrownBy(() -> service.project("missing"))
        .isInstanceOf(org.springframework.web.server.ResponseStatusException.class);
  }
}
