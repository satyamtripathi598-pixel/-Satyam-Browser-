/*
 * Universal Web Portal V3 — Cloudflare Worker
 *
 * Provides an explicit directory of approved official destinations.
 * It does NOT fetch, relay, rewrite, or proxy third-party pages. This keeps
 * the Worker from becoming an open proxy or a way around school network rules.
 *
 * Routes:
 *   GET /api/health  -> deployment status
 *   GET /api/sites   -> official domains and supported viewing methods
 */
const SITES = [
  {
    id: "youtube",
    name: "YouTube",
    url: "https://www.youtube.com/",
    domains: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be", "youtube-nocookie.com", "www.youtube-nocookie.com"],
    viewing: "official-embed-when-permitted",
    note: "Only YouTube's official embed player is supported; some videos disable embedding."
  },
  {
    id: "instagram",
    name: "Instagram",
    url: "https://www.instagram.com/",
    domains: ["instagram.com", "www.instagram.com"],
    viewing: "official-site-or-permitted-embed",
    note: "Full-site iframe embedding is generally restricted by Instagram."
  },
  {
    id: "facebook",
    name: "Facebook",
    url: "https://www.facebook.com/",
    domains: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"],
    viewing: "official-site-or-permitted-embed",
    note: "Full-site iframe embedding is generally restricted by Facebook."
  }
];

function json(data, status = 200, request = null, env = {}) {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  };
  // Same-origin Pages + Worker deployments need no CORS header. If a separate
  // approved portal origin is used, set PORTAL_ORIGIN in Worker variables.
  const origin = request?.headers.get("Origin");
  const allowedOrigin = env.PORTAL_ORIGIN;
  if (origin && allowedOrigin && origin === allowedOrigin) {
    headers["access-control-allow-origin"] = allowedOrigin;
    headers["vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ ok: false, message: "Method not allowed" }, 405, request, env);
    }

    if (url.pathname === "/" || url.pathname === "/health" || url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "Universal Web Portal",
        version: "3.1",
        mode: "approved-domain-directory",
        proxyingThirdPartySites: false
      }, 200, request, env);
    }

    if (url.pathname === "/api/sites") {
      return json({
        ok: true,
        sites: SITES,
        note: "This is a domain directory, not a proxy. Network access remains subject to school policy and each website's own embedding rules."
      }, 200, request, env);
    }

    return json({ ok: false, message: "Not found" }, 404, request, env);
  }
};
