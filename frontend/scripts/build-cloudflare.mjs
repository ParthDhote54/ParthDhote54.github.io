import { spawnSync } from "node:child_process";
import { writeFile, rm } from "node:fs/promises";
import { publicOrigin, cloudflareHeaders } from "./cloudflare-config.mjs";

const site = publicOrigin(process.env.SITE_URL, "SITE_URL");
const api = publicOrigin(process.env.VITE_API_BASE_URL, "VITE_API_BASE_URL");
if (api === site)
  throw new Error(
    "The Render API origin must differ from the static frontend origin.",
  );
const env = { ...process.env, SITE_URL: site, VITE_API_BASE_URL: api };
const result = spawnSync(
  process.execPath,
  [process.env.npm_execpath, "run", "build"],
  { stdio: "inherit", env },
);
if (result.status !== 0) process.exit(result.status ?? 1);
// Preserve the existing GitHub Pages build. Only this target removes its 404 workaround.
await rm("dist/404.html", { force: true });
await writeFile("dist/_headers", cloudflareHeaders(api));
// Without a top-level 404.html, Pages serves its native SPA fallback.
// A catch-all rewrite would conflict with Workers' HTML canonicalization.
await rm("dist/_redirects", { force: true });
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
);
const audit = spawnSync(process.execPath, ["scripts/audit-public.mjs"], {
  stdio: "inherit",
  env,
});
process.exit(audit.status ?? 1);
