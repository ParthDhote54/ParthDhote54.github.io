import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
const out = process.env.REVIEW_DIR || "../docs/reports/screenshots";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
  headless: true,
});
const findings = [];
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 1000 },
      reducedMotion: "reduce",
    });
    if (process.env.REVIEW_THEME === "light")
      await context.addInitScript(() => localStorage.setItem("theme", "light"));
    const page = await context.newPage();
    for (const route of [
      "/",
      "/work/reconguard-ai",
      "/work/verifiai",
      "/work/webhook-reliability",
      "/engineering",
      "/coding-journey",
      "/about",
      "/contact",
    ]) {
      await page.goto(
        `${process.env.REVIEW_URL || "http://127.0.0.1:5173"}${route}`,
      );
      await page.waitForSelector("main h1");
      if (process.env.REVIEW_THEME === "light")
        await page.waitForFunction(
          () => document.documentElement.dataset.theme === "light",
        );
      if (route === "/contact")
        await page.waitForFunction(() => {
          const button = document.querySelector('form button[type="submit"]');
          return button && !button.disabled;
        });
      await page.evaluate(() => document.fonts.ready);
      for (const img of await page.locator("main img").all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((el) => el.decode().catch(() => {}));
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `${out}/${route === "/" ? "home" : route.replaceAll("/", "-").slice(1)}-${width}.png`,
        fullPage: true,
      });
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      findings.push({
        route,
        width,
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        violations: scan.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.map((n) => n.target),
        })),
      });
    }
    await context.close();
  }
  await writeFile(
    `${out}/../accessibility.json`,
    JSON.stringify(findings, null, 2),
  );
  console.log(
    JSON.stringify(
      findings.map((f) => ({
        route: f.route,
        width: f.width,
        overflow: f.overflow,
        violations: f.violations.length,
      })),
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
