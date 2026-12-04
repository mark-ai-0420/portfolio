"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { alertText, buildDigest, fmtTime, mkLog, money, reminderText } from "@/lib/ops-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/ops-demo/store";
import type { Member, PaymentStatus } from "@/lib/ops-demo/types";
import { Card, Stat, btnPrimary, btnSecondary } from "./ui";

const STEP_LABELS = ["Attempt 1 → declined", "Reminder sent (SMS + email)", "Attempt 2 → processing", "Outcome"] as const;
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

const badge: Record<PaymentStatus | "retrying", string> = {
  failed: "border-rose-200 bg-rose-50 text-rose-800",
  retrying: "border-amber-300 bg-amber-50 text-amber-900",
  recovered: "border-emerald-200 bg-emerald-50 text-emerald-800",
  escalated: "border-violet-200 bg-violet-50 text-violet-800",
};
const badgeText: Record<PaymentStatus | "retrying", string> = {
  failed: "Failed · queued",
  retrying: "Retrying…",
  recovered: "Recovered",
  escalated: "Escalated to Ops",
};

export default function PaymentsTab() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [active, setActive] = useState<Record<string, number>>({});
  const [previewId, setPreviewId] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const d = buildDigest(state);
  const failedQueue = state.members.filter((m) => m.status === "failed" && active[m.id] === undefined);
  const busy = Object.keys(active).length > 0;
  const preview = state.members.find((m) => m.id === previewId) ?? state.members.find((m) => m.reminderPreview) ?? null;

  const log = (level: "info" | "success" | "warn" | "alert", message: string, salt: string) =>
    update((s) => ({ ...s, log: [mkLog("payments", level, message, new Date().toISOString(), salt), ...s.log].slice(0, 120) }));

  async function retry(id: string, pace = 700) {
    const snap = getSnapshot();
    const m = snap.members.find((x) => x.id === id);
    if (!m || m.status !== "failed") return;
    setActive((a) => ({ ...a, [id]: 0 }));
    try {
      const msgs = [
        `${m.id} ${m.name}: attempt 1 declined (${m.reason}).`,
        `${m.id}: reminder queued via SMS + email (preview only — nothing sent).`,
        `${m.id}: attempt 2 submitted after 48 h grace (simulated clock).`,
      ];
      for (let i = 0; i < 3; i++) {
        if (!alive.current) return;
        setActive((a) => ({ ...a, [id]: i }));
        await sleep(pace);
        if (!alive.current) return;
        log(i === 1 ? "warn" : "info", msgs[i], `${id}-${i}`);
      }
      if (!alive.current) return;
      setActive((a) => ({ ...a, [id]: 3 }));
      await sleep(pace * 0.6);
      if (!alive.current) return;
      const ok = m.outcome === "recover";
      update((s) => ({
        ...s,
        members: s.members.map((x): Member =>
          x.id === id
            ? {
                ...x,
                status: ok ? "recovered" : "escalated",
                attempts: 2,
                reminderPreview: reminderText(x),
                alertPreview: ok ? null : alertText(x),
                lastRunAt: new Date().toISOString(),
              }
            : x,
        ),
      }));
      log(ok ? "success" : "alert", ok ? `${id}: attempt 2 approved → RECOVERED ${money(m.amount)}.` : `${id}: attempt 2 declined → ESCALATED to Ops (Slack + email alert preview created).`, `${id}-out`);
      setPreviewId(id);
    } finally {
      if (alive.current)
        setActive((a) => {
          const n = { ...a };
          delete n[id];
          return n;
        });
    }
  }

  async function cycle() {
    const ids = failedQueue.map((m) => m.id);
    if (!ids.length) return;
    log("info", `Retry cycle started for ${ids.length} failed payment${ids.length > 1 ? "s" : ""}.`, "cycle");
    await Promise.all(ids.map((id, i) => sleep(i * 250).then(() => retry(id, 520))));
    if (alive.current) log("success", "Retry cycle finished — see the AI Daily Ops Summary tab for the roll-up.", "cycle-end");
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="In failed queue" value={`${d.pending} · ${money(d.pendingValue)}`} tone="amber" />
        <Stat label="Recovered" value={`${d.recovered} · ${money(d.recoveredValue)}`} tone="emerald" />
        <Stat label="Escalated" value={`${d.escalated} · ${money(d.escalatedValue)}`} tone="rose" />
        <Stat label="Recovery rate" value={d.recoveryRate === null ? "—" : `${d.recoveryRate}%`} tone="navy" />
        <div className="col-span-2 flex items-stretch lg:col-span-1">
          <button type="button" className={`${btnPrimary} w-full`} onClick={() => void cycle()} disabled={busy || failedQueue.length === 0}>
            {busy ? "Running…" : failedQueue.length ? "▶ Simulate Retry Cycle" : "Queue is clear"}
          </button>
        </div>
      </div>

      <Card title="Failed-payment queue" right={<span className="text-xs text-slate-500">Attempt 1 → reminder → attempt 2 → recovered / escalated</span>}>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {state.members.map((m) => {
            const step = active[m.id];
            const status: PaymentStatus | "retrying" = step !== undefined ? "retrying" : m.status;
            return (
              <li key={m.id} className="min-w-0 rounded-xl border border-slate-200 p-3 sm:p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="break-words font-semibold text-slate-900">
                      {m.name} <span className="font-mono text-xs font-normal text-slate-500">#{m.id}</span>
                    </div>
                    <div className="text-sm text-slate-600">
                      {m.plan} · <span className="font-medium tabular-nums">{money(m.amount)}</span> · {m.reason}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${badge[status]}`}>{badgeText[status]}</span>
                </div>

                {step !== undefined && (
                  <ol className="mt-3 grid gap-1.5 sm:grid-cols-4" aria-label={`Retry progress for ${m.id}`}>
                    {STEP_LABELS.map((label, i) => (
                      <li key={label} className={`rounded-md px-2 py-1.5 text-xs font-medium ${i < step ? "bg-emerald-50 text-emerald-800" : i === step ? "animate-pulse bg-amber-50 text-amber-900" : "bg-slate-50 text-slate-400"}`}>
                        {i < step ? "✓ " : ""}
                        {label}
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" className={btnSecondary} onClick={() => void retry(m.id)} disabled={m.status !== "failed" || step !== undefined}>
                    {m.status === "failed" ? (step !== undefined ? "Running…" : "Trigger Retry") : "Retry complete"}
                  </button>
                  {m.reminderPreview && (
                    <button type="button" className={btnSecondary} onClick={() => setPreviewId(m.id)}>
                      View message previews
                    </button>
                  )}
                  {m.lastRunAt && <span className="text-xs text-slate-500">{m.attempts} attempts · last run {fmtTime(m.lastRunAt)} PHT</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title={preview ? `Message previews — ${preview.name} (#${preview.id})` : "Message previews"} right={<span className="text-xs text-slate-500">Nothing is ever sent</span>}>
        {preview?.reminderPreview ? (
          <div className="grid gap-3 lg:grid-cols-2">
            <pre className="min-w-0 whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-3 font-sans text-sm text-slate-800">{preview.reminderPreview}</pre>
            {preview.alertPreview ? (
              <pre className="min-w-0 whitespace-pre-wrap break-words rounded-lg border border-violet-200 bg-violet-50 p-3 font-sans text-sm text-slate-800">{preview.alertPreview}</pre>
            ) : (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">Recovered on attempt 2 — no ops escalation needed for this member.</div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-600">Run a retry (per row or the full cycle) to see the reminder and ops-alert previews generated for each member.</p>
        )}
      </Card>
    </div>
  );
}
