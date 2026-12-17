package dev.parth.portfolio.contact;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import dev.parth.portfolio.configuration.SecurityConfig;
import dev.parth.portfolio.security.RequestLimitFilter;
import dev.parth.portfolio.shared.ProblemHandler;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(
    value = ContactApi.class,
    properties =
        "portfolio.allowed-origin=https://parthdhote54.github.io,https://parthdhote.pages.dev")
@Import({SecurityConfig.class, ProblemHandler.class, RequestLimitFilter.class})
class ContactApiTest {
  @Autowired MockMvc mvc;
  @MockitoBean ContactService service;
  @MockitoBean ContactQuota quota;
  final String body =
      "{\"name\":\"Engineer\",\"email\":\"engineer@example.com\",\"subject\":\"Role\",\"message\":\"A meaningful engineering opportunity.\",\"website\":\"\"}";

  @Test
  void acceptedDoesNotClaimEmailDelivery() throws Exception {
    when(quota.allow(any())).thenReturn(true);
    when(service.submit(any())).thenReturn(UUID.randomUUID());
    mvc.perform(post("/api/v1/contact").contentType("application/json").content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.emailDelivered").value(false));
  }

  @Test
  void rateLimitAndSpamAreRejected() throws Exception {
    mvc.perform(post("/api/v1/contact").contentType("application/json").content(body))
        .andExpect(status().isTooManyRequests());
    when(quota.allow(any())).thenReturn(true);
    mvc.perform(
            post("/api/v1/contact")
                .contentType("application/json")
                .content(body.replace("\"website\":\"\"", "\"website\":\"spam\"")))
        .andExpect(status().isBadRequest());
    verifyNoInteractions(service);
  }

  @Test
  void invalidAndOversizedRequestsAreRejected() throws Exception {
    mvc.perform(post("/api/v1/contact").contentType("application/json").content("{}"))
        .andExpect(status().isBadRequest());
    mvc.perform(post("/api/v1/contact").contentType("application/json").content("x".repeat(17000)))
        .andExpect(status().isPayloadTooLarge());
  }

  @Test
  void privateEndpointsAndForeignOriginsAreDenied() throws Exception {
    mvc.perform(get("/actuator/env")).andExpect(status().isForbidden());
    mvc.perform(
            post("/api/v1/contact")
                .header("Origin", "https://untrusted.example")
                .contentType("application/json")
                .content(body))
        .andExpect(status().isForbidden());
  }

  @Test
  void migrationAllowsOnlyExactOldAndNewFrontendOrigins() throws Exception {
    for (String origin :
        new String[] {"https://parthdhote54.github.io", "https://parthdhote.pages.dev"}) {
      mvc.perform(
              options("/api/v1/contact")
                  .header("Origin", origin)
                  .header("Access-Control-Request-Method", "POST")
                  .header("Access-Control-Request-Headers", "Content-Type"))
          .andExpect(status().isOk())
          .andExpect(header().string("Access-Control-Allow-Origin", origin))
          .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));
    }
    for (String origin :
        new String[] {
          "https://preview.parthdhote.pages.dev",
          "https://parthdhote.pages.dev.evil.example",
          "https://untrusted.pages.dev"
        }) {
      mvc.perform(
              options("/api/v1/contact")
                  .header("Origin", origin)
                  .header("Access-Control-Request-Method", "POST"))
          .andExpect(status().isForbidden());
    }
  }
}
