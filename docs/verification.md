# v1.9 release verification — 2026-12-16

## Verified
- `npm test`: 14 passing tests, including role restrictions, session handling, stock transactions, server-calculated discounts, material estimator, protected model download, review moderation, shipping/outbox permissions, Stripe sandbox verification, PayPal sandbox creation/capture, and cross-origin rejection. Provider tests use mocked network responses; no real or sandbox service accounts were accessed.
- `npm run build:preview`: production Next.js build and portable local preview successfully rebuilt.
- Chromium (headless software WebGL): loaded six product cards; rendered a real 3D canvas; applied WELCOME10 and confirmed a $51.05 total for one lamp; submitted an unpaid order; calculated a quote, uploaded an STL, signed into admin; opened analytics, generated an HQ brief, visited shipping, notifications, reviews, discounts, quotes, products, and orders. Zero uncaught page errors. 390px mobile viewport had no horizontal overflow.
- `npm audit --omit=dev --json`: zero reported dependency vulnerabilities at the time of this check. Advisory results are not a guarantee of security.
- Lazy-loaded Three.js viewer, capped device pixel ratio, on-demand rendering, lazy product images. Local production build succeeded. Preview static assets approximately 1.7 MB uncompressed; catalog image assets approximately 1.9 MB. No independent load testing, Lighthouse score, or accessibility certification claimed.
- HTTP request byte limits, validated extension and basic format, private attachment storage, admin-only download, prepared statements, scrypt hashes, expiring server sessions, same-site cookies, origin check, rate limiting and restrictive response headers.

## Residual risks / release gates
- Payments are sandbox-only by design. Stripe checks payment status, amount, currency, reference, and test mode; PayPal sandbox capture checks amount/reference. Real external credentials, hosted redirect and provider-side confirmation need testing. Checkout uses explicit return/verify, not automated webhook reconciliation; a browser close or interrupted redirect may leave a pending request. Admin should reconcile provider records and release reserved stock only after confirming no payment. No live refunds, taxes, carrier label purchase or external fulfillment. Never change sandbox endpoints to live without a separate payment lifecycle implementation/security review.
- Uploads are quarantined in SQLite, never executed or extracted. Signature checks are not full model validation or malware scanning. Treat downloads as untrusted; scan and inspect in an isolated workflow before opening/slicing. Set per-user storage quotas and add stronger model parsing before public launch.
- Shipping is manual tracking; no carrier account or actual labels. Email remains queued unless explicitly enabled and sent by admin using verified Resend credentials. Validate sender/domain, privacy and delivery process before enabling.
- HQ integration is owner-approved brief export/copy with an optional source patch for the separate HQ project; no remote synchronization or deployment changes. Patch targets the exact prior HQ source, not an independently tested modified HQ application.
- No public deployment. Add HTTPS, disk encryption, backup/restore, password reset/email verification, anti-abuse controls at reverse proxy, full CSP and accessibility/security/load testing before serving paying customers. Separate payment provider reconciliation, idempotent signed webhooks, inventory hold expiry and tested refunds are production blockers.
- Demo images/pricing and parametric 3D geometries are illustrative; do not represent downloadable manufacturing models or actual stock.


### Public GitHub Pages demo
Built a separate, static Next.js export from the same storefront with an in-memory simulation. Tested at /ash8raf-3d-store/ in Chromium: six product cards and images, WebGL model, WELCOME10 discount, sample request, demo studio account and analytics. No uncaught browser errors. The static export cannot run server APIs or accept real payments. Demo video is a screenshot-based product walkthrough recorded from the local UI.
