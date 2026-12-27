"use client";

import { useState, useSyncExternalStore } from "react";
import { buildDigest, money } from "@/lib/ops-demo/engine";
import { getEpoch, getServerSnapshot, getSnapshot, resetDemo, subscribe, subscribeEpoch } from "@/lib/ops-demo/store";
import BlueprintsTab, { type BlueprintFile } from "./BlueprintsTab";
import DigestTab from "./DigestTab";
import PaymentsTab from "./PaymentsTab";
import QuoteTab, { RunLog } from "./QuoteTab";
import { DemoHeader, Stat, tabCls } from "./ui";

const TABS = [
  { id: "quote", label: "Site-Visit-to-Quote" },
  { id: "payments", label: "Payment Retry & Alerts" },
  { id: "digest", label: "AI Daily Ops Summary" },
  { id: "blueprints", label: "Exportable Blueprints" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function ResultStrip() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const d = buildDigest(state);
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Quotes generated" value={String(d.quotes)} />
      <Stat label="Pipeline value" value={money(d.pipelineValue)} tone="blue" />
      <Stat label="Payments recovered" value={`${d.recovered} · ${money(d.recoveredValue)}`} tone="blue" />
      <Stat label="Escalated" value={`${d.escalated} · ${money(d.escalatedValue)}`} />
    </div>
  );
}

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
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
      <DemoHeader title="Ops &amp; AI Automation Simulator" result="a priced quote, a payment-recovery log and a daily digest, built from one site-visit intake." resetMsg={resetMsg} onReset={onReset} />
      <div key={epoch}>
        <ResultStrip />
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
            className={tabCls(tab === t.id)}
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
      <p className="mt-6 text-center text-xs text-slate-600">Synthetic data only. Saved in this browser; Reset Demo restores the original dataset.</p>
    </main>
  );
}
