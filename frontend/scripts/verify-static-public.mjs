import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const origin = process.env.CHECK_SITE_URL || "https://parthdhote.pages.dev";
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
  headless: true,
  channel: process.platform === "win32" ? "chrome" : undefined,
});
const failures = [],
  assets = new Map(),
  checks = [];
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (
      response.url().startsWith(origin) &&
      ["script", "stylesheet", "font", "image"].includes(
        response.request().resourceType(),
      )
    ) {
      assets.set(response.url(), {
        status: response.status(),
        type: response.request().resourceType(),
      });
      if (response.status() >= 400)
        failures.push(`Asset failed: ${response.url()}`);
    }
  });
  for (const path of routes) {
    const response = await page.goto(origin + path);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.waitForFunction(
      () => !document.title.startsWith("Page not found"),
    );
    const project = content.projects.find((p) => `/work/${p.slug}` === path);
    if (
      project &&
      (await page.getByRole("heading", { level: 1 }).innerText()) !==
        project.name
    )
      throw new Error("Wrong case-study content: " + path);
    await page.evaluate(() => document.fonts.ready);
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode());
    }
    if (response.status() !== 200 || new URL(page.url()).origin !== origin)
      throw new Error(`Bad direct route ${path}`);
    checks.push({ path, status: response.status(), title: await page.title() });
  }
  await page.goto(origin);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  if ((await page.locator("html").getAttribute("data-theme")) !== "light")
    throw new Error("Theme interaction failed");
  if (failures.length) throw new Error(failures.join("\n"));
  const report = {
    verifiedAt: new Date().toISOString(),
    origin,
    routes: checks,
    assetRequests: assets.size,
    fonts: [...assets].filter(([, a]) => a.type === "font").length,
    assetFailures: 0,
    runtimeErrors: 0,
    themeSwitch: "passed",
    backendConnectivity: "not established by this static check",
  };
  await writeFile(
    "../docs/reports/cloudflare-public-static.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
