export const PROFILE = {
  name: "Mark Huelgas",
  title: "Technical Consultant & Automation Engineer",
  headline: "Turn messy operations into reliable web apps & automations.",
  subhead:
    "I scope, build, and automate internal tools, AI workflows, and client portals for lean teams. You see a working prototype before full build spend.",
  background:
    "Senior Technical Architect with deep enterprise cloud and distributed data systems experience. I bring the same habits directly to independent consulting and automation work: clear scoping, calm troubleshooting, written docs, and working prototypes.",
  base: "Asia/Manila (UTC+8)",
  regions: "APAC, AU & EMEA direct clients",
  engagementSummary: "Fixed-scope sprints, technical audits & advisory retainers",
  github: "https://github.com/mark-ai-0420",
  tulongLive: "https://tulongph.vercel.app/",
  hapLive: "https://hap-installments.vercel.app",
};

/** Mark's own public contact details, added on his instruction. Not synthetic demo data. */
export const CONTACT = {
  email: "markhersonhuelgas@gmail.com",
  emailHref: "mailto:markhersonhuelgas@gmail.com",
  phoneDisplay: "+63 926 735 7919",
  whatsapp: "https://wa.me/639267357919",
  viber: "viber://chat?number=%2B639267357919",
};

export const CREDENTIALS = [
  { label: "Senior Tech Architect", org: "Enterprise Cloud & Data" },
  { label: "Independent Builder", org: "Selected Scoped Work" },
  { label: "464K+ Organic Launch", org: "TulongPH" },
  { label: "3 Live Simulators", org: "8 Starter Blueprints" },
];

export interface ProjectPlaybook {
  id: string;
  tag: string;
  title: string;
  problem: string;
  solution: string;
  deliverables: string;
  timeline: string;
  proofLabel: string;
  proofHref: string;
}

export const PROJECT_PLAYBOOKS: ProjectPlaybook[] = [
  {
    id: "ops-automation",
    tag: "Automation",
    title: "Ops, Quoting & Payment Follow-Up Automation",
    problem:
      "Manual intake forms, slow quote turnaround, missed payment retries, and end-of-day updates scattered across spreadsheets and chat.",
    solution:
      "Automated pipelines built in n8n, Make, or Zapier with webhook validation, retry logic, escalation alerts, and clean daily summaries.",
    deliverables: "Working workflow, error handling, runbook docs, and handover walkthrough.",
    timeline: "1–2 weeks",
    proofLabel: "Try Ops & AI Automation Simulator",
    proofHref: "/demos/ops-automation-demo",
  },
  {
    id: "ai-workflows",
    tag: "AI & Agents",
    title: "Human-in-the-Loop AI Agents & Engineering Workflows",
    problem:
      "Teams want AI to draft quotes, triage requests, or speed up coding, but cannot risk unreviewed actions or leaked client data.",
    solution:
      "Approval-gated AI workflows, role/permission matrices, PII redaction steps, and structured multi-agent harnesses built with audit logs.",
    deliverables: "Workflow spec, guardrails, approval gates, and audit-ready templates.",
    timeline: "1–3 weeks",
    proofLabel: "Explore Agency Workflow Showcase",
    proofHref: "/demos/agency-workflow-showcase",
  },
  {
    id: "architecture-audit",
    tag: "Consulting",
    title: "Architecture Audit, Stack Selection & Rapid POCs",
    problem:
      "Founders and ops leads risk overspending on the wrong SaaS stack, database schema, or custom build before validating the core flow.",
    solution:
      "Hands-on technical review, data-flow mapping, build-vs-buy guidance, and clickable proofs of concept you can test with real stakeholders.",
    deliverables: "Written audit, architecture recommendation, risk checklist, and build plan.",
    timeline: "3–7 days",
    proofLabel: "Inspect live production systems",
    proofHref: "#flagships",
  },
  {
    id: "portals-calculators",
    tag: "Web Apps",
    title: "Client Portals, Calculators & Multi-Branch Storefronts",
    problem:
      "Off-the-shelf templates fail when you need interactive pricing logic, branch-aware inventory, offline privacy, or role-based admin tools.",
    solution:
      "Mobile-first Next.js and Supabase apps tailored to your workflow, delivered with documented schemas and clean handoff.",
    deliverables: "Production web app, source code ownership, deployment, and documentation.",
    timeline: "2–4 weeks",
    proofLabel: "See HAP Installments live",
    proofHref: "#hap-installments",
  },
];

