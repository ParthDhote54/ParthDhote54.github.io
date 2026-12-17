export function publicOrigin(value, name) {
  if (!value)
    throw new Error(`${name} is required for a Cloudflare release build.`);
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error(
      `${name} must be a public HTTPS origin without credentials, path, query or fragment.`,
    );
  }
  if (/^(localhost|127\.|0\.|\[|.*\.example$)/.test(url.hostname))
    throw new Error(`${name} must use the actual public deployment hostname.`);
  return url.origin;
}

export function cloudflareHeaders(apiOrigin) {
  return `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' ${apiOrigin}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action ${apiOrigin}
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/resume/Parth-Dhote-Resume.pdf
  Content-Disposition: attachment; filename="Parth-Dhote-Resume.pdf"
`;
}
