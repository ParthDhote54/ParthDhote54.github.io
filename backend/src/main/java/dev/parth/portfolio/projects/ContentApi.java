package dev.parth.portfolio.projects;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.concurrent.TimeUnit;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class ContentApi {
  private final ContentService service;

  public ContentApi(ContentService service) {
    this.service = service;
  }

  @GetMapping("/{section:profile|projects|skills|coding}")
  public ResponseEntity<JsonNode> section(@PathVariable String section) {
    return ResponseEntity.ok()
        .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePublic())
        .body(service.get(section));
  }

  @GetMapping("/projects/{slug}")
  public JsonNode project(@PathVariable String slug) {
    return service.project(slug);
  }
}
