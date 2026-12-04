"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import BlueprintsTab, { type BlueprintFile } from "@/components/ops-demo/BlueprintsTab";
import { DemoBadge, btnSecondary } from "@/components/ops-demo/ui";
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
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-700 hover:underline">← Back to portfolio</Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0f2a4a] sm:text-3xl">Booking &amp; Multi-Branch Storefront MVP</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 sm:text-base">
            Interactive POC · Synthetic Data. A fitness-studio booking site with automated reminders, a multi-branch mini-supermarket storefront, a mock CMS that edits both live, and starter n8n / Make / Supabase blueprints (review before import).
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
        <div role="tabpanel" id="panel-studio" aria-labelledby="tab-studio" hidden={tab !== "studio"}><StudioTab /></div>
        <div role="tabpanel" id="panel-store" aria-labelledby="tab-store" hidden={tab !== "store"}><StoreTab /></div>
        <div role="tabpanel" id="panel-cms" aria-labelledby="tab-cms" hidden={tab !== "cms"}><CmsTab /></div>
        <div role="tabpanel" id="panel-blueprints" aria-labelledby="tab-blueprints" hidden={tab !== "blueprints"}><BlueprintsTab files={files} /></div>
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">All data on this page is synthetic. No emails, SMS or payments are ever sent. State is saved only in this browser (localStorage); “Reset Demo” restores the initial dataset.</p>
    </div>
  );
}
