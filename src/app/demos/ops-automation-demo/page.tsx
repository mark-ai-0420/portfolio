import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import OpsDemo from "@/components/ops-demo/OpsDemo";
import type { BlueprintFile } from "@/components/ops-demo/BlueprintsTab";

export const metadata: Metadata = {
  title: "Ops & AI Automation Simulator — Interactive POC (Demo Data)",
  description: "Interactive proof of concept: site-visit-to-quote pipeline, payment retry & alert workflow, AI daily digest, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only.",
  alternates: { canonical: "/demos/ops-automation-demo" },
  openGraph: { title: "Ops & AI Automation Simulator — Interactive POC (Demo Data)", description: "Interactive proof of concept: site-visit-to-quote pipeline, payment retry & alert workflow, AI daily digest, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only.", url: "/demos/ops-automation-demo", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE], title: "Ops & AI Automation Simulator — Interactive POC (Demo Data)", description: "Interactive proof of concept: site-visit-to-quote pipeline, payment retry & alert workflow, AI daily digest, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only." },
};

const META: Omit<BlueprintFile, "content" | "bytes">[] = [
  {
    filename: "ops-quote-and-retry-n8n.json",
    title: "n8n workflow — intake-to-quote, payment retry & escalation, daily digest",
    description: "Three flows in one workflow: webhook intake → validate/scope → quote → CRM + Drive handoff; scheduled failed-payment retry → reminder → 48 h wait → attempt 2 → recovered or Slack escalation; 18:00 digest to Slack.",
    mime: "application/json",
    note: "Structurally valid JSON (parsed + node/connection integrity checked). Live import test in an n8n instance is still pending.",
  },
  {
    filename: "ops-quote-and-retry-make.json",
    title: "Make.com scenario blueprint — intake router + payment retry",
    description: "One webhook scenario with a router: site-visit intake (quote → CRM → Drive folder) and payment-failed (retry → approved / reminder + Slack). Companion scheduled scenario handles attempt 2.",
    mime: "application/json",
    note: "Structurally valid JSON. Module IDs/versions should be import-tested in Make before client delivery.",
  },
  {
    filename: "ops-automation-schema.sql",
    title: "Supabase-ready PostgreSQL schema + Row Level Security",
    description: "Multi-tenant tables for site visits, quotes, line items, members, payment failures, retry attempts, ops alerts and daily digests, with role-based RLS policies, indexes and updated_at triggers.",
    mime: "application/sql",
    note: "Static file. Syntax-checked with a PostgreSQL parser; not executed against any database.",
  },
];

export default function Page() {
  const files: BlueprintFile[] = META.map((m) => {
    const content = readFileSync(join(process.cwd(), "public", "blueprints", m.filename), "utf8");
    return { ...m, content, bytes: Buffer.byteLength(content, "utf8") };
  });
  return <OpsDemo files={files} />;
}
