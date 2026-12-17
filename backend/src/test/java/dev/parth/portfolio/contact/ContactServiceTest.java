package dev.parth.portfolio.contact;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

class ContactServiceTest {
  @Test
  void persistsBeforeReturningAnIdentity() {
    var repo = mock(ContactRepository.class);
    when(repo.saveAndFlush(any())).thenAnswer(i -> i.getArgument(0));
    assertThat(new ContactService(repo).submit(valid())).isNotNull();
    verify(repo).saveAndFlush(any());
  }

  @Test
  void rejectsInvalidFields() {
    try (var factory = Validation.buildDefaultValidatorFactory()) {
      assertThat(
              factory
                  .getValidator()
                  .validate(new ContactRequest("", "invalid", null, "", "short", null)))
          .hasSize(4);
      assertThat(factory.getValidator().validate(valid())).isEmpty();
    }
  }

  static ContactRequest valid() {
    return new ContactRequest(
        "Engineer",
        "engineer@example.com",
        "Example",
        "Backend role",
        "A meaningful engineering opportunity.",
        "");
  }
}
