import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import AgencyDemo from "@/components/agency-demo/AgencyDemo";
import type { BlueprintFile } from "@/components/ops-demo/BlueprintsTab";

const TITLE = "Agency Workflow Showcase — Interactive POC (Demo Data)";
const DESC = "Interactive proof of concept: a sanitised, human-in-the-loop AI agent team with a role and permission map, simulated workflows with approval gates, an audit log, and a reusable team blueprint. Synthetic data only.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/demos/agency-workflow-showcase" },
  openGraph: { title: TITLE, description: DESC, url: "/demos/agency-workflow-showcase", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE], title: TITLE, description: DESC },
};

const META: Omit<BlueprintFile, "content" | "bytes">[] = [
  {
    filename: "agent-team-blueprint.md",
    title: "Agent team blueprint — roles, permission matrix, handoff and approval formats",
    description: "A generic, reusable template for setting up a human-approved agent team: principles, roles, a permission matrix, a handoff format, an approval prompt format, an audit log format and a sanitisation checklist.",
    mime: "text/markdown",
    note: "Generic template. Contains no private names, contacts, credentials or internal identifiers; adapt the roles and limits to your own team.",
  },
  {
    filename: "workflow-approval-n8n.json",
    title: "n8n workflow — approval-gate pattern (draft ready → human decision → send or stop)",
    description: "Webhook receives a draft, redacts it, posts an approval request, waits for a human decision (approve, edit or cancel), then sends or stops and always writes an audit entry.",
    mime: "application/json",
    note: "Not import-tested: structurally valid and integrity-checked offline, but not yet imported into a live n8n instance. Endpoints are example.com placeholders; add your own connections after import.",
  },
];

export default function Page() {
  const files: BlueprintFile[] = META.map((m) => {
    const content = readFileSync(join(process.cwd(), "public", "blueprints", m.filename), "utf8");
    return { ...m, content, bytes: Buffer.byteLength(content, "utf8") };
  });
  return <AgencyDemo files={files} />;
}