export const CONSULTING_PROCESS = [
  {
    step: "01",
    title: "Discovery & Stack Audit",
    body: "We map your current bottleneck, tools, and edge cases in one working session and agree on what to automate or fix first.",
  },
  {
    step: "02",
    title: "Written Scope & Plan",
    body: "You get a clear written scope, recommended architecture, timeline, and fixed-scope or milestone quote before build starts.",
  },
  {
    step: "03",
    title: "Prototype & Build",
    body: "Working prototypes early, followed by clean implementation with validation, retries, alerts, and approval gates.",
  },
  {
    step: "04",
    title: "Docs & Clean Handover",
    body: "You own the code, schemas, and blueprints—complete with concise runbooks so your team isn't locked in.",
  },
];

export const ENGAGEMENT_TIERS = [
  {
    scopeId: "audit",
    recommended: true,
    title: "Technical Audit & Build Plan",
    bestFor: "Best first step",
    scope: "Stack review, workflow mapping, risk notes, and a prioritized implementation roadmap.",
    cadence: "Fixed-scope · 3–7 days",
  },
  {
    scopeId: "automation",
    recommended: false,
    title: "Automation & AI Sprint",
    bestFor: "High-ROI ops wins",
    scope: "End-to-end n8n, Make, Zapier, or human-in-the-loop AI workflows with error alerts and documentation.",
    cadence: "Fixed-scope · 1–2 weeks",
  },
  {
    scopeId: "web-app",
    recommended: false,
    title: "MVP / Internal Tool Build",
    bestFor: "Custom workflows",
    scope: "Production web apps, portals, interactive calculators, booking flows, or multi-branch dashboards.",
    cadence: "Milestone-based · 2–4 weeks",
  },
  {
    scopeId: "retainer",
    recommended: false,
    title: "Fractional Tech Partner",
    bestFor: "Ongoing momentum",
    scope: "Direct architecture guidance, automation upkeep, troubleshooting, rapid iterations, and team enablement.",
    cadence: "Monthly retainer · APAC/AU/EMEA overlap",
  },
];

export interface DemoBlueprint {
  label: string;
  filename: string;
  kind: "n8n" | "Make" | "SQL" | "Spec";
}

export interface DemoStoryStep {
  id: string;
  label: string;
}

export interface DemoTabStory {
  label: string;
  story: string;
  problem: string;
  solution: string;
  result: string;
}

export interface DemoShowcase {
  href: string;
  blueprintsHref: string;
  tag: string;
  scopeId: string;
  title: string;
  businessTitle: string;
  story: string;
  problem: string;
  solution: string;
  flow: string[];
  does: string;
  result: string;
  steps: DemoStoryStep[];
  tabStories: Record<string, DemoTabStory>;
  blueprints: DemoBlueprint[];
}

