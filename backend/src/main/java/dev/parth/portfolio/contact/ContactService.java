package dev.parth.portfolio.contact;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {
  private final ContactRepository repository;

  public ContactService(ContactRepository repository) {
    this.repository = repository;
  }

  @Transactional
  public UUID submit(ContactRequest request) {
    return repository.saveAndFlush(new ContactMessage(request)).id();
  }
}
