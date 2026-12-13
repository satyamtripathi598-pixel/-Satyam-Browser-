# Universal Web Portal V2

A static HTML/CSS/JavaScript dashboard with an optional, restricted Cloudflare Worker proxy starter.

## What's included
- `index.html`: mobile-friendly dashboard, search, categories and local bookmarks.
- `worker.js`: optional GET/HEAD-only reverse proxy with a fixed upstream allowlist.
- `README.md`: setup and deployment notes.

## 1. Publish the dashboard for free with GitHub Pages
1. Create a GitHub repository, for example `universal-web-portal`.
2. Upload `index.html` to the repository root.
3. In **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save and wait for GitHub Pages to publish the site.

The dashboard works without the proxy. Its search opens results in a new tab, and bookmarks are stored in the current browser's local storage.

## 2. Optional: deploy the proxy starter on Cloudflare Workers
Only proxy domains you own or are explicitly authorized to proxy. This example is not intended to bypass school filtering or website access controls.

1. Create a Cloudflare account and open **Workers & Pages**.
2. Create a Worker.
3. Replace its starter code with `worker.js`.
4. Edit the `SITES` object near the top. Replace `https://www.example.com` with a domain you own or have written permission to proxy. Keep the key (e.g. `my-site`) simple.
5. Deploy the Worker.
6. Test `https://YOUR-WORKER.workers.dev/health`.
7. Open `https://YOUR-WORKER.workers.dev/p/my-site/`.

The worker only accepts GET and HEAD requests and does not forward browser cookies or authentication. It rewrites common same-origin HTML links, forms and asset URLs. It is a limited starter, not a general-purpose compatibility layer.

## 3. Important limitations
- Do not add Instagram, Facebook, YouTube or other third-party domains unless you have explicit permission to proxy them. Use official embeds/APIs where available.
- Login, account sessions, POST forms, streaming/video, complex JavaScript apps, WebSockets, service workers, CSP-dependent features and cross-origin assets may not work.
- Some upstream websites prohibit proxying in their terms or technical policies. Check permission and terms before deployment.
- A proxy does not override school network controls, managed-browser policies, or institutional rules. Use only approved access methods.
- Never use a public proxy to collect passwords, cookies, personal data, or bypass authentication.

## Local test
Open `index.html` in a browser. For proxy tests, deploy `worker.js` first; a local static file cannot run the Worker backend.
