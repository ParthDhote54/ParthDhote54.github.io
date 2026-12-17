package dev.parth.portfolio.resume;

import static org.assertj.core.api.Assertions.*;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ResumeApiTest {
  @TempDir Path directory;

  @Test
  void missingApprovalDoesNotProduceAFakeDownload() {
    var api = new ResumeApi("");
    assertThat(api.metadata()).containsEntry("available", false);
    assertThatThrownBy(api::download)
        .isInstanceOf(org.springframework.web.server.ResponseStatusException.class);
  }

  @Test
  void configuredFileIsServedAsAnAttachment() throws Exception {
    // Temporary test fixture only; no candidate resume is fabricated or published.
    var fixture = directory.resolve("approved-test-fixture.pdf");
    Files.writeString(fixture, "%PDF-1.4\n%%EOF");
    var api = new ResumeApi(fixture.toString());
    assertThat(api.metadata()).containsEntry("available", true);
    var response = api.download();
    assertThat(response.getHeaders().getContentDisposition().getType()).isEqualTo("attachment");
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().contentLength()).isEqualTo(Files.size(fixture));
  }
}
