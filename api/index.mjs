// Vercel entry point for the Swipit API. vercel.json rewrites /api/<path> to
// /api?__path=<path>; this adapter restores the original URL and hands the request
// to the same handler the site used on Netlify (netlify/functions/api.mjs).
import handler from "../netlify/functions/api.mjs";

export const config = { maxDuration: 30 };

async function run(request) {
  const url = new URL(request.url);
  const p = url.searchParams.get("__path");
  if (p !== null) {
    url.searchParams.delete("__path");
    url.pathname = "/api/" + p.replace(/^\/+/, "");
    const hasBody = !["GET", "HEAD"].includes(request.method);
    request = new Request(url, { method: request.method, headers: request.headers, body: hasBody ? await request.arrayBuffer() : undefined });
  }
  return handler(request);
}

export const GET = run;
export const POST = run;
export const PUT = run;
export const DELETE = run;
