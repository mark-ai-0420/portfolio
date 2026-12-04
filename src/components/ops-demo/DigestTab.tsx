"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { buildDigest, money } from "@/lib/ops-demo/engine";
import { copyText } from "@/lib/ops-demo/download";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/ops-demo/store";
import { Card, Stat, btnPrimary } from "./ui";

export default function DigestTab() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const d = buildDigest(state);
  const [copy, setCopy] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  async function onCopy() {
    const ok = await copyText(d.text);
    setCopy(ok ? "ok" : "fail");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy("idle"), 2500);
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Quotes generated" value={String(d.quotes)} tone="navy" />
        <Stat label="Pipeline value" value={money(d.pipelineValue)} tone="emerald" />
        <Stat label="Payments recovered" value={`${d.recovered} · ${money(d.recoveredValue)}`} tone="emerald" />
        <Stat label="Escalated" value={`${d.escalated} · ${money(d.escalatedValue)}`} tone="rose" />
      </div>

      <Card
        title="AI Daily Ops Summary"
        right={
          <button type="button" className={btnPrimary} onClick={() => void onCopy()}>
            {copy === "ok" ? "✓ Copied!" : copy === "fail" ? "Copy failed — select the text below" : "Copy Daily Digest"}
          </button>
        }
      >
        <p className="mb-3 text-sm text-slate-600">
          Recomputed live from the simulated state in the other tabs. This demo uses a rule-based summariser; the exported n8n blueprint shows where an LLM step would slot in for free-text commentary.
        </p>
        <div role="status" aria-live="polite" className="sr-only">
          {copy === "ok" ? "Daily digest copied to clipboard" : copy === "fail" ? "Copy failed" : ""}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <pre className="min-w-0 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800 select-all">{d.text}</pre>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-800">Action items (auto-generated)</h4>
            <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
              {d.actions.map((a) => (
                <li key={a} className="break-words rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Tip: go to “Payment Retry & Alerts”, run the retry cycle, then come back — the numbers and action items update.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
