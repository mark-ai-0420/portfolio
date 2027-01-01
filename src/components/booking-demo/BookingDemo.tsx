"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import type { BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DEMO_SHOWCASES } from "@/data/portfolio";
import { DemoCtaBar, DemoHeader, DemoStoryBrief, tabCls } from "@/components/ops-demo/ui";

const DEMO = DEMO_SHOWCASES[1];

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const getHash = () => window.location.hash;
import { getEpoch, resetDemo, subscribeEpoch } from "@/lib/booking-demo/store";
import StudioTab from "./StudioTab";

// The studio tab is the default view. The other tabs are separate chunks that load
// the first time they are opened, which keeps their code off the initial mobile load.
function TabLoading() {
  return (
    <p role="status" className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
      Loading this section…
    </p>
  );
}
const StoreTab = dynamic(() => import("./StoreTab"), { loading: TabLoading });
const CmsTab = dynamic(() => import("./CmsTab"), { loading: TabLoading });
const BlueprintsTab = dynamic(() => import("@/components/ops-demo/BlueprintsTab"), { loading: TabLoading });

const TABS = [
  { id: "studio", label: "1. Book an Appointment" },
  { id: "store", label: "2. Multi-Branch Store" },
  { id: "cms", label: "3. Staff Editor (CMS)" },
  { id: "blueprints", label: "4. Technical Blueprints" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function BookingDemo({ files }: { files: BlueprintFile[] }) {
  const epoch = useSyncExternalStore(subscribeEpoch, getEpoch, () => 0);
  const hash = useSyncExternalStore(subscribeHash, getHash, () => "");
  const [manualTab, setManualTab] = useState<TabId | null>(null);
  const [msg, setMsg] = useState(false);
  // Tabs stay mounted once opened, so switching away and back keeps in-progress input.
  const [opened, setOpened] = useState<Partial<Record<TabId, boolean>>>({});

  const tab: TabId = manualTab ?? (hash === "#blueprints" ? "blueprints" : "studio");
  // Remember opened tabs during render (not in an effect) so a visited tab stays mounted.
  if (!opened[tab]) setOpened({ ...opened, [tab]: true });
  const activeStory = DEMO.tabStories[tab] ?? {
    label: DEMO.businessTitle,
    story: DEMO.story,
    problem: DEMO.problem,
    solution: DEMO.solution,
    result: DEMO.result,
  };

  function onReset() {
    resetDemo();
    setManualTab("studio");
    setMsg(true);
    window.setTimeout(() => setMsg(false), 3000);
  }

  return (
    <main id="main" tabIndex={-1} className="demo-shell mx-auto w-full max-w-6xl min-w-0 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
      <DemoHeader
        scopeId="web-app"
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
        <div role="tabpanel" id="panel-studio" aria-labelledby="tab-studio" hidden={tab !== "studio"}><StudioTab /></div>
        <div role="tabpanel" id="panel-store" aria-labelledby="tab-store" hidden={tab !== "store"}>{opened.store || tab === "store" ? <StoreTab /> : null}</div>
        <div role="tabpanel" id="panel-cms" aria-labelledby="tab-cms" hidden={tab !== "cms"}>{opened.cms || tab === "cms" ? <CmsTab /> : null}</div>
        <div role="tabpanel" id="panel-blueprints" aria-labelledby="tab-blueprints" hidden={tab !== "blueprints"}>{opened.blueprints || tab === "blueprints" ? <BlueprintsTab files={files} /> : null}</div>
      </div>
      <DemoCtaBar title="Need a booking flow or multi-branch storefront like this?" scopeId="web-app" />
      <p className="mt-6 text-center text-xs text-slate-600">Synthetic data only. No emails, SMS or payments are sent. Saved in this browser; Reset Demo restores the original dataset.</p>
    </main>
  );
}
