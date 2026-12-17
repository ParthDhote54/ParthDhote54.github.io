import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const browser = await chromium.launch({
  headless: true,
  channel: process.platform === "win32" ? "chrome" : undefined,
});
const checks = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/engineering",
      "/coding-journey",
      "/about",
      "/contact",
      "/work/reconguard-ai",
      "/work/verifiai",
      "/work/webhook-reliability",
    ]) {
      await page.goto("http://localhost:8088" + route);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      checks.push({
        width,
        route,
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      });
      if (route === "/" && width === 360) {
        await page.getByRole("button", { name: "Open navigation" }).click();
        checks.push({
          width,
          route,
          menuOpen: true,
          overflow: await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
        });
      }
    }
  }
  await writeFile(
    "../docs/reports/responsive-matrix.json",
    JSON.stringify(checks, null, 2),
  );
  const failures = checks.filter((c) => c.overflow);
  console.log(
    `${checks.length} responsive checks; ${failures.length} overflow failures.`,
  );
  if (failures.length) throw new Error(JSON.stringify(failures));
} finally {
  await browser.close();
}
