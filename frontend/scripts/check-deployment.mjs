import { chromium, request } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const baseURL = "http://localhost:8088";
const client = await request.newContext({ baseURL });
const checks = [];
for (const path of [
  "/api/v1/profile",
  "/api/v1/projects",
  "/api/v1/skills",
  "/api/v1/open-source",
  "/api/v1/resume",
  "/actuator/health",
]) {
  const response = await client.get(path);
  if (response.status() !== 200)
    throw new Error(`${path}: ${response.status()}`);
  checks.push({ path, status: response.status() });
  if (path === "/api/v1/projects") {
    const projects = await response.json();
    if (projects.some((p) => !p.repository))
      throw new Error("Published source destination missing");
  }
}
const privateEndpoint = await client.get("/actuator/env");
if (privateEndpoint.status() !== 404)
  throw new Error("Actuator boundary exposed");
checks.push({ path: "/actuator/env", status: privateEndpoint.status() });
const approvedPdf = await readFile(
  "../content/profile/Parth-Dhote-FDE-Backend-2026-12-03.pdf",
);
const approvedHash = createHash("sha256").update(approvedPdf).digest("hex");
const pdfResponse = await client.get("/api/v1/resume/download");
if (
  pdfResponse.status() !== 200 ||
  createHash("sha256")
    .update(await pdfResponse.body())
    .digest("hex") !== approvedHash
)
  throw new Error("Resume does not match the approved artifact");
checks.push({
  path: "/api/v1/resume/download",
  status: 200,
  approvedSha256: approvedHash,
});
const browser = await chromium.launch({
  headless: true,
  channel: process.platform === "win32" ? "chrome" : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of [
    "/",
    "/work/reconguard-ai",
    "/work/verifiai",
    "/work/webhook-reliability",
    "/engineering",
    "/coding-journey",
    "/about",
    "/contact",
  ]) {
    const response = await page.goto(baseURL + path);
    if (new URL(page.url()).origin !== baseURL)
      throw new Error("Route escaped the portfolio origin: " + path);
    await page.waitForSelector("main h1");
    checks.push({ path, status: response.status(), title: await page.title() });
    if (!response.headers()["content-security-policy"])
      throw new Error("Missing deployment CSP");
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.goto(baseURL);
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode());
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `../docs/reports/deployment-home-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  if ((await page.locator("html").getAttribute("data-theme")) !== "light")
    throw new Error("Production theme interaction failed");
  await page.goto(baseURL + "/contact");
  await page.getByLabel("Name *").fill("Deployment browser verification");
  await page.getByLabel("Email *").fill("verification@example.com");
  await page.getByLabel("Subject *").fill("Synthetic production browser check");
  await page
    .getByLabel("Message *")
    .fill(
      "Synthetic local check of the browser contact form under the production content security policy.",
    );
  const receiptPromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/v1/contact") &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Send message" }).click();
  const receipt = await receiptPromise;
  if (
    receipt.status() !== 201 ||
    (await receipt.json()).emailDelivered !== false
  )
    throw new Error("Production contact contract failed");
  await page.getByText("Your message is saved.").waitFor();
  checks.push({
    path: "/contact",
    browserSubmission: "saved",
    themeInteraction: "passed",
  });
  const staticContext = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await staticContext.newPage();
  await staticPage.goto(baseURL + "/contact");
  if (
    !(await staticPage.getByLabel("Name *").isDisabled()) ||
    (await staticPage.locator("form").getAttribute("method")) !== "post"
  )
    throw new Error("Static contact privacy guard failed");
  checks.push({
    path: "/contact",
    noJavaScriptPrivacyGuard: "passed",
    contactStatus: receipt.status(),
    emailDelivered: false,
  });
  await staticContext.close();
  await page.goto(baseURL + "/about#resume");
  const resumeDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download resume" }).click();
  const downloaded = await resumeDownload;
  if (
    createHash("sha256")
      .update(await readFile(await downloaded.path()))
      .digest("hex") !== approvedHash
  )
    throw new Error("Browser resume download differs from approved file");
  checks.push({
    path: "/about#resume",
    browserResumeDownload: "passed",
    filename: downloaded.suggestedFilename(),
  });
  if (errors.length) throw new Error(errors.join("\n"));
  await writeFile(
    "../docs/reports/deployment-check.json",
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        baseURL,
        checks,
        runtimeErrors: errors,
        scope: "Local Docker Compose deployment only; no public publication",
      },
      null,
      2,
    ),
  );
  console.log(
    "Production containers: API, persistence, private boundaries, CSP and seven browser routes passed.",
  );
} finally {
  await browser.close();
  await client.dispose();
}
