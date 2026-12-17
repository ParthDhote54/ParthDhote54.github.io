package dev.parth.portfolio.contact;

import jakarta.validation.constraints.*;

public record ContactRequest(
    @NotBlank @Size(max = 100) String name,
    @NotBlank @Email @Size(max = 254) String email,
    @Size(max = 150) String organization,
    @NotBlank @Size(max = 160) String subject,
    @NotBlank @Size(min = 20, max = 5000) String message,
    @Size(max = 200) String website) {}
