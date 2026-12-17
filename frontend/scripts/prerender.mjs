import { chromium } from "@playwright/test";
import { preview } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const content = JSON.parse(await readFile("../content/portfolio.json", "utf8"));
const routes = [
  "/",
  "/engineering",
  "/coding-journey",
  "/about",
  "/contact",
  ...content.projects.map((p) => `/work/${p.slug}`),
];
const server = await preview({ preview: { port: 4175, host: "127.0.0.1" } });
const browser = await chromium.launch({
  headless: true,
  channel: process.platform === "win32" ? "chrome" : undefined,
});
try {
  const page = await browser.newPage();
  // Build from the dated verified snapshot; no running API or external service is required.
  await page.route("**/api/v1/open-source", (route) =>
    route.fulfill({ json: content.opensource }),
  );
  await page.route("**/api/v1/resume", (route) =>
    route.fulfill({
      json: {
        available: !!content.profile.resume,
        downloadUrl: content.profile.resume?.downloadUrl || "",
      },
    }),
  );
  for (const route of routes) {
    await page.goto(`http://127.0.0.1:4175${route}`);
    await page.waitForSelector("main h1");
    await page.waitForTimeout(600);
    // Static form controls stay inert until React attaches its validation and submission handlers.
    // The native POST method also prevents contact details ever falling into a GET query string.
    await page.evaluate(() => {
      for (const control of document.querySelectorAll(
        "form input, form textarea, form button",
      )) {
        control.disabled = true;
      }
    });
    let html = await page.content();
    html = html.replace(
      /<script type="module"[^>]*src="\/assets\//g,
      '<script type="module" crossorigin src="/assets/',
    );
    const origin = process.env.SITE_URL;
    if (origin) {
      const url = new URL(route, origin).href;
      html = html
        .replace(/<link rel="canonical"[^>]*\/?>/g, "")
        .replace(/<meta property="og:url"[^>]*\/?>/g, "");
      html = html.replace(
        'content="/social.png"',
        `content="${new URL("/social.png", origin).href}"`,
      );
      html = html.replace(
        "</head>",
        `<link rel="canonical" href="${url}"/><meta property="og:url" content="${url}"/></head>`,
      );
    }
    const dir = `dist${route === "/" ? "" : route}`;
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}/index.html`, html);
  }
  await writeFile("dist/404.html", await readFile("dist/index.html", "utf8"));
  if (process.env.SITE_URL) {
    await writeFile(
      "dist/sitemap.xml",
      `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((r) => `<url><loc>${new URL(r, process.env.SITE_URL).href}</loc></url>`).join("")}</urlset>`,
    );
  }
  console.log(
    `Prerendered ${routes.length} routes. Set SITE_URL to generate domain-specific canonical URLs and sitemap.`,
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
