"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Card, btnPrimary, btnSecondary, inputCls } from "@/components/ops-demo/ui";
import { downloadText } from "@/lib/ops-demo/download";
import {
  OUTCOME_LABEL,
  SCENARIOS,
  actorName,
  addOutput,
  approveGate,
  buildCard,
  cancelGate,
  fmtStamp,
  outputFilename,
  saveEditGate,
  scenarioOf,
  startRun,
  stepRun,
  validateEdit,
  withAudit,
  EDIT_MAX,
  type ActorId,
  type AuditSeed,
  type Outcome,
  type OutputCard,
  type Run,
  type ScenarioId,
} from "@/lib/agency-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/agency-demo/store";

const STEP_MS = 600;

const outcomeTone: Record<Outcome, string> = {
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  edited: "border-sky-200 bg-sky-50 text-sky-800",
  cancelled: "border-slate-300 bg-slate-100 text-slate-700",
};

function OutputView({ card }: { card: OutputCard }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="break-words text-sm font-semibold text-slate-900">{card.title}</div>
          <div className="text-xs text-slate-500">{card.runLabel} · {fmtStamp(card.ts)} PHT · {card.redactions} redaction{card.redactions === 1 ? "" : "s"}</div>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${outcomeTone[card.outcome]}`}>{OUTCOME_LABEL[card.outcome]}</span>
      </div>
      <pre tabIndex={0} aria-label={`Sample output for ${card.runLabel}`} className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">{card.md}</pre>
      <div className="mt-3">
        <button type="button" className={btnPrimary} onClick={() => downloadText(outputFilename(card), card.md, "text/markdown")}>⬇ Download .md</button>
      </div>
    </div>
  );
}

function commit(r: Run, seeds: AuditSeed[], card?: OutputCard) {
  const ts = new Date().toISOString();
  update((st) => {
    let next = withAudit(st, r.label, r.scenarioId, seeds, ts);
    if (card) next = addOutput(next, card);
    return next;
  });
}

export default function RunTab() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [scenarioId, setScenarioId] = useState<ScenarioId>("lead");
  const [hold, setHold] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [editText, setEditText] = useState("");
  const [editErr, setEditErr] = useState("");

  const sc = scenarioOf(scenarioId);
  const busy = !!run && run.status !== "done";

  // Animation: advance one step per tick while running. State is only set inside the timer callback.
  useEffect(() => {
    if (!run || run.status !== "running") return;
    const t = window.setTimeout(() => {
      const res = stepRun(run);
      let nextRun = res.run;
      let card: OutputCard | undefined;
      if (res.finished && nextRun.outcome && nextRun.outcome !== "cancelled") {
        card = buildCard(nextRun, nextRun.outcome, new Date().toISOString());
        nextRun = { ...nextRun, card };
      }
      commit(nextRun, res.audit, card);
      setRun(nextRun);
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [run]);

  function onRun() {
    const label = `Run ${s.runCount + 1}`;
    const { run: r, audit } = startRun(scenarioId, hold, label);
    update((st) => ({ ...st, runCount: st.runCount + 1 }));
    commit(r, audit);
    setEditErr("");
    setRun(r);
  }
  function onApprove() {
    if (!run) return;
    const res = approveGate(run);
    commit(res.run, res.audit);
    setRun(res.run);
  }
  function onStartEdit() {
    if (!run) return;
    setEditText(run.gateDraft);
    setEditErr("");
    setRun({ ...run, status: "editing" });
  }
  function onSaveEdit() {
    if (!run) return;
    const err = validateEdit(editText);
    if (err) {
      setEditErr(err);
      return;
    }
    const res = saveEditGate(run, editText);
    commit(res.run, res.audit);
    setEditErr("");
    setRun(res.run);
  }
  function onCancel() {
    if (!run) return;
    const res = cancelGate(run);
    const card = buildCard(res.run, "cancelled", new Date().toISOString());
    const finalRun = { ...res.run, card };
    commit(finalRun, res.audit, card);
    setEditErr("");
    setRun(finalRun);
  }

  const gateStep = run && run.status === "gate" ? run.steps[run.idx] : null;
  const actors: ActorId[] = run ? Array.from(new Set<ActorId>([...run.steps.map((st) => (st.kind === "work" ? st.actor : ("human" as ActorId))), ...run.log.map((l) => l.actor)])) : [];
  const activeActor: ActorId | null = run && run.status === "running" ? (run.steps[run.idx]?.kind === "work" ? (run.steps[run.idx] as { actor: ActorId }).actor : "chief") : run && (run.status === "gate" || run.status === "editing") ? "human" : null;
  const doneActors = new Set<ActorId>(run ? run.log.map((l) => l.actor) : []);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Card title="1 · Choose a scenario">
          <div role="group" aria-label="Scenario" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
            {SCENARIOS.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={scenarioId === x.id}
                disabled={busy}
                onClick={() => setScenarioId(x.id)}
                className={`min-h-11 min-w-0 rounded-lg border px-3 py-2 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${scenarioId === x.id ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white hover:bg-slate-50"}`}
              >
                <span className="block break-words font-semibold text-slate-900">{x.title}</span>
                <span className="block break-words text-xs text-slate-600">{x.blurb}</span>
              </button>
            ))}
          </div>
          {sc.holdOption && (
            <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={hold} disabled={busy} onChange={(e) => setHold(e.target.checked)} />
              {sc.holdOption}
            </label>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} disabled={busy} onClick={onRun}>▶ Run workflow</button>
            {run && run.status === "done" && (
              <button type="button" className={btnSecondary} onClick={() => setRun(null)}>Clear run</button>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">Simulated. Steps run on a timer, nothing is sent or merged, and no data leaves this page. A run that is still in flight is not resumed after a reload.</p>
        </Card>

        {run && (
          <Card title={`2 · ${run.label}`} right={<span className="text-xs text-slate-500">{run.status === "done" ? (run.outcome ? OUTCOME_LABEL[run.outcome] : "Done") : run.status === "gate" || run.status === "editing" ? "Waiting for approval" : "Running…"}</span>}>
            <div aria-label="Handoff" className="flex flex-wrap items-center gap-1.5">
              {actors.map((a, i) => {
                const active = activeActor === a;
                const done = doneActors.has(a) && !active;
                return (
                  <span key={a} className="inline-flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden className="text-slate-400">→</span>}
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${active ? "animate-pulse border-amber-300 bg-amber-50 text-amber-900" : done ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-50 text-slate-500"}`}>{actorName(a)}</span>
                  </span>
                );
              })}
            </div>

            {(gateStep || run.status === "editing") && (
              <div role="region" aria-label="Approval gate" className="mt-4 min-w-0 rounded-xl border-2 border-amber-300 bg-amber-50 p-3 sm:p-4">
                <div className="text-sm font-bold text-amber-900">Approval gate · {run.steps[run.idx] && run.steps[run.idx].kind === "gate" ? (run.steps[run.idx] as { prompt: string }).prompt : ""}</div>
                {run.status === "gate" ? (
                  <>
                    <pre aria-label="Draft awaiting approval" className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-amber-200 bg-white p-3 font-sans text-sm text-slate-800">{run.gateDraft}</pre>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={btnPrimary} onClick={onApprove}>Approve</button>
                      <button type="button" className={btnSecondary} onClick={onStartEdit}>Edit</button>
                      <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={onCancel}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <div className="mt-2">
                    <label htmlFor="gate-edit" className="mb-1 block text-sm font-medium text-slate-700">Edit the draft (max {EDIT_MAX} characters)</label>
                    <textarea id="gate-edit" rows={7} maxLength={EDIT_MAX + 50} className={`${inputCls} font-sans`} value={editText} onChange={(e) => setEditText(e.target.value)} aria-invalid={!!editErr} aria-describedby={editErr ? "gate-edit-err" : undefined} />
                    {editErr && <p id="gate-edit-err" role="alert" className="mt-1 text-xs font-medium text-rose-700">{editErr}</p>}
                    <p className="mt-1 text-xs text-slate-600">Common emails, phone numbers, links and tokens are redacted before the output is stored.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={btnPrimary} onClick={onSaveEdit}>Save edit &amp; continue</button>
                      <button type="button" className={btnSecondary} onClick={() => { setRun({ ...run, status: "gate" }); setEditErr(""); }}>Back</button>
                      <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={onCancel}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div role="log" aria-live="polite" aria-label="Live log" className="mt-4 max-h-72 min-w-0 overflow-y-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed">
              {run.log.length === 0 && <div className="text-slate-400">Starting…</div>}
              {run.log.map((l, i) => (
                <div key={i} className={`break-words ${l.kind === "decision" ? "text-sky-300" : l.kind === "gate" ? "text-amber-300" : "text-emerald-200"}`}>
                  <span className="text-slate-400">{String(i + 1).padStart(2, "0")} </span>
                  {l.from && l.from !== l.actor ? <span className="text-slate-400">{actorName(l.from)} → </span> : null}
                  <span className="font-semibold">{actorName(l.actor)}:</span> {l.text}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Card title="3 · Redacted sample output" right={<span className="text-xs text-slate-500">Every outcome produces a card</span>}>
          {run?.card ? (
            <OutputView card={run.card} />
          ) : (
            <p className="text-sm text-slate-600">Run a workflow and decide at the gate. The result appears here as a redacted .md card you can download. A cancelled run also produces a card, marked as not released.</p>
          )}
        </Card>
        <Card title={`Recent outputs (${s.outputs.length})`}>
          {s.outputs.length === 0 ? (
            <p className="text-sm text-slate-600">No saved outputs yet. Finished runs are kept in this browser until you reset the demo.</p>
          ) : (
            <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
              {s.outputs.map((o) => (
                <li key={o.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5">
                  <div className="min-w-0">
                    <div className="break-words text-sm font-medium text-slate-900">{o.runLabel} · {o.title}</div>
                    <div className="text-xs text-slate-500">{OUTCOME_LABEL[o.outcome]} · {fmtStamp(o.ts)} PHT</div>
                  </div>
                  <button type="button" className={btnSecondary} onClick={() => downloadText(outputFilename(o), o.md, "text/markdown")}>⬇ .md</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
