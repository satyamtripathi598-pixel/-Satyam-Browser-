/*
 * Universal Web Portal V2 — Cloudflare Worker
 *
 * IMPORTANT:
 * - Replace the example hostnames below with domains you own or are
 *   explicitly authorized to proxy.
 * - This starter is for public/read-only site content. Do not use it to
 *   collect credentials, bypass access controls, or proxy sites without
 *   permission.
 * - Route: https://YOUR-WORKER.workers.dev/p/<site-key>/<path>
 */
const SITES = {
  // Replace these examples with your own authorized upstreams.
  "my-site": "https://www.example.com",
  // "docs": "https://docs.your-domain.example",
};

const ALLOWED_METHODS = new Set(["GET", "HEAD"]);

function response(text, status = 200, type = "text/plain; charset=utf-8") {
  return new Response(text, { status, headers: { "content-type": type, "x-content-type-options": "nosniff" } });
}

function safePath(path) {
  // Prevent encoded traversal and control characters in the upstream path.
  let decoded;
  try { decoded = decodeURIComponent(path); } catch { return null; }
  if (decoded.includes("..") || /[\u0000-\u001f\\]/.test(decoded)) return null;
  return path;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "/health") {
      return response("Universal Web Portal proxy is running. Configure an allowlisted site and visit /p/<site-key>/", 200);
    }

    if (!ALLOWED_METHODS.has(request.method)) {
      return response("Only GET and HEAD are enabled in this starter proxy.", 405);
    }

    const match = url.pathname.match(/^\/p\/([a-z0-9-]+)(\/.*)?$/i);
    if (!match) return response("Use /p/<site-key>/<path>", 404);

    const key = match[1];
    const upstreamOrigin = SITES[key];
    if (!upstreamOrigin) return response("This site is not in the proxy allowlist.", 403);

    const tail = match[2] || "/";
    if (!safePath(tail)) return response("Invalid path.", 400);

    const upstream = new URL(upstreamOrigin);
    const target = new URL(tail + url.search, upstream.origin);

    // Fixed origin from the allowlist; incoming requests cannot choose a host.
    const headers = new Headers();
    const accept = request.headers.get("accept");
    if (accept) headers.set("accept", accept);
    const language = request.headers.get("accept-language");
    if (language) headers.set("accept-language", language);
    headers.set("user-agent", "UniversalWebPortal-AuthorizedProxy/1.0");

    let upstreamResponse;
    try {
      upstreamResponse = await fetch(target.toString(), {
        method: request.method,
        headers,
        redirect: "manual"
      });
    } catch {
      return response("Could not reach the configured upstream website.", 502);
    }

    const outHeaders = new Headers(upstreamResponse.headers);
    outHeaders.delete("set-cookie");
    outHeaders.delete("content-security-policy");
    outHeaders.delete("content-security-policy-report-only");
    outHeaders.delete("x-frame-options");

    // Keep same-upstream redirects inside this proxy route.
    const location = upstreamResponse.headers.get("location");
    if (location) {
      try {
        const redirectUrl = new URL(location, target);
        if (redirectUrl.origin === upstream.origin) {
          const suffix = redirectUrl.pathname + redirectUrl.search + redirectUrl.hash;
          outHeaders.set("location", `/p/${key}${suffix}`);
        } else {
          // Do not transparently proxy a redirect to a different host.
          outHeaders.set("location", redirectUrl.toString());
        }
      } catch { /* leave original Location if it cannot be parsed */ }
    }

    const contentType = outHeaders.get("content-type") || "";
    let body = upstreamResponse.body;

    // Rewrite same-origin links and asset references in HTML so navigation
    // remains under /p/<site-key>/. External hosts are left unchanged.
    if (body && contentType.includes("text/html") && request.method !== "HEAD") {
      const rewriter = new HTMLRewriter()
        .on("a[href]", new URLAttributeRewriter("href", upstream.origin, key))
        .on("form[action]", new URLAttributeRewriter("action", upstream.origin, key))
        .on("img[src]", new URLAttributeRewriter("src", upstream.origin, key))
        .on("script[src]", new URLAttributeRewriter("src", upstream.origin, key))
        .on("link[href]", new URLAttributeRewriter("href", upstream.origin, key))
        .on("iframe[src]", new URLAttributeRewriter("src", upstream.origin, key));
      return rewriter.transform(new Response(body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: outHeaders
      }));
    }

    return new Response(body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: outHeaders
    });
  }
};

class URLAttributeRewriter {
  constructor(attribute, origin, key) {
    this.attribute = attribute;
    this.origin = origin;
    this.key = key;
  }
  element(element) {
    const raw = element.getAttribute(this.attribute);
    if (!raw || raw.startsWith("#") || /^(data:|mailto:|tel:|javascript:)/i.test(raw)) return;
    try {
      const parsed = new URL(raw, this.origin);
      if (parsed.origin === this.origin) {
        element.setAttribute(this.attribute, `/p/${this.key}${parsed.pathname}${parsed.search}${parsed.hash}`);
      }
    } catch { /* leave malformed or relative special values untouched */ }
  }
}
