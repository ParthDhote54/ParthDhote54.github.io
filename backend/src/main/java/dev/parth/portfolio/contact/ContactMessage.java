package dev.parth.portfolio.contact;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "contact_message")
public class ContactMessage {
  @Id private UUID id;
  private String name;
  private String email;
  private String organization;
  private String subject;

  @Column(length = 5000)
  private String message;

  private Instant createdAt;
  private String status;

  protected ContactMessage() {}

  public ContactMessage(ContactRequest r) {
    id = UUID.randomUUID();
    name = r.name().strip();
    email = r.email().strip();
    organization = r.organization();
    subject = r.subject().strip();
    message = r.message().strip();
    createdAt = Instant.now();
    status = "RECEIVED";
  }

  public UUID id() {
    return id;
  }
}
