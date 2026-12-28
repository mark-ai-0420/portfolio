"use client";

import { useState, useSyncExternalStore } from "react";
import BlueprintsTab, { type BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DEMO_SHOWCASES } from "@/data/portfolio";
import { DemoCtaBar, DemoHeader, DemoStoryBrief, tabCls } from "@/components/ops-demo/ui";

const DEMO = DEMO_SHOWCASES[2];

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const getHash = () => window.location.hash;
import { getEpoch, resetDemo, subscribeEpoch } from "@/lib/agency-demo/store";
import ArchitectureTab from "./ArchitectureTab";
import AuditTab from "./AuditTab";
import RunTab from "./RunTab";

const TABS = [
  { id: "run", label: "1. Try an Approval Workflow" },
  { id: "arch", label: "2. Team Roles & Permissions" },
  { id: "audit", label: "3. Audit Log & Privacy" },
  { id: "blueprint", label: "4. Technical Blueprints" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function AgencyDemo({ files }: { files: BlueprintFile[] }) {
  const epoch = useSyncExternalStore(subscribeEpoch, getEpoch, () => 0);
  const hash = useSyncExternalStore(subscribeHash, getHash, () => "");
  const [manualTab, setManualTab] = useState<TabId | null>(null);
  const [msg, setMsg] = useState(false);

  const tab: TabId =
    manualTab ?? (hash === "#blueprints" || hash === "#blueprint" ? "blueprint" : "run");
  const activeStory = DEMO.tabStories[tab] ?? {
    label: DEMO.businessTitle,
    story: DEMO.story,
    problem: DEMO.problem,
    solution: DEMO.solution,
    result: DEMO.result,
  };

  function onReset() {
    resetDemo();
    setManualTab("run");
    setMsg(true);
    window.setTimeout(() => setMsg(false), 3000);
  }

  return (
    <main id="main" tabIndex={-1} className="demo-shell mx-auto w-full max-w-6xl min-w-0 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
      <DemoHeader
        scopeId="ai-workflows"
        title={DEMO.businessTitle}
        subtitle={`${DEMO.tag} · Interactive business simulation (${DEMO.title})`}
        resetMsg={msg}
        onReset={onReset}
      />
      <DemoStoryBrief
        activeLabel={activeStory.label}
        story={activeStory.story}
        problem={activeStory.problem}
        solution={activeStory.solution}
        result={activeStory.result}
        steps={DEMO.steps}
        activeStepId={tab}
        onSelectStep={(id) => setManualTab(id as TabId)}
      />

      <div role="tablist" aria-label="Demo sections" className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} type="button" onClick={() => setManualTab(t.id)} className={tabCls(tab === t.id)}>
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
      <DemoCtaBar title="Need an approval-gated AI workflow or agent team?" scopeId="ai-workflows" />
      <p className="mt-6 text-center text-xs text-slate-600">Synthetic data only. Nothing is sent, merged or published. Saved in this browser; Reset Demo restores the original dataset.</p>
    </main>
  );
}
