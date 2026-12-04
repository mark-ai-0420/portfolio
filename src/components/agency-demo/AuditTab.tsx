"use client";

import { useState, useSyncExternalStore } from "react";
import { Card, Stat, btnSecondary, inputCls } from "@/components/ops-demo/ui";
import { ACTOR_IDS, GATE_LABEL, GUARDRAILS, RESULT_LABEL, actorName, fmtTs, type ActorId, type GateKind, type ResultKind } from "@/lib/agency-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/agency-demo/store";

const gateTone: Record<GateKind, string> = {
  none: "border-slate-200 bg-slate-50 text-slate-600",
  required: "border-amber-300 bg-amber-50 text-amber-900",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  edited: "border-sky-200 bg-sky-50 text-sky-800",
  cancelled: "border-slate-300 bg-slate-100 text-slate-700",
  blocked: "border-rose-200 bg-rose-50 text-rose-800",
};
const resultTone: Record<ResultKind, string> = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
  paused: "border-amber-300 bg-amber-50 text-amber-900",
  cancelled: "border-slate-300 bg-slate-100 text-slate-700",
  blocked: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function AuditTab() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [actor, setActor] = useState<"all" | ActorId>("all");
  const [gate, setGate] = useState<"all" | GateKind>("all");
  const [result, setResult] = useState<"all" | ResultKind>("all");

  const shown = s.audit.filter((a) => (actor === "all" || a.actor === actor) && (gate === "all" || a.gate === gate) && (result === "all" || a.result === result));
  const count = (g: GateKind) => s.audit.filter((a) => a.gate === g).length;
  const filtered = actor !== "all" || gate !== "all" || result !== "all";

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Actions logged" value={String(s.audit.length)} tone="navy" />
          <Stat label="Gates approved" value={String(count("approved") + count("edited"))} tone="emerald" />
          <Stat label="Cancelled" value={String(count("cancelled"))} tone="slate" />
          <Stat label="Blocked by policy" value={String(count("blocked"))} tone="rose" />
        </div>
        <Card title="Audit timeline" right={<span className="text-xs text-slate-500" role="status" aria-live="polite">Showing {shown.length} of {s.audit.length}</span>}>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="min-w-0">
              <label htmlFor="f-actor" className="mb-1 block text-sm font-medium text-slate-700">Actor</label>
              <select id="f-actor" className={inputCls} value={actor} onChange={(e) => setActor(e.target.value as "all" | ActorId)}>
                <option value="all">All actors</option>
                {ACTOR_IDS.map((a) => (
                  <option key={a} value={a}>{actorName(a)}</option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="f-gate" className="mb-1 block text-sm font-medium text-slate-700">Gate</label>
              <select id="f-gate" className={inputCls} value={gate} onChange={(e) => setGate(e.target.value as "all" | GateKind)}>
                <option value="all">All gates</option>
                {(Object.keys(GATE_LABEL) as GateKind[]).map((g) => (
                  <option key={g} value={g}>{GATE_LABEL[g]}</option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="f-result" className="mb-1 block text-sm font-medium text-slate-700">Result</label>
              <select id="f-result" className={inputCls} value={result} onChange={(e) => setResult(e.target.value as "all" | ResultKind)}>
                <option value="all">All results</option>
                {(Object.keys(RESULT_LABEL) as ResultKind[]).map((r) => (
                  <option key={r} value={r}>{RESULT_LABEL[r]}</option>
                ))}
              </select>
            </div>
          </div>
          {filtered && (
            <div className="mt-3">
              <button type="button" className={btnSecondary} onClick={() => { setActor("all"); setGate("all"); setResult("all"); }}>Clear filters</button>
            </div>
          )}
          {shown.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              No entries match these filters.
            </div>
          ) : (
            <ol className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
              {shown.map((a) => (
                <li key={a.id} className="min-w-0 rounded-xl border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 text-sm font-semibold text-slate-900">{actorName(a.actor)}</div>
                    <div className="text-xs text-slate-500">{a.runLabel} · {fmtTs(a.ts)} PHT</div>
                  </div>
                  <p className="mt-1 break-words text-sm text-slate-700">{a.action}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${gateTone[a.gate]}`}>Gate: {GATE_LABEL[a.gate]}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${resultTone[a.result]}`}>Result: {RESULT_LABEL[a.result]}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Card title="Hard guardrails">
          <ol className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
            {GUARDRAILS.map((g, i) => (
              <li key={g.title} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-sm font-bold text-[#0f2a4a]">{i + 1}. {g.title}</div>
                <p className="mt-1 break-words text-sm text-slate-700">{g.body}</p>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Redaction policy">
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
            <li>Common emails, phone numbers, links and tokens are redacted on stored output and on anything a human types at a gate.</li>
            <li>Replaced with placeholders such as [email redacted], [phone redacted], [link redacted] and [token redacted].</li>
            <li>Names of real people, organisations and internal systems are generalised (for example, Lead A).</li>
            <li>The audit log keeps who did what and which gate applied, never the sensitive content itself.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
