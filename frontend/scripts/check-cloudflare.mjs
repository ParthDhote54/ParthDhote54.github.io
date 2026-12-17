import { chromium } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { auditPublic } from "./audit-public.mjs";

const base = process.env.CHECK_SITE_URL || "http://127.0.0.1:8788";
const api =
  process.env.CHECK_API_URL || "https://parth-portfolio-api-t93g.onrender.com";
const content = JSON.parse(await readFile("../content/portfolio.json", "utf8"));
const routes = [
  "/",
  "/engineering",
  "/coding-journey",
  "/about",
  "/contact",
  ...content.projects.map((p) => `/work/${p.slug}`),
];
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
  headless: true,
});
const checks = [];
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  // A sleeping backend must not prevent rendering, navigation, or static resume downloads.
  await context.route(`${api}/**`, (route) => route.abort("failed"));
  const page = await context.newPage();
  for (const path of routes) {
    const response = await page.goto(base + path);
    await page.getByRole("heading", { level: 1 }).waitFor();
    if (response.status() !== 200)
      throw new Error(`${path}: ${response.status()}`);
    const headers = response.headers();
    if (
      !headers["content-security-policy"]?.includes(`connect-src 'self' ${api}`)
    )
      throw new Error("Missing exact API CSP");
    if (headers["x-content-type-options"] !== "nosniff")
      throw new Error("Missing security header");
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw new Error(`${path}: overflow ${width}`);
    }
    checks.push({ path, status: response.status(), backendUnavailable: true });
  }
  const pdf = await context.request.get(
    base + "/resume/Parth-Dhote-Resume.pdf",
  );
  const expected = await readFile("public/resume/Parth-Dhote-Resume.pdf");
  if (
    createHash("sha256")
      .update(await pdf.body())
      .digest("hex") !== createHash("sha256").update(expected).digest("hex")
  )
    throw new Error("Resume mismatch");
  await page.goto(base + "/about");
  await page.getByRole("link", { name: "Download resume" }).waitFor();
  await page.goto(base + "/contact");
  await page.getByLabel("Name *").fill("Local Cloudflare test");
  await page.getByLabel("Email *").fill("test@example.com");
  await page.getByLabel("Subject *").fill("Synthetic deployment validation");
  const message =
    "Local synthetic check: preserve this message when the backend is asleep.";
  await page.getByLabel("Message *").fill(message);
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByRole("alert").waitFor();
  if ((await page.getByLabel("Message *").inputValue()) !== message)
    throw new Error("Message lost after API failure");
  if (await page.getByText("Your message is saved.").count())
    throw new Error("False acceptance on backend failure");
  await context.unroute(`${api}/**`);
  // Simulated CORS-enabled acceptance exercises the built production API origin, never a real inbox.
  await context.route(`${api}/api/v1/contact`, (route) =>
    route.fulfill({
      status: 201,
      headers: { "Access-Control-Allow-Origin": new URL(base).origin },
      json: { status: "RECEIVED", emailDelivered: false },
    }),
  );
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Your message is saved.").waitFor();
  await page.goto(base + "/route-that-does-not-exist");
  await page.getByRole("heading", { level: 1 }).waitFor();
  if (
    !(await page.locator("body").innerText()).includes(
      "A route without a destination",
    )
  )
    throw new Error("SPA fallback failed");
  await writeFile(
    "../docs/reports/cloudflare-local.json",
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        base,
        api,
        routes: checks,
        publicAudit: await auditPublic(),
        staticResume: "hash verified",
        contactFailure: "preserved input; no false success",
        contactSuccess: "simulated, not sent to live backend",
        fallback: "passed",
        cloudDeploymentVerified: false,
      },
      null,
      2,
    ),
  );
  console.log(
    `${routes.length} routes, cold-backend navigation, resume, contact failure/simulated success, headers and SPA fallback passed.`,
  );
} finally {
  await browser.close();
}
