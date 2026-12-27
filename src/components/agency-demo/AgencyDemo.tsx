"use client";

import { useState, useSyncExternalStore } from "react";
import BlueprintsTab, { type BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DemoHeader, tabCls } from "@/components/ops-demo/ui";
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
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
      <DemoHeader title="Agency Workflow Showcase" result="every simulated agent action is approved, edited or cancelled by a person, and logged." resetMsg={msg} onReset={onReset} />

      <div role="tablist" aria-label="Demo sections" className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} type="button" onClick={() => setTab(t.id)} className={tabCls(tab === t.id)}>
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
      <p className="mt-6 text-center text-xs text-slate-600">Synthetic data only. Nothing is sent, merged or published. Saved in this browser; Reset Demo restores the original dataset.</p>
    </main>
  );
}
