package dev.parth.portfolio.contact;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/contact")
public class ContactApi {
  private final ContactService service;
  private final ContactQuota quota;

  public ContactApi(ContactService service, ContactQuota quota) {
    this.service = service;
    this.quota = quota;
  }

  @PostMapping
  public ResponseEntity<?> submit(
      @Valid @RequestBody ContactRequest request, HttpServletRequest http) {
    if (!quota.allow(http.getRemoteAddr()))
      throw new org.springframework.web.server.ResponseStatusException(
          HttpStatus.TOO_MANY_REQUESTS, "Please try again later.");
    if (request.website() != null && !request.website().isBlank())
      throw new org.springframework.web.server.ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Submission rejected.");
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            Map.of(
                "id",
                service.submit(request),
                "status",
                "RECEIVED",
                "emailDelivered",
                false,
                "message",
                "Message saved. Email notifications are not configured. For a time-sensitive reply, use the email link."));
  }
}
