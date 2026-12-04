"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import BlueprintsTab, { type BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DemoBadge, btnSecondary } from "@/components/ops-demo/ui";
import { getEpoch, resetDemo, subscribeEpoch } from "@/lib/agency-demo/store";
import ArchitectureTab from "./ArchitectureTab";
import AuditTab from "./AuditTab";
import RunTab from "./RunTab";

const TABS = [
  { id: "arch", label: "Architecture" },
  { id: "run", label: "Run a Workflow" },
  { id: "audit", label: "Audit Log & Guardrails" },
  { id: "blueprint", label: "Blueprint" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function AgencyDemo({ files }: { files: BlueprintFile[] }) {
  const epoch = useSyncExternalStore(subscribeEpoch, getEpoch, () => 0);
  const [tab, setTab] = useState<TabId>("arch");
  const [msg, setMsg] = useState(false);

  function onReset() {
    resetDemo();
    setTab("arch");
    setMsg(true);
    window.setTimeout(() => setMsg(false), 3000);
  }

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-700 hover:underline">← Back to portfolio</Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0f2a4a] sm:text-3xl">Agency Workflow Showcase</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 sm:text-base">
            Interactive POC · Synthetic Data. A sanitised, human-in-the-loop view of how an AI agent team is run with approval gates: roles and permissions, simulated workflows with a human decision point, an audit log, and a reusable team blueprint.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <button type="button" className={btnSecondary} onClick={onReset}>↺ Reset Demo</button>
        </div>
      </header>
      <div role="status" aria-live="polite" className="mb-3 min-h-5 text-sm font-medium text-emerald-700">{msg ? "Demo reset to the initial synthetic dataset." : ""}</div>

      <div role="tablist" aria-label="Demo sections" className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} type="button" onClick={() => setTab(t.id)} className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition ${tab === t.id ? "border-[#0f2a4a] bg-[#0f2a4a] text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div key={epoch} className="min-w-0">
        <div role="tabpanel" id="panel-arch" aria-labelledby="tab-arch" hidden={tab !== "arch"}><ArchitectureTab /></div>
        <div role="tabpanel" id="panel-run" aria-labelledby="tab-run" hidden={tab !== "run"}><RunTab /></div>
        <div role="tabpanel" id="panel-audit" aria-labelledby="tab-audit" hidden={tab !== "audit"}><AuditTab /></div>
        <div role="tabpanel" id="panel-blueprint" aria-labelledby="tab-blueprint" hidden={tab !== "blueprint"}><BlueprintsTab files={files} /></div>
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">All data on this page is synthetic and generic. Nothing is sent, merged or published. State is saved only in this browser (localStorage); “Reset Demo” restores the initial dataset.</p>
    </div>
  );
}
