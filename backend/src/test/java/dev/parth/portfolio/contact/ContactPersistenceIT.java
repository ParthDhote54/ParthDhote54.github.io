package dev.parth.portfolio.contact;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.*;

@SpringBootTest
@Testcontainers
class ContactPersistenceIT {
  @Container
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

  @DynamicPropertySource
  static void properties(DynamicPropertyRegistry r) {
    r.add("spring.datasource.url", postgres::getJdbcUrl);
    r.add("spring.datasource.username", postgres::getUsername);
    r.add("spring.datasource.password", postgres::getPassword);
  }

  @Autowired ContactService service;
  @Autowired ContactRepository repo;
  @Autowired ContactQuota quota;

  @Test
  void migrationPersistenceAndDurableRateLimit() {
    var id = service.submit(ContactServiceTest.valid());
    assertThat(repo.existsById(id)).isTrue();
    for (int i = 0; i < 5; i++) assertThat(quota.allow("fixture-ip")).isTrue();
    assertThat(quota.allow("fixture-ip")).isFalse();
  }
}
