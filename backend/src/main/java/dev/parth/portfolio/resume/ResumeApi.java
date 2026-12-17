package dev.parth.portfolio.resume;

import java.nio.file.*;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/resume")
public class ResumeApi {
  private final String path;

  public ResumeApi(@Value("${portfolio.resume-path:}") String path) {
    this.path = path;
  }

  private boolean available() {
    return !path.isBlank() && Files.isRegularFile(Path.of(path));
  }

  @GetMapping
  public Map<String, Object> metadata() {
    return Map.of(
        "available",
        available(),
        "downloadUrl",
        available() ? "/api/v1/resume/download" : "",
        "requestUrl",
        "mailto:parthdhote54@gmail.com?subject=Resume%20request");
  }

  @GetMapping("/download")
  public ResponseEntity<Resource> download() {
    if (!available())
      throw new org.springframework.web.server.ResponseStatusException(
          HttpStatus.NOT_FOUND, "Resume available on request");
    return ResponseEntity.ok()
        .contentType(MediaType.APPLICATION_PDF)
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Parth-Dhote-Resume.pdf")
        .body(new FileSystemResource(path));
  }
}