export const DEMO_SHOWCASES: DemoShowcase[] = [
  {
    href: "/demos/ops-automation-demo",
    blueprintsHref: "/demos/ops-automation-demo#blueprints",
    tag: "Field & Service Ops",
    scopeId: "automation",
    title: "Ops & AI Automation Simulator",
    businessTitle: "Quotes, Failed Payments & End-of-Day Ops",
    story:
      "A field-service or trade business where staff inspect jobs on site, send quotes manually, and chase overdue card payments.",
    problem:
      "Quotes sit in notes until late at night, failed invoices slip past the team, and the owner spends evenings asking for daily updates.",
    solution:
      "One site-visit intake builds the priced quote automatically, failed payments retry with team alerts, and a 6:00 PM summary rounds up the day.",
    flow: ["Site-Visit Intake", "Priced Quote", "Payment Retry", "18:00 Daily Digest"],
    does: "Turns a site-visit intake into a priced quote, retries failed payments with Slack escalations, and compiles the daily ops digest.",
    result:
      "Faster quotes while the client is still interested, fewer missed payments, and one clear daily summary.",
    steps: [
      { id: "quote", label: "1. Create a Quote" },
      { id: "payments", label: "2. Recover Failed Payments" },
      { id: "digest", label: "3. Daily Owner Summary" },
    ],
    tabStories: {
      quote: {
        label: "1. Create a Quote",
        story:
          "A technician or estimator finishes an on-site visit and submits scope, materials, and urgency from their phone.",
        problem:
          "Estimates sit in paper notes or group chats until someone manually builds a spreadsheet quote hours later.",
        solution:
          "One intake form calculates labor, materials, urgency, tax, and deposit automatically into a clean quote packet.",
        result:
          "Clients receive a clear, itemized quote while interest is high, with zero copy-paste math errors.",
      },
      payments: {
        label: "2. Recover Failed Payments",
        story:
          "A recurring client or member has a card decline due to an expired card or temporary bank limit.",
        problem:
          "Failed charges go unnoticed for weeks or require awkward manual chasing over email and text.",
        solution:
          "Automated retries send a polite payment-update link, wait 48 hours, retry again, and alert the team only if both attempts fail.",
        result:
          "Most routine declines recover automatically, and staff focus calls only on accounts that truly need help.",
      },
      digest: {
        label: "3. Daily Owner Summary",
        story:
          "At the end of the workday, the owner wants a quick picture of new quotes, recovered payments, and open escalations.",
        problem:
          "Getting a status check means opening three tools or pinging multiple team members after hours.",
        solution:
          "A scheduled 6:00 PM digest pulls quote pipeline, recovered revenue, and priority follow-ups into one readable note.",
        result:
          "Clear end-of-day visibility in under a minute, with next-day action items already prioritized.",
      },
      blueprints: {
        label: "4. Technical Blueprints",
        story:
          "Your team or developer wants to inspect how this workflow is built before committing to a full rollout.",
        problem:
          "Interactive demos alone can hide how the real automation, retries, and database security work under the hood.",
        solution:
          "Download the starter n8n workflow, Make scenario, and PostgreSQL RLS schema with placeholder endpoints and zero credentials.",
        result:
          "A clear technical handoff your team can review, adapt, and import into your own accounts.",
      },
    },
    blueprints: [
      { label: "n8n workflow (21 nodes)", filename: "ops-quote-and-retry-n8n.json", kind: "n8n" },
      { label: "Make scenario (10 modules)", filename: "ops-quote-and-retry-make.json", kind: "Make" },
      { label: "Postgres RLS schema (325 lines)", filename: "ops-automation-schema.sql", kind: "SQL" },
    ],
  },
  {
    href: "/demos/booking-storefront-mvp",
    blueprintsHref: "/demos/booking-storefront-mvp#blueprints",
    tag: "Bookings & Multi-Branch",
    scopeId: "web-app",
    title: "Booking & Multi-Branch Storefront MVP",
    businessTitle: "Client Bookings, Reminders & Branch Stock",
    story:
      "A studio, clinic, or retail-plus-service brand taking appointments while selling products across three locations.",
    problem:
      "Clients miss bookings when reminders are manual, orders sell out-of-stock branch items, and price updates wait on a developer.",
    solution:
      "Online bookings send instant calendar invites with 24h and 2h reminders, checkout tracks stock per branch, and staff edit offerings directly.",
    flow: ["Studio Booking", ".ics + Reminders", "3-Branch Cart", "Live Mock CMS"],
    does: "Studio PT booking with automated 24h/2h reminders, a three-branch storefront with cart, and a mock CMS that updates both live.",
    result:
      "Fewer no-shows, accurate live stock across branches, and quick self-serve storefront edits for non-technical staff.",
    steps: [
      { id: "studio", label: "1. Book an Appointment" },
      { id: "store", label: "2. Multi-Branch Store" },
      { id: "cms", label: "3. Staff Editor (CMS)" },
    ],
    tabStories: {
      studio: {
        label: "1. Book an Appointment",
        story:
          "A prospective client visits on their phone to pick a session type, trainer, and time slot.",
        problem:
          "Back-and-forth messaging to confirm times causes drop-offs, double bookings, and missed appointments.",
        solution:
          "Real-time slot booking generates a downloadable calendar invite and queues automated 24-hour and 2-hour reminders.",
        result:
          "Smooth self-serve booking for clients and fewer no-shows for your front desk.",
      },
      store: {
        label: "2. Multi-Branch Store",
        story:
          "A customer wants to buy supplements or gear and pick them up at their nearest branch or request delivery.",
        problem:
          "One shared inventory count leads to overselling items that are actually out of stock at the chosen location.",
        solution:
          "Branch-aware storefront tracks stock per location, validates cart quantities before checkout, and deducts inventory live.",
        result:
          "Accurate pickup availability across all three branches without manual spreadsheet checks.",
      },
      cms: {
        label: "3. Staff Editor (CMS)",
        story:
          "A studio manager needs to adjust a plan price, post a promo banner, or restock an item across branches.",
        problem:
          "Simple pricing or banner updates get stuck waiting in a developer backlog.",
        solution:
          "A clean staff editor lets non-technical team members update prices, visibility, stock, and banners right in the browser.",
        result:
          "Day-to-day storefront changes go live immediately in the Booking and Store tabs without touching code.",
      },
      blueprints: {
        label: "4. Technical Blueprints",
        story:
          "Your team wants to see how reminders, low-stock alerts, and multi-branch inventory stay in sync.",
        problem:
          "Teams need confidence that public storefronts protect private booking and order records properly.",
        solution:
          "Download the starter n8n reminders workflow, Make router, and PostgreSQL schema with row-level security policies.",
        result:
          "Full visibility into the database tables and automation logic before building for production.",
      },
    },
    blueprints: [
      { label: "n8n reminders + stock (12 nodes)", filename: "booking-reminders-n8n.json", kind: "n8n" },
      { label: "Make router (8 modules)", filename: "booking-reminders-make.json", kind: "Make" },
      { label: "Postgres schema (15 RLS tables)", filename: "booking-storefront-schema.sql", kind: "SQL" },
    ],
  },
  {
    href: "/demos/agency-workflow-showcase",
    blueprintsHref: "/demos/agency-workflow-showcase#blueprints",
    tag: "Human-Approved AI",
    scopeId: "ai-workflows",
    title: "Agency Workflow Showcase",
    businessTitle: "Safe AI Assistants With Human Approval",
    story:
      "A consulting firm, agency, or lean ops team wanting AI to draft proposals and replies without risking unreviewed messages.",
    problem:
      "Teams hold back on AI because one auto-sent mistake or leaked email/phone number can break client trust.",
    solution:
      "AI drafts each deliverable, strips sensitive contact details, and pauses at a human approval gate to Approve, Edit, or Cancel.",
    flow: ["Agent Draft", "PII Redaction", "Human Approval Gate", "Audit Log"],
    does: "Hub-and-spoke AI agent team with role permissions, best-effort PII redaction, mandatory human approval gates, and full audit logging.",
    result:
      "Faster drafting and prep with 100% human sign-off and a searchable audit record of every decision.",
    steps: [
      { id: "run", label: "1. Try an Approval Workflow" },
      { id: "arch", label: "2. Team Roles & Permissions" },
      { id: "audit", label: "3. Audit Log & Privacy" },
    ],
    tabStories: {
      run: {
        label: "1. Try an Approval Workflow",
        story:
          "A team member triggers an AI-assisted task such as drafting a client proposal, summary, or follow-up message.",
        problem:
          "Fully autonomous AI tools risk sending off-brand claims, wrong prices, or unreviewed notes directly to clients.",
        solution:
          "Every workflow stops at a human approval gate where a reviewer can Approve, Edit, or Cancel before anything moves forward.",
        result:
          "Faster first drafts while keeping a real person accountable for every outbound message.",
      },
      arch: {
        label: "2. Team Roles & Permissions",
        story:
          "An agency or ops team wants specialized AI helpers without giving every assistant broad access to send or delete data.",
        problem:
          "All-in-one AI prompts mix research, drafting, and publishing responsibilities with no clear permission boundaries.",
        solution:
          "A coordinator hands work to scoped specialist roles with an explicit matrix showing what each role can read, draft, or never touch.",
        result:
          "Predictable, auditable teamwork where permissions stay narrow by design.",
      },
      audit: {
        label: "3. Audit Log & Privacy",
        story:
          "A manager or client asks what the AI generated, what sensitive details were scrubbed, and who signed off on the final output.",
        problem:
          "Ad-hoc chat windows leave zero paper trail and can expose client emails, phone numbers, or API tokens in saved logs.",
        solution:
          "Best-effort redaction strips common contact details and tokens before storage, and every approval decision writes an audit entry.",
        result:
          "A clean, traceable record of every workflow run, edit, and human decision.",
      },
      blueprint: {
        label: "4. Technical Blueprints",
        story:
          "Your team wants a reusable starting pattern to roll out human-approved AI workflows internally.",
        problem:
          "Starting governance rules and n8n approval patterns from scratch slows adoption and leaves gaps.",
        solution:
          "Download the generic agent team blueprint and the n8n approval-gate workflow pattern with placeholder endpoints.",
        result:
          "A practical template your team can adapt to your own roles, tools, and compliance needs.",
      },
    },
    blueprints: [
      { label: "n8n approval gate (8 nodes)", filename: "workflow-approval-n8n.json", kind: "n8n" },
      { label: "Agent team blueprint (111 lines)", filename: "agent-team-blueprint.md", kind: "Spec" },
    ],
  },
];

