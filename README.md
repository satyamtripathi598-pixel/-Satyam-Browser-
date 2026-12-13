# Universal Web Portal V3.1

A static website portal with official website links, saved links, and an official YouTube embed viewer where embedding is permitted.

## Files
- `index.html` — portal interface.
- `worker.js` — optional Cloudflare Worker with an approved-domain directory.
- `wrangler.toml` — basic Worker deployment configuration.

## Domains included in the Worker
- YouTube: `youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`, `youtube-nocookie.com` (including `www` aliases)
- Instagram: `instagram.com`, `www.instagram.com`
- Facebook: `facebook.com`, `www.facebook.com`, `m.facebook.com`, `fb.watch`

## Deploy the portal with Cloudflare Pages
1. Create a Cloudflare Pages project.
2. Upload this folder's contents (or connect a Git repository containing them).
3. Use the project root as the build directory. No build command is required for this static page.
4. Open the Pages deployment URL.

## Deploy the Worker
1. Create a Cloudflare Worker and deploy `worker.js`.
2. Configure a route such as `your-pages-domain.example/api/*` to run this Worker, or use an equivalent Pages Functions setup.
3. Test `https://YOUR-DOMAIN/api/health` and `https://YOUR-DOMAIN/api/sites`.
4. If the Worker is hosted on a separate origin, optionally set the Worker variable `PORTAL_ORIGIN` to the exact approved Pages origin (for example `https://your-project.pages.dev`).

## Important behavior
- `/api/sites` returns the official destination URLs, domain aliases, and viewing notes as JSON.
- The Worker does not relay or rewrite third-party website traffic and is not an open proxy.
- YouTube videos can appear through YouTube's official embed player when the video and network permit embedding.
- Instagram and Facebook generally restrict full-site iframe embedding; their official websites or approved embed tools must be used.
- A domain listed here is not a network-access permission. If the school network blocks an approved site, ask the school administrator to allow it.
