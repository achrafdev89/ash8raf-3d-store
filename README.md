# Ash8raf 3D — Maker Store

![Version](https://img.shields.io/badge/version-1.9.0-E12532?style=flat-square) ![JavaScript](https://img.shields.io/badge/JavaScript-ESNext-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Next.js](https://img.shields.io/badge/Next.js-App_Router-black?style=flat-square&logo=next.js) ![Three.js](https://img.shields.io/badge/Three.js-3D-white?style=flat-square&logo=three.js&logoColor=black) ![SQLite](https://img.shields.io/badge/SQLite-database-003B57?style=flat-square&logo=sqlite)

**Created with love by Achraf Chibane.**

**[Interactive portfolio demo](https://achrafdev89.github.io/ash8raf-3d-store/)** · **[28-second video walkthrough](docs/demo.mp4)** · [Technical verification](docs/verification.md)

> GitHub Pages serves an isolated browser-only simulation. All data is fictional, no personal information or card details are required, nothing is sent to a backend, and reloading resets demo requests. Real local server features are available through the full-stack source.

A full-stack, branded e-commerce sandbox prototype (v1.9) for an independent 3D printing studio. Original Ash8raf 3D red/charcoal mascot artwork is combined with sample concept product photography, responsive product cards, a shopping bag, a persisted order-request workflow, and a Studio administration dashboard.

![Store walkthrough](docs/demo.gif)

## Screenshots

| Storefront | 360° product viewer |
| --- | --- |
| ![Storefront](docs/storefront.png) | ![3D preview](docs/model-viewer.png) |
| **Shopping bag & discounts** | **Studio analytics** |
| ![Shopping bag](docs/cart.png) | ![Analytics](docs/analytics.png) |

[Shopping bag](docs/cart.png) · [Studio dashboard](docs/admin.png) · [Mobile storefront](docs/mobile.png)

## Features

- Responsive storefront, category filtering, search, sorting, saved products and product configurator.
- Persistent browser cart, finish selection, personalization and quantity limits.
- Server-calculated prices, inventory validation and atomic stock reservation.
- Customer accounts: registration, password hashing, server-side sessions and request history.
- Guest order requests and private tracking tokens.
- Custom-print quote requests.
- Admin-only product creation/editing, product visibility, stock, order status and quote management.
- Cancellations restore reserved inventory. Orders are unpaid requests, not purchases.
- Original red, charcoal and cream visual branding.

## Stack

JavaScript (no TypeScript), Next.js App Router, React, CSS, Lucide icons, Node.js built-in SQLite, REST-style JSON route handlers, and Node's testing framework. SQLite was chosen for an easily runnable local prototype without a remote database or service credentials.

## Run the local preview

Requires Node.js 22.13+ (Node 24 recommended). Clone the repository, open the folder and run:

```bash
npm ci
npm run build:preview
npm run preview
```

Open http://127.0.0.1:3000. The build generates a precompiled storefront served with the same SQLite API. It binds exclusively to loopback. Use `PORT` to change the port. After editing frontend source, rebuild the preview using `npm run build:preview` following dependency installation. The preview is for local demonstration, not hosting.

## Run locally (development)

Requires Node.js 22.13+ (Node 24 recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database and six sample products are initialized automatically. All data stays on the local server. See `.env.example` for optional configuration.

For production-style local testing, build then start with `COOKIE_SECURE=false` in your local environment **only on localhost HTTP**:

```bash
npm run build
npm start
```

For HTTPS production, keep secure cookies enabled (the default in production).

## Admin setup

Copy `.env.example` to `.env`; supply your own unique admin email and password of 10+ characters (a password manager is recommended). Do not commit `.env`.

```bash
npm run admin:create
```

Sign in through the customer account dialog using that administrator account, then select "Admin dashboard" from the footer or account dialog. No default admin credentials are embedded. The admin supports editing existing and new products with catalog images, viewing requests, and changing statuses.

## Testing

```bash
npm test
npm run build
```

The automated tests exercise seeded products, registration role enforcement, password validation, sessions, authorized and unauthorized API access, server-side price computation, shipping, atomic inventory reservations, cancellation, tracking, quotes and product validation. Browser and HTTP smoke checks are described in `docs/verification.md`.

## Demonstration vs. a production business

All catalog items, prices, materials, sizes, stock quantities and generated concept images are illustrative. Replace these with actual photos, accurate product information, real stock and your approved prices before advertising goods. The cart and order-request workflow are functional; **no live card payment, real shipping label, tax calculation or automatic fulfillment service is enabled**. Stripe and PayPal sandbox adapters and an optional manually triggered email adapter require configuration. Quotes and orders are stored in the database; notification emails remain queued unless configured and explicitly sent. Use synthetic customer data in a public demonstration.

Before accepting paying customers, extend sandbox-hosted checkout with live payment provisioning, signed webhooks, tested refunds and reconciliation, shipping and tax services, privacy/return policies, transactional email, backups and persistent storage. Add robust distributed abuse prevention, verified email/password recovery, security/a11y reviews, and real business configuration. Deploy only with HTTPS, persistent SQLite disk and restricted filesystem permissions; consider PostgreSQL for multi-instance hosting. GitHub Pages cannot run the Next.js API or database. Do not deploy as a live transactional store until these items are completed.

## Asset provenance

The original mascot artwork is from the owner's Ash8raf 3D social kit. Six WebP catalog images are concept visuals extracted from a generated 3 × 2 product photography contact sheet. Prompt: premium studio photography of black/red ribbed lamp, articulated fantasy dragon, geometric controller stand, custom keychains, ivory photo lamp, and hex desk organizer. Built-in image generation was used. Catalog pricing and specifications are sample data, not verified products.

## Repository structure

- `app/page.js`: customer storefront and admin UI.
- `app/globals.css`: responsive design system.
- `app/api/[...path]/route.js`: Next.js route adapter.
- `lib/api.js`: shared authenticated and guest APIs.
- `scripts/preview.js`: portable loopback-only preview using the same APIs.
- `demo/api.js`: isolated public demo with synthetic session data.
- `docs/`: prebuilt GitHub Pages static site, screenshots and walkthrough media.
- `lib/db.js`: SQLite storage, sessions and order transactions.
- `lib/catalog.js`: seed catalog and formatting.
- `scripts/create-admin.js`: local admin provisioning.
- `tests/`: automated domain checks.
- `public/images/`: local catalog visuals and brand artwork.


## v1.9 — consolidated roadmap update

| Roadmap | Implementation |
| --- | --- |
| v1.1 | Hosted Stripe test Checkout and PayPal sandbox creation/capture; server-side verification; credentials required |
| v1.2 | Lazy-loaded, interactive Three.js concept models with orbit, zoom, color and rotation controls |
| v1.3 | Private STL/3MF quote attachments (5 MiB maximum), admin download |
| v1.4 | Server-side sample material, machine, labor and markup estimator |
| v1.5 | Privacy-minimized HQ project brief, JSON export and optional HQ importer patch |
| v1.6 | Manual carrier tracking and persistent email outbox; optional admin-triggered Resend |
| v1.7 | Verified completed-order reviews, moderation, coupon administration and server-calculated discount |
| v1.8 | Requested-order value, sandbox payments, average, request trend, unit rankings and low stock |
| v1.9 | 14 tests, production build, Chromium desktop/mobile smoke, dependency audit, HTTP hardening and documented launch gates |

### New screenshots
[3D product viewer](docs/model-viewer.png) · [Custom quote and estimator](docs/custom-quote.png) · [Analytics](docs/analytics.png) · [HQ handoff](docs/hq-handoff.png)

See [configuration](docs/integrations.md), [verification and remaining launch gates](docs/verification.md), and [HQ bridge](integrations/README.md). Do not use this sandbox release for real payment or physical order fulfillment.

## GitHub Pages

Configure **Settings → Pages → Deploy from a branch → main → /docs**. The prebuilt site includes a .nojekyll file and is scoped to the repository path. Rebuild after frontend changes with `npm ci && npm run build:pages`. The static demo is not an actual retail site; no payment, email, file attachment or account authentication is performed. To try the dashboard, open Account → Sign in (demo uses a fixed fictional user), then Open admin dashboard.