export const CONSULTING_FAQ = [
  {
    q: "What do you need from me to start?",
    a: "A short note on the bottleneck and the tools you use today is enough. You do not need a formal spec or wireframes before reaching out.",
  },
  {
    q: "How are engagements priced?",
    a: "Fixed-scope written quotes for Audits and Automation Sprints, milestone-based pricing for MVPs and internal tools, and monthly retainers for ongoing Fractional Tech Partner work.",
  },
  {
    q: "Do we keep full ownership of code and workflows?",
    a: "Yes. Everything is delivered cleanly to your own GitHub, Vercel, n8n/Make, and Supabase accounts with concise handover runbooks so your team is never locked in.",
  },
  {
    q: "How do time zones and communication work?",
    a: "I am based in Manila (UTC+8) with direct daily overlap across APAC, Australia, and European mornings, backed by clear async written updates.",
  },
];

export const SCOPE_OPTIONS = [
  {
    id: "audit",
    label: "Architecture / Stack Audit",
    subject: "Inquiry: Architecture / Stack Audit",
    prefill:
      "Hi Mark, I'd like help scoping a technical / stack audit. Here's our current setup, main bottleneck, and target timeline:",
  },
  {
    id: "automation",
    label: "Ops / Workflow Automation",
    subject: "Inquiry: Ops / Workflow Automation",
    prefill:
      "Hi Mark, we want to automate an operations workflow (e.g. intake, quoting, payment follow-ups, or reporting). Here's what we run today:",
  },
  {
    id: "ai-workflows",
    label: "AI Workflows & Agent Harness",
    subject: "Inquiry: AI Workflows & Agent Harness",
    prefill:
      "Hi Mark, I'm interested in setting up a human-in-the-loop AI workflow or multi-agent coding/review harness. Here's our goal:",
  },
  {
    id: "web-app",
    label: "Web App / Portal / Calculator",
    subject: "Inquiry: Web App / Portal / Calculator",
    prefill:
      "Hi Mark, we need a custom web app, client portal, or interactive calculator. Here's a quick overview of the project:",
  },
  {
    id: "retainer",
    label: "Fractional Tech Partner",
    subject: "Inquiry: Fractional Tech Partner",
    prefill:
      "Hi Mark, we're looking for an ongoing technical consultant and automation partner. Here's our team size and monthly priorities:",
  },
];

