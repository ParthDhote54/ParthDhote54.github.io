import { describe, expect, it } from "vitest";
import {
  publicOrigin,
  cloudflareHeaders,
} from "../../scripts/cloudflare-config.mjs";

describe("Cloudflare release boundaries", () => {
  it("requires explicit HTTPS deployment origins and rejects credentials and path injection", () => {
    for (const value of [
      undefined,
      "http://api.example.net",
      "https://user:password@api.example.net",
      "https://api.example.net/path",
      "https://api.example.net?token=secret",
      "https://localhost",
    ]) {
      expect(() => publicOrigin(value, "API")).toThrow();
    }
    expect(publicOrigin("https://portfolio-api.onrender.com/", "API")).toBe(
      "https://portfolio-api.onrender.com",
    );
  });
  it("allows only the explicit backend in connect-src and keeps credentials out of CSP", () => {
    const headers = cloudflareHeaders("https://portfolio-api.onrender.com");
    expect(headers).toContain(
      "connect-src 'self' https://portfolio-api.onrender.com;",
    );
    expect(headers).not.toContain("https://*.onrender.com");
    expect(headers).toContain("frame-ancestors 'none'");
  });
});
