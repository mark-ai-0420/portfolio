"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { getEpoch, resetDemo, subscribeEpoch } from "@/lib/ops-demo/store";
import BlueprintsTab, { type BlueprintFile } from "./BlueprintsTab";
import DigestTab from "./DigestTab";
import PaymentsTab from "./PaymentsTab";
import QuoteTab, { RunLog } from "./QuoteTab";
import { DemoBadge, btnSecondary } from "./ui";

const TABS = [
  { id: "quote", label: "Site-Visit-to-Quote" },
  { id: "payments", label: "Payment Retry & Alerts" },
  { id: "digest", label: "AI Daily Ops Summary" },
  { id: "blueprints", label: "Exportable Blueprints" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function OpsDemo({ files }: { files: BlueprintFile[] }) {
  const epoch = useSyncExternalStore(subscribeEpoch, getEpoch, () => 0);
  const [tab, setTab] = useState<TabId>("quote");
  const [resetMsg, setResetMsg] = useState(false);

  function onReset() {
    resetDemo();
    setTab("quote");
    setResetMsg(true);
    window.setTimeout(() => setResetMsg(false), 3000);
  }

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-700 hover:underline">
            ← Back to portfolio
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0f2a4a] sm:text-3xl">Ops &amp; AI Automation Simulator</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 sm:text-base">
            Interactive POC · Synthetic Data. Site-visit-to-quote handoff, failed membership payment retries with ops alerts, an auto-generated daily digest, and the starter n8n / Make / Supabase blueprints behind it (review before import).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <button type="button" className={btnSecondary} onClick={onReset}>
            ↺ Reset Demo
          </button>
        </div>
      </header>
      <div role="status" aria-live="polite" className="mb-3 min-h-5 text-sm font-medium text-emerald-700">
        {resetMsg ? "Demo reset to the initial synthetic dataset." : ""}
      </div>

      <div role="tablist" aria-label="Demo sections" className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition ${tab === t.id ? "border-[#0f2a4a] bg-[#0f2a4a] text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div key={epoch} className="min-w-0">
        <div role="tabpanel" id="panel-quote" aria-labelledby="tab-quote" hidden={tab !== "quote"}>
          <QuoteTab />
        </div>
        <div role="tabpanel" id="panel-payments" aria-labelledby="tab-payments" hidden={tab !== "payments"}>
          <PaymentsTab />
        </div>
        <div role="tabpanel" id="panel-digest" aria-labelledby="tab-digest" hidden={tab !== "digest"}>
          <DigestTab />
        </div>
        <div role="tabpanel" id="panel-blueprints" aria-labelledby="tab-blueprints" hidden={tab !== "blueprints"}>
          <BlueprintsTab files={files} />
        </div>
      </div>

      <div className="mt-6">
        <RunLog />
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">All data on this page is synthetic. State is saved only in this browser (localStorage); “Reset Demo” restores the initial dataset.</p>
    </div>
  );
}