export const AUTOMATION_STACK = [
  "n8n",
  "Make",
  "Zapier",
  "PostgreSQL / RLS",
  "REST & Webhooks",
  "Google Gemini API",
];
export const BUILD_STACK = [
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Supabase",
  "TanStack Start",
  "Vercel",
];
export const AI_CODING = [
  "Codex",
  "Antigravity",
  "Claude",
  "Grok Build",
  "Python",
];

export const TERMS = [
  {
    title: "Direct principal delivery",
    body: "You work directly with me from discovery through handover, with no agency middlemen.",
  },
  {
    title: "APAC / AU / EMEA coverage",
    body: "Manila-based (UTC+8), overlapping Australian and European working hours with clear async updates.",
  },
  {
    title: "Written scope & full ownership",
    body: "Every engagement is quoted in writing, fixed-scope or milestone-based, and you keep the code and blueprints.",
  },
];

export const HAP_INSTALLMENTS = {
  name: "HAP Installments",
  badge: "Live Production · Fintech",
  live: "https://hap-installments.vercel.app",
  repo: "https://github.com/mark-ai-0420/hap-installments",
  summary:
    "A commercial installment-assistance web platform helping students, travelers, and households split tuition, travel, appliance, and gadget expenses into 3- or 6-month schedules with direct vendor remittance.",
  highlights: [
    "Interactive ₱5,000–₱100,000 calculator (₱1,000 increments) comparing Option A vs Option B repayment schedules at a fixed 3% monthly add-on rate.",
    "Guided eligibility checker and scenario cards covering tuition, travel, home appliances, furniture, and gadgets.",
    "Direct vendor remittance positioning with transparent payment channel guidance and Messenger inquiry deep-linking.",
    "Production Next.js App Router marketing site with SEO metadata, sitemap/robots, manifest, error boundaries, and legal pages.",
  ],
  stack: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Tailwind CSS v4",
    "Radix UI",
    "shadcn/ui",
    "Vercel",
  ],
};

