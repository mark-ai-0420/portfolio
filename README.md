# Mark Huelgas — Technical Consultant & Automation Engineer

Consulting and automation portfolio for Mark Huelgas. It shows live apps, interactive demos, and reusable workflow blueprints.

Live site: [https://mhuelgas-portfolio.vercel.app](https://mhuelgas-portfolio.vercel.app)

## Flagship live apps

- [TulongPH](https://tulongph.vercel.app) — A civic crisis-assistance navigator that helps Filipinos navigate medical, educational, social work and financial aid across 18 regions in 6 Philippine languages. Launch thread reached 464K+ views and 12.8K likes on Threads, organic with no paid promotion.
- [Barangay Connect](https://ag-brgy-connect.vercel.app) — A full-stack, backend-powered civic web app for a barangay (local government unit): resident self-service, admin back-office, emergency information and an AI assistant, with role- and jurisdiction-based access.

## Interactive demos

Each demo runs in the browser on the live site.

- [Ops & AI Automation Simulator](https://mhuelgas-portfolio.vercel.app/demos/ops-automation-demo) (/demos/ops-automation-demo) — Turns a site-visit intake into a priced quote, retries failed payments with Slack escalations, and compiles the daily ops digest.
- [Booking & Multi-Branch Storefront MVP](https://mhuelgas-portfolio.vercel.app/demos/booking-storefront-mvp) (/demos/booking-storefront-mvp) — Studio PT booking with automated 24h/2h reminders, a three-branch storefront with cart, and a mock CMS that updates both live.
- [Agency Workflow Showcase](https://mhuelgas-portfolio.vercel.app/demos/agency-workflow-showcase) (/demos/agency-workflow-showcase) — Hub-and-spoke AI agent team with role permissions, best-effort PII redaction, mandatory human approval gates, and full audit logging.

## Blueprints

The n8n, Make, and SQL files in public/blueprints/ are starter blueprints, review before import.

- ops-quote-and-retry-n8n.json
- ops-quote-and-retry-make.json
- ops-automation-schema.sql
- booking-reminders-n8n.json
- booking-reminders-make.json
- booking-storefront-schema.sql
- workflow-approval-n8n.json
- agent-team-blueprint.md

## Stack

Next.js (App Router), TypeScript, and Tailwind CSS. Hosted on Vercel.

## Run locally

    npm ci
    npm run dev

Checks and production build:

    npm run lint
    npm run typecheck
    npm run validate:blueprints
    npm run validate:booking-blueprints
    npm run validate:agency-blueprints
    npm run validate:redaction
    npm run build

## Privacy

The demos use synthetic data only. The agency demo redacts common emails, phone numbers, links, and tokens before a draft is stored or downloaded. Redaction is best-effort, not a guarantee.

## Screenshots

Captured from the live site.

![Home page on desktop](docs/screenshots/home-desktop.png)

![Home page on mobile](docs/screenshots/home-mobile.png)

![Ops demo on mobile](docs/screenshots/ops-demo-mobile.png)
