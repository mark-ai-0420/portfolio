"use client";

import { useState, useSyncExternalStore } from "react";
import BlueprintsTab, { type BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DemoHeader, tabCls } from "@/components/ops-demo/ui";
import { getEpoch, resetDemo, subscribeEpoch } from "@/lib/booking-demo/store";
import CmsTab from "./CmsTab";
import StoreTab from "./StoreTab";
import StudioTab from "./StudioTab";

const TABS = [
  { id: "studio", label: "Studio Booking" },
  { id: "store", label: "Multi-Branch Storefront" },
  { id: "cms", label: "Mock CMS Admin" },
  { id: "blueprints", label: "Blueprints" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function BookingDemo({ files }: { files: BlueprintFile[] }) {
  const epoch = useSyncExternalStore(subscribeEpoch, getEpoch, () => 0);
  const [tab, setTab] = useState<TabId>("studio");
  const [msg, setMsg] = useState(false);

  function onReset() {
    resetDemo();
    setTab("studio");
    setMsg(true);
    window.setTimeout(() => setMsg(false), 3000);
  }

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
      <DemoHeader title="Booking &amp; Multi-Branch Storefront MVP" result="a confirmed booking with a calendar file and reminder timeline, plus live stock across three branches." resetMsg={msg} onReset={onReset} />

      <div role="tablist" aria-label="Demo sections" className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} type="button" onClick={() => setTab(t.id)} className={tabCls(tab === t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div key={epoch} className="min-w-0">
        <div role="tabpanel" id="panel-studio" aria-labelledby="tab-studio" hidden={tab !== "studio"}><StudioTab /></div>
        <div role="tabpanel" id="panel-store" aria-labelledby="tab-store" hidden={tab !== "store"}><StoreTab /></div>
        <div role="tabpanel" id="panel-cms" aria-labelledby="tab-cms" hidden={tab !== "cms"}><CmsTab /></div>
        <div role="tabpanel" id="panel-blueprints" aria-labelledby="tab-blueprints" hidden={tab !== "blueprints"}><BlueprintsTab files={files} /></div>
      </div>
      <p className="mt-6 text-center text-xs text-slate-600">Synthetic data only. No emails, SMS or payments are sent. Saved in this browser; Reset Demo restores the original dataset.</p>
    </main>
  );
}
