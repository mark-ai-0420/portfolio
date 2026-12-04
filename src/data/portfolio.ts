export const PROFILE = {
  name: "Mark Herson F. Huelgas",
  title: "Tech VA & Automation Specialist",
  base: "Asia/Manila (UTC+8)",
  regions: "APAC, AU & EMEA direct clients",
  rate: "Direct-client engagements from $8–$10 USD/hr equivalent",
  github: "https://github.com/mark-ai-0420",
  tulongLive: "https://tulongph.vercel.app/",
};

/** Mark's own public contact details, added on his instruction. Not synthetic demo data. */
export const CONTACT = {
  email: "markhersonhuelgas@gmail.com",
  emailHref: "mailto:markhersonhuelgas@gmail.com",
  phoneDisplay: "+63 926 735 7919",
  whatsapp: "https://wa.me/639267357919",
  viber: "viber://chat?number=%2B639267357919",
};

export const OFFERS = [
  { title: "Admin VA", body: "Inbox, calendar, documents and reporting handled with clear written updates." },
  { title: "Tech VA", body: "Site, form, CRM and tool setup — the technical tasks a lean team never gets to." },
  { title: "Tech Consultation", body: "Scoping, stack choice and a build plan before you spend on development." },
  { title: "Automation", body: "Make, Zapier and n8n workflows with error handling, alerts and daily summaries." },
  { title: "Website Design", body: "Fast, mobile-first sites and booking pages in Next.js, Webflow, WordPress or Shopify." },
  { title: "AI Workflows & Bots", body: "Human-in-the-loop AI steps for quoting, reporting and customer replies." },
];

export const BUILD_STACK = ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Webflow", "WordPress", "Shopify"];
export const AI_CODING = ["Codex", "Antigravity", "Claude", "Grok Build"];
export const AI_ASSISTED = ["Notion", "ClickUp", "GoHighLevel"];

export const TERMS = [
  { title: "Direct clients only", body: "You work with me — no agency middlemen." },
  { title: "APAC / AU / EMEA coverage", body: "Based in Manila (UTC+8), overlapping Australian and European working hours." },
  { title: "Transparent pricing", body: "Fixed-price projects or hourly, quoted up front in writing." },
];

export const TULONG = {
  name: "TulongPH",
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
