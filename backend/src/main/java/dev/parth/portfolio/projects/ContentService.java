package dev.parth.portfolio.projects;

import com.fasterxml.jackson.databind.*;
import java.io.IOException;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

@Service
public class ContentService {
  private final JsonNode content;

  public ContentService(ObjectMapper mapper) throws IOException {
    try (var in = new ClassPathResource("content/portfolio.json").getInputStream()) {
      content = mapper.readTree(in);
    }
  }

  public JsonNode all() {
    return content;
  }

  public JsonNode get(String key) {
    return content.get(key);
  }

  public JsonNode project(String slug) {
    for (var item : get("projects")) {
      if (item.path("slug").asText().equals(slug)) return item;
    }
    throw new org.springframework.web.server.ResponseStatusException(
        org.springframework.http.HttpStatus.NOT_FOUND, "Project not found");
  }
}
