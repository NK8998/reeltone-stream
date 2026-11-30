import "server-only";

function origin(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol) && url.href === url.origin + "/") return url;
  } catch { /* An invalid setting leaves authentication unavailable. */ }
}

export function streamOrigin(requestUrl: URL) {
  return origin(process.env.STREAM_ORIGIN) ?? new URL(requestUrl.origin);
}

export function authConfig() {
  const external = origin(process.env.STREAM_ORIGIN);
  const issuer = origin(process.env.STREAM_AUTH_ISSUER);
  const internalIssuer = origin(process.env.STREAM_AUTH_INTERNAL_URL || process.env.STREAM_AUTH_ISSUER);
  const clientId = process.env.STREAM_OIDC_CLIENT_ID;
  const clientSecret = process.env.STREAM_OIDC_CLIENT_SECRET;
  const secret = process.env.STREAM_SESSION_SECRET;
  return external && issuer && internalIssuer && clientId && clientSecret && secret && Buffer.byteLength(secret) >= 32
    ? { origin: external, issuer, internalIssuer, clientId, clientSecret, secret }
    : undefined;
}

export function returnPath(value: string | null, fallback = "/settings") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (Array.from(value).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return fallback;
  const target = new URL(value, "http://stream.local");
  if (!/^\/(?:settings|movies|tv-shows|documentaries|search|my-list|collections\/[\w-]+)?$/.test(target.pathname)) return fallback;
  return target.pathname + target.search;
}
