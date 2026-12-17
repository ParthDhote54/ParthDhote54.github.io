import { chromium } from "@playwright/test";
import { writeFile, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const site = "https://parthdhote.pages.dev";
const api = "https://parth-portfolio-api-t93g.onrender.com";
const report = { verifiedAt: new Date().toISOString(), site, api, checks: [] };
const browser = await chromium.launch({
  headless: true,
  channel: process.platform === "win32" ? "chrome" : undefined,
});
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  for (const path of [
    "/actuator/health",
    "/api/v1/profile",
    "/api/v1/projects",
    "/api/v1/projects/reconguard-ai",
    "/api/v1/projects/verifiai",
    "/api/v1/projects/webhook-reliability",
    "/api/v1/skills",
    "/api/v1/open-source",
    "/api/v1/resume",
  ]) {
    const response = await context.request.get(api + path, { timeout: 60000 });
    if (response.status() !== 200) throw Error(path + ": " + response.status());
    const json = await response.json();
    if (path === "/actuator/health" && json.status !== "UP")
      throw Error("Health not UP");
    if (path === "/api/v1/resume" && !json.available)
      throw Error("Backend resume unavailable");
    report.checks.push({ path, status: response.status() });
  }
  for (const origin of [
    site,
    "https://parthdhote54.github.io",
    "https://hostile.example",
    "https://preview.parthdhote.pages.dev",
  ]) {
    const response = await context.request.fetch(api + "/api/v1/contact", {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
      },
    });
    const allowed = [site, "https://parthdhote54.github.io"].includes(origin);
    if (
      allowed
        ? response.headers()["access-control-allow-origin"] !== origin
        : response.headers()["access-control-allow-origin"] !== undefined
    )
      throw Error("Incorrect CORS for " + origin);
    report.checks.push({
      corsOrigin: origin,
      allowed,
      status: response.status(),
    });
  }
  const pdf = await context.request.get(api + "/api/v1/resume/download");
  const hash = (value) => createHash("sha256").update(value).digest("hex");
  if (
    pdf.status() !== 200 ||
    hash(await pdf.body()) !==
      hash(await readFile("public/resume/Parth-Dhote-Resume.pdf"))
  )
    throw Error("API resume mismatch");
  report.backendResume = "approved PDF hash matches";
  const page = await context.newPage();
  await page.goto(site + "/work/reconguard-ai");
  await page.getByRole("button", { name: "Recovery", exact: true }).click();
  await page
    .getByText(/After a lost acknowledgement/)
    .last()
    .waitFor();
  report.visualizationRecovery = "passed";
  await page.goto(site + "/coding-journey");
  await page
    .getByRole("button", {
      name: /Inspect full-resolution Codolio 2026 Rewind snapshot/i,
    })
    .click();
  await page.getByRole("dialog").waitFor();
  report.codingSnapshotModal = "passed";
  await page.goto(site + "/contact");
  await page.getByLabel("Name *").fill("Deployment verification");
  await page.getByLabel("Email *").fill("deployment-check@example.com");
  await page
    .getByLabel("Subject *")
    .fill("Cloudflare Render Neon deployment verification");
  await page
    .getByLabel("Message *")
    .fill(
      "Synthetic deployment verification of the public Cloudflare frontend, secure CORS, Render API and Neon persistence. No reply required.",
    );
  const responsePromise = page.waitForResponse(
    (r) =>
      r.url() === api + "/api/v1/contact" && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Send message" }).click();
  const response = await responsePromise;
  const receipt = await response.json();
  if (
    response.status() !== 201 ||
    receipt.status !== "RECEIVED" ||
    receipt.emailDelivered !== false
  )
    throw Error("Contact acceptance failed");
  await page.getByText("Your message is saved.").waitFor();
  report.contact = {
    status: response.status(),
    receiptId: receipt.id,
    persisted: true,
    emailDelivered: false,
  };
  await writeFile(
    "../docs/reports/cloudflare-live-connectivity.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
