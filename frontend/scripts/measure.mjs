import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:18081/actuator/health");
  console.log("Backend health:", await page.textContent("body"));
  await page.goto("http://127.0.0.1:5173/contact");
  await page.getByLabel("Name *").fill("Portfolio verification");
  await page.getByLabel("Email *").fill("verification@example.com");
  await page.getByLabel("Subject *").fill("Local verification only");
  await page
    .getByLabel("Message *")
    .fill(
      "Synthetic local verification of the durable portfolio contact workflow.",
    );
  const response = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/v1/contact") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Send message" }).click();
  const receipt = await response;
  if (receipt.status() !== 201)
    throw new Error(`Unexpected contact status ${receipt.status()}`);
  await page.getByText("Your message is saved.").waitFor();
  await writeFile(
    "../docs/reports/full-stack.json",
    JSON.stringify(
      {
        status: receipt.status(),
        body: await receipt.json(),
        verifiedAt: new Date().toISOString(),
        scope: "Synthetic local message; no email sent",
      },
      null,
      2,
    ),
  );
  console.log("Full-stack contact accepted and success state verified.");
} finally {
  await browser.close();
}
