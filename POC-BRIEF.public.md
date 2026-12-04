# Portfolio MVP — public brief

Interactive portfolio for a Tech VA and automation specialist: a public shell plus three synthetic, human-in-the-loop demos and downloadable automation blueprints. All demo data is synthetic. The live public projects on the home page (TulongPH and Barangay Connect) are independent civic work and are shown as they are.

This file is the committed-safe brief. It has no machine paths, no private project or persona names, and no internal checklists.

## Guardrails

- Live demo: [https://portfolio-eight-jade-f3hwfbtloj.vercel.app](https://portfolio-eight-jade-f3hwfbtloj.vercel.app) (Vercel production, verified 4 Dec 2026).
- Demos store state in the browser (`localStorage`) and fall back to the seed if the stored shape is invalid.
- Each demo is badged **Demo Data** and has **Reset Demo**.
- Blueprints use example.com placeholders and contain no credentials. n8n and Make files are structurally validated offline and are **not import-tested**. SQL files are parsed only, never executed against a database.

## Site shell

- Home page: services, flagship work, live demos, terms, and a footer with public contact links.
- Contact (the owner’s own public details, used on instruction): email `markhersonhuelgas@gmail.com`, WhatsApp and Viber for local clients on `+63 926 735 7919` (the Viber link is labelled “Viber app required”), plus GitHub and TulongPH.
- TulongPH launch thread: “Launch thread reached 464K+ views and 12.8K likes on Threads, organic with no paid promotion,” with a cropped Post insights image.
- Barangay Connect keeps its Live Production badge.
- The public origin (`SITE_URL`) is read from `NEXT_PUBLIC_SITE_URL`, then `https://${VERCEL_PROJECT_PRODUCTION_URL}`, then `http://localhost:3000`. It is used for metadata, robots.txt and the sitemap.

## Demos

1. **Ops & AI Automation Simulator** (`/demos/ops-automation-demo`) — site-visit quote, payment retry and digest, plus n8n, Make and SQL blueprints.
2. **Booking & Multi-Branch Storefront MVP** (`/demos/booking-storefront-mvp`) — bookings with a calendar file and reminders, a three-branch store and cart, a mock CMS, plus blueprints.
3. **Agency Workflow Showcase** (`/demos/agency-workflow-showcase`) — a hub-and-spoke agent team (Coordinator plus specialist roles and a human approver), a permission matrix, three runnable workflows that pause at an approval gate (approve, edit or cancel), an audit log, hard guardrails, and a reusable team blueprint plus an n8n approval-gate pattern.

The home hero stat is “3 interactive demos.” Each card has a **Launch Demo** link.

## Redaction (demo 3)

Common emails, phone numbers, links and tokens are redacted before a draft is stored or downloaded. The pass covers `scheme://` URLs, bare domains, obfuscated addresses, landlines, IPv4, `%2B`-encoded and leftover-63 phone prefixes, and common token shapes. It is best-effort, not a guarantee. The output card counts both the edit pass and the final pass.

## Commands

```
npm ci
npm run lint
npx tsc --noEmit
npm run build
npm run validate:blueprints
npm run validate:booking-blueprints
npm run validate:agency-blueprints
npm run validate:redaction
```

Preview with a short-lived `npm run start -- -p 3099` (or any free port) and stop that process when finished. Check `/`, the three demo routes, `/robots.txt`, `/sitemap.xml`, every file under `/blueprints/`, and the Threads proof image.

## Flags

- A workflow run that is still in flight is not resumed after a reload; the audit log, outputs and run count persist.
- n8n and Make blueprints are not import-tested.
- Older demos still use obviously synthetic identifiers and `@example.com` addresses in their sample data.
