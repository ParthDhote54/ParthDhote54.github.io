import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

export async function auditPublic(directory = "dist") {
  const failures = [];
  let count = 0,
    bytes = 0,
    largest = 0;
  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/,
    /\b(?:sk_live_|sk_test_|whsec_)[A-Za-z0-9]{12,}/,
    /(?:postgres(?:ql)?|jdbc:postgresql):\/\/[^\s"'<>]*:[^\s"'<>@]+@/,
    /\bAKIA[0-9A-Z]{16}\b/,
  ];
  async function walk(path) {
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const file = join(path, entry.name);
      if (entry.isSymbolicLink()) {
        failures.push(`${relative(directory, file)}: symlink not allowed`);
        continue;
      }
      if (entry.isDirectory()) {
        if (/^(?:\.git|node_modules|target|\.aws|\.codex)$/.test(entry.name))
          failures.push(`${entry.name}: private/build directory`);
        await walk(file);
        continue;
      }
      const name = relative(directory, file).replaceAll("\\", "/");
      const size = (await stat(file)).size;
      count++;
      bytes += size;
      largest = Math.max(largest, size);
      if (size > 25 * 1024 * 1024)
        failures.push(`${name}: exceeds Cloudflare 25 MiB asset limit`);
      if (
        /(^|\/)(?:\.env(?:\..*)?|.*\.(?:pem|key|p12|pfx|sql|log|zip|jar|map))$/i.test(
          name,
        )
      )
        failures.push(`${name}: prohibited public artifact`);
      if (
        /\.(?:html|js|css|json|md|txt|svg)$/.test(name) ||
        /^_/.test(entry.name)
      ) {
        const text = await readFile(file, "utf8");
        if (secretPatterns.some((pattern) => pattern.test(text)))
          failures.push(`${name}: possible secret (value suppressed)`);
        if (
          /\b(?:DB_PASSWORD|POSTGRES_PASSWORD|CLOUDFLARE_API_TOKEN)\s*[=:]\s*["']?(?!replace|\$\{)[\w/+.-]{12,}/i.test(
            text,
          )
        )
          failures.push(`${name}: possible environment credential`);
      }
    }
  }
  await walk(directory);
  if (count > 20000) failures.push("Exceeds Workers Free 20,000-file limit");
  if (failures.length) throw new Error(failures.join("\n"));
  return {
    files: count,
    totalBytes: bytes,
    largestAssetBytes: largest,
    secretPatternFindings: 0,
    scope:
      "Generated static output; pattern scan is not a full security certification",
  };
}
if (process.argv[1]?.endsWith("audit-public.mjs"))
  console.log(JSON.stringify(await auditPublic(), null, 2));
