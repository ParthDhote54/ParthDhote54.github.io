package dev.parth.portfolio.configuration;

import java.net.URI;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

@Configuration
public class SecurityConfig {
  @Bean
  SecurityFilterChain security(
      HttpSecurity http, @Value("${portfolio.allowed-origin}") String origin) throws Exception {
    var cors = new CorsConfiguration();
    // Exact origins allow old and new frontends during a reversible cutover.
    // Never accept wildcard preview domains or credential-bearing URLs.
    var origins = Arrays.stream(origin.split(",")).map(String::strip).distinct().toList();
    for (String candidate : origins) {
      var uri = URI.create(candidate);
      if (uri.getHost() == null
          || uri.getUserInfo() != null
          || uri.getQuery() != null
          || uri.getFragment() != null
          || (uri.getPath() != null && !uri.getPath().isEmpty())
          || !("https".equals(uri.getScheme())
              || ("http".equals(uri.getScheme())
                  && List.of("localhost", "127.0.0.1").contains(uri.getHost())))) {
        throw new IllegalArgumentException(
            "ALLOWED_ORIGIN must contain exact HTTPS origins (HTTP only for loopback)");
      }
    }
    cors.setAllowedOrigins(origins);
    cors.setAllowedMethods(List.of("GET", "POST", "OPTIONS"));
    cors.setAllowedHeaders(List.of("Content-Type"));
    cors.setAllowCredentials(false);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cors);
    return http.cors(c -> c.configurationSource(source))
        .csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            a ->
                a.requestMatchers(
                        org.springframework.http.HttpMethod.GET,
                        "/api/v1/**",
                        "/actuator/health",
                        "/v3/api-docs/**",
                        "/swagger-ui/**",
                        "/swagger-ui.html")
                    .permitAll()
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/contact")
                    .permitAll()
                    .anyRequest()
                    .denyAll())
        .headers(
            h ->
                h.contentSecurityPolicy(
                    c ->
                        c.policyDirectives(
                            "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'")))
        .build();
  }
}
