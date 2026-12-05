// Small HTTP helpers shared by the API function.

export const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

export function json(status, body, extraHeaders) {
  const h = new Headers({ "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS });
  if (extraHeaders) for (const [k, v] of extraHeaders) k.toLowerCase() === "set-cookie" ? h.append(k, v) : h.set(k, v);
  return new Response(JSON.stringify(body), { status, headers: h });
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

// value null = delete the cookie; maxAgeSeconds null = browser-session cookie (gone when the browser closes).
export function cookie(name, value, maxAgeSeconds) {
  const v = value == null ? "" : encodeURIComponent(value);
  const age = value == null ? "; Max-Age=0" : maxAgeSeconds == null ? "" : `; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`;
  return `${name}=${v}; Path=/api${age}; HttpOnly; Secure; SameSite=Lax`;
}

export async function readJson(req, maxBytes = 16_000) {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Request too large");
  if (!text) return {};
  try {
    const v = JSON.parse(text);
    if (v && typeof v === "object" && !Array.isArray(v)) return v;
  } catch {}
  throw new HttpError(400, "Body must be a JSON object");
}

// Blocks cross-site form posts: state-changing requests must be JSON and,
// when the browser sends an Origin header, come from this site.
export function assertSameSiteWrite(req) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const ct = req.headers.get("content-type") || "";
  if (req.method !== "DELETE" && !ct.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "Send JSON");
  }
  const origin = req.headers.get("origin");
  if (origin) {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    let ok = false;
    try { ok = new URL(origin).host === host; } catch {}
    if (!ok) throw new HttpError(403, "Cross-site request blocked");
  }
}

export const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