export const AGY_CODEX_WORKFLOW = {
  name: "AGY–Codex Workflow",
  badge: "Open Source · Agentic Tooling",
  repo: "https://github.com/mark-ai-0420/agy-codex-workflow",
  summary:
    "A portable multi-agent engineering harness coordinating Antigravity and Codex across architect, implementation, and independent PR review on macOS, Linux, and native Windows (no WSL required).",
  highlights: [
    "Cross-platform routing wrapper (`agy-codex`) and `routes.json` separating architect, implementation, and fresh reviewer roles.",
    "Per-checkout ownership locking and process containment using POSIX `flock` on macOS/Linux and exclusive handles + Job Objects on Windows.",
    "Cloud 3-plane workflow specs and JSON-schema review gate (`spec_gate.py`) for structured spec and PR checks.",
    "Context-engineering templates (PRD, Architecture, ADR, Handoff, Design System, UX Flows) plus SHA-256 `MANIFEST.json` integrity verification and `unittest` contract suite.",
  ],
  stack: [
    "Python 3.11+",
    "Antigravity",
    "Codex CLI",
    "POSIX flock & Windows Job Objects",
    "JSON Schema",
    "unittest",
  ],
};

export const TULONG = {
  name: "TulongPH",
  badge: "Live Production · Civic",
  live: "https://tulongph.vercel.app/",
  repo: "https://github.com/mark-ai-0420/tulong-ph",
  summary:
    "A civic crisis-assistance navigator that helps Filipinos navigate medical, educational, social work and financial aid across 18 regions in 6 Philippine languages. Launch thread reached 464K+ views and 12.8K likes on Threads, organic with no paid promotion.",
  threadUrl: "https://www.threads.com/@markhersonhuelgas/post/Ddu7ou8D_hI",
  threadLabel: "See the launch thread",
  proofImage: "/proof/tulongph-threads-insights.webp",
  proofAlt:
    "Threads Post insights for the TulongPH launch thread by @markhersonhuelgas on 25 Sep 2026: 464,396 views, 309,288 unique viewers, 5,419 profile visits and 483 follows, with a views-over-time chart.",
  highlights: [
    "100% client-side, zero-server-PII design — records stay in the browser (IndexedDB).",
    "1-click “Pisonet” privacy wipe plus automatic idle wipe (warning at 13 min, wipe at 15 min) for shared computers.",
    "Optional AES-GCM 256-bit encrypted local backup (PBKDF2-SHA256 key derivation).",
    "Offline-first installable PWA with service-worker precached core routes.",
    "Client-side PDF packets and document compression (jsPDF + canvas) to meet a 2 MB government upload limit.",
  ],
  stack: ["Next.js 16", "React 19", "Tailwind CSS v4", "jsPDF", "IndexedDB", "Web Crypto API"],
};

export const BRGY = {
  name: "Barangay Connect",
  badge: "Live Production · Civic",
  live: "https://ag-brgy-connect.vercel.app",
  repo: "https://github.com/mark-ai-0420/ag-brgy-connect",
  summary:
    "A full-stack, backend-powered civic web app for a barangay (local government unit): resident self-service, admin back-office, emergency information and an AI assistant, with role- and jurisdiction-based access.",
  // Every item below was verified against src/routes/ and package.json (see POC-BRIEF.md).
  highlights: [
    "Emergency hotlines & disaster-response page, plus an admin hotline manager with priority ordering and jurisdiction scoping.",
    "Interactive Leaflet map of evacuation shelters, water refill hubs, clinics, daycare centres and local businesses.",
    "Document-request portal with public status tracking and a QR-verifiable digital registry page.",
    "Complaint / blotter case management with summons generation and hearing scheduling (admin).",
    "Admin back-office: announcements, events, officials, businesses, users and roles, with a Recharts analytics dashboard.",
    "In-app notifications (documents, complaints, announcements) and an AI resident assistant on Google Gemini with server-side rate limiting.",
  ],
  stack: [
    "TanStack Start / Router / Query",
    "React 19",
    "TypeScript + Vite",
    "Tailwind CSS v4 + Radix UI",
    "Supabase + Postgres",
    "Google Gemini (@google/genai)",
    "Leaflet",
    "Recharts",
    "react-hook-form + zod",
    "Nitro",
    "Vercel",
  ],
};
