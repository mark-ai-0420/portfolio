"use client";

import { useRef, useState, useSyncExternalStore, useEffect } from "react";
import {
  AU_STATES,
  BLANK_INTAKE,
  PRESETS,
  SERVICES,
  URGENCY,
  buildQuote,
  fmtTime,
  mkLog,
  money,
  nextQuoteId,
  quoteToJson,
  quoteToMarkdown,
  validateIntake,
} from "@/lib/ops-demo/engine";
import { downloadText } from "@/lib/ops-demo/download";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/ops-demo/store";
import type { Intake, Quote, ServiceKey, Urgency } from "@/lib/ops-demo/types";
import { Card, btnPrimary, btnSecondary, inputCls } from "./ui";

const STEPS = [
  { key: "webhook", label: "Webhook Received" },
  { key: "validate", label: "Validate & Scope" },
  { key: "quote", label: "Generate Branded Quote" },
  { key: "handoff", label: "CRM + Drive Folder Handoff" },
] as const;

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export default function QuoteTab() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [intake, setIntake] = useState<Intake>(BLANK_INTAKE);
  const [presetKey, setPresetKey] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Intake, string>>>({});
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1); // index of the step currently running; STEPS.length = all done
  const [details, setDetails] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const selected: Quote | undefined = state.quotes.find((q) => q.id === selectedId) ?? state.quotes[0];

  function set<K extends keyof Intake>(key: K, value: Intake[K]) {
    setIntake((p) => ({ ...p, [key]: value }));
    setPresetKey(null);
  }

  function applyPreset(key: string) {
    const p = PRESETS.find((x) => x.key === key);
    if (!p) return;
    setIntake(p.intake);
    setPresetKey(key);
    setErrors({});
  }

  async function run() {
    if (running) return;
    const e = validateIntake(intake);
    setErrors(e);
    if (Object.keys(e).length) return;

    setRunning(true);
    setDetails([]);
    try {
    const snapshot = getSnapshot();
    const id = nextQuoteId(snapshot.quotes);
    const startIso = new Date().toISOString();
    const quote = buildQuote({ ...intake, businessName: intake.businessName.trim(), contactName: intake.contactName.trim(), suburb: intake.suburb.trim() }, id, startIso);

    const msgs = [
      `POST /webhook/site-visit-intake → 200 OK · payload ${JSON.stringify(intake).length} bytes (simulated)`,
      `6/6 required fields valid · scope: ${SERVICES[intake.service].label} · ${intake.quantity} ${SERVICES[intake.service].unit} · ${URGENCY[intake.urgency].label}`,
      `${quote.id} generated · ${quote.lines.length} line items · total ${money(quote.total)} incl. GST`,
      `CRM deal ${quote.crmId} created · Drive folder ${quote.driveFolder} (both simulated)`,
    ];

    for (let i = 0; i < STEPS.length; i++) {
      if (!alive.current) return;
      setStep(i);
      await sleep(650);
      if (!alive.current) return;
      setDetails((d) => [...d, msgs[i]]);
      update((s) => ({
        ...s,
        log: [mkLog("quote", i === STEPS.length - 1 ? "success" : "info", `${quote.id} · ${STEPS[i].label}: ${msgs[i]}`, new Date().toISOString(), `q${i}`), ...s.log].slice(0, 120),
      }));
    }
    if (!alive.current) return;
    update((s) => ({ ...s, quotes: [quote, ...s.quotes] }));
    setSelectedId(quote.id);
    setStep(STEPS.length);
    } finally {
      if (alive.current) setRunning(false);
    }
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      <Card title="1 · Site-visit intake" right={<span className="text-xs text-slate-500">Fake data only — stays in your browser</span>}>
        <div className="mb-4">
          <p className="mb-2 text-sm font-medium text-slate-700">One-click presets</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => applyPreset(p.key)}
                aria-pressed={presetKey === p.key}
                className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm transition ${
                  presetKey === p.key ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white hover:bg-slate-50"
                }`}
              >
                <span className="block font-semibold text-slate-900">{p.title}</span>
                <span className="block text-xs text-slate-600">{p.blurb}</span>
              </button>
            ))}
          </div>
        </div>

        <form
          noValidate
          onSubmit={(ev) => {
            ev.preventDefault();
            void run();
          }}
          className="grid gap-3 sm:grid-cols-2"
        >
          <Field label="Business" error={errors.businessName} id="businessName">
            <input id="businessName" className={inputCls} value={intake.businessName} onChange={(e) => set("businessName", e.target.value)} placeholder="e.g. Example Electrical (Demo)" maxLength={80} />
          </Field>
          <Field label="Contact (fake name)" error={errors.contactName} id="contactName">
            <input id="contactName" className={inputCls} value={intake.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="e.g. Alex Morgan (Demo)" maxLength={80} />
          </Field>
          <Field label="Suburb" error={errors.suburb} id="suburb">
            <input id="suburb" className={inputCls} value={intake.suburb} onChange={(e) => set("suburb", e.target.value)} placeholder="e.g. Glenelg" maxLength={60} />
          </Field>
          <Field label="State" id="state">
            <select id="state" className={inputCls} value={intake.state} onChange={(e) => set("state", e.target.value)}>
              {AU_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Service" id="service">
            <select id="service" className={inputCls} value={intake.service} onChange={(e) => set("service", e.target.value as ServiceKey)}>
              {Object.entries(SERVICES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Size (${SERVICES[intake.service].unit})`} error={errors.quantity} id="quantity">
            <input
              id="quantity"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              className={inputCls}
              value={Number.isNaN(intake.quantity) ? "" : intake.quantity}
              onChange={(e) => set("quantity", e.target.value === "" ? NaN : Number(e.target.value))}
            />
          </Field>
          <Field label="Timeline" id="urgency" className="sm:col-span-2">
            <select id="urgency" className={inputCls} value={intake.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
              {Object.entries(URGENCY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Site notes" id="notes" className="sm:col-span-2">
            <textarea id="notes" rows={3} className={inputCls} value={intake.notes} onChange={(e) => set("notes", e.target.value)} maxLength={300} placeholder="Access, constraints, customer requests…" />
          </Field>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" className={btnPrimary} disabled={running}>
              {running ? "Running…" : "▶ Run Automation"}
            </button>
            <button
              type="button"
              className={btnSecondary}
              disabled={running}
              onClick={() => {
                setIntake(BLANK_INTAKE);
                setPresetKey(null);
                setErrors({});
              }}
            >
              Clear form
            </button>
          </div>
          {Object.keys(errors).length > 0 && (
            <p role="alert" className="text-sm font-medium text-rose-700 sm:col-span-2">
              Fix the highlighted fields, or pick a preset, then run again.
            </p>
          )}
        </form>
      </Card>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Card title="2 · Automation pipeline">
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-2" aria-live="polite">
            {STEPS.map((s, i) => {
              const done = step > i;
              const active = step === i;
              return (
                <li key={s.key} className={`rounded-lg border p-3 text-sm ${done ? "border-emerald-200 bg-emerald-50" : active ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"}`}>
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <span
                      aria-hidden
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${done ? "bg-emerald-600" : active ? "animate-pulse bg-amber-500" : "bg-slate-400"}`}
                    >
                      {done ? "✓" : i + 1}
                    </span>
                    <span className="min-w-0 break-words">{s.label}</span>
                    <span className="ml-auto shrink-0 text-xs font-medium text-slate-500">{done ? "done" : active ? "running…" : "waiting"}</span>
                  </div>
                  {details[i] && <p className="mt-1.5 break-words pl-8 text-xs text-slate-600">{details[i]}</p>}
                </li>
              );
            })}
          </ol>
          {step === -1 && <p className="mt-3 text-sm text-slate-600">Pick a preset (or fill the form) and press <strong>Run Automation</strong>.</p>}
        </Card>

        <Card
          title={selected ? `3 · Quote preview — ${selected.id}` : "3 · Quote preview"}
          right={
            selected && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnSecondary} onClick={() => downloadText(`${selected.id}.md`, quoteToMarkdown(selected), "text/markdown")}>
                  ⬇ .md
                </button>
                <button type="button" className={btnSecondary} onClick={() => downloadText(`${selected.id}.json`, quoteToJson(selected), "application/json")}>
                  ⬇ .json
                </button>
              </div>
            )
          }
        >
          {selected ? (
            <>
              <div className="rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-start justify-between gap-2 rounded-t-xl bg-[#0f2a4a] p-4 text-white">
                  <div className="min-w-0">
                    <div className="text-xs uppercase tracking-wider text-emerald-300">Quote · Demo Data</div>
                    <div className="break-words text-lg font-bold">{selected.intake.businessName}</div>
                    <div className="break-words text-sm text-slate-200">
                      {selected.intake.contactName} · {selected.intake.suburb}, {selected.intake.state}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-200">
                    <div className="font-semibold text-white">{selected.id}</div>
                    <div>Valid until {selected.validUntil}</div>
                  </div>
                </div>
                <div className="overflow-x-auto p-3 sm:p-4">
                  <table className="w-full min-w-[18rem] text-sm">
                    <tbody>
                      {selected.lines.map((l) => (
                        <tr key={l.label} className="border-b border-slate-100 align-top">
                          <td className="py-2 pr-3">
                            <div className="font-medium text-slate-900">{l.label}</div>
                            <div className="text-xs text-slate-500">{l.detail}</div>
                          </td>
                          <td className="whitespace-nowrap py-2 text-right tabular-nums">{money(l.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className="pt-2 text-slate-600">GST (10%)</td>
                        <td className="pt-2 text-right tabular-nums">{money(selected.gst)}</td>
                      </tr>
                      <tr className="font-bold text-[#0f2a4a]">
                        <td className="pt-1">Total (AUD)</td>
                        <td className="pt-1 text-right tabular-nums">{money(selected.total)}</td>
                      </tr>
                      <tr className="text-emerald-700">
                        <td className="pt-1">Deposit to confirm (20%)</td>
                        <td className="pt-1 text-right tabular-nums">{money(selected.deposit)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="break-words rounded-b-xl bg-slate-50 px-4 py-2 text-xs text-slate-600">
                  CRM: {selected.crmId} · Drive: {selected.driveFolder} <span className="text-slate-400">(simulated)</span>
                </div>
              </div>

              <h4 className="mt-4 text-sm font-semibold text-slate-800">All quotes in this demo ({state.quotes.length})</h4>
              <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-1.5">
                {state.quotes.map((q) => (
                  <li key={q.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedId(q.id)}
                      aria-pressed={q.id === selected.id}
                      className={`flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm ${q.id === selected.id ? "border-emerald-600 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`}
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-semibold">{q.id}</span> · {q.intake.businessName.replace(" (Demo)", "")}
                      </span>
                      <span className="shrink-0 tabular-nums text-slate-700">{money(q.total)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-slate-600">No quotes yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Field({ label, id, error, children, className = "" }: { label: string; id: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}

export function RunLog() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const colors = { info: "text-slate-300", success: "text-emerald-300", warn: "text-amber-300", alert: "text-rose-300" } as const;
  return (
    <Card title="Live run log" right={<span className="text-xs text-slate-500">{state.log.length} events · times in PHT (UTC+8)</span>}>
      <div role="log" aria-live="polite" className="max-h-72 overflow-y-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed">
        {state.log.map((l) => (
          <div key={l.id} className={`break-words ${colors[l.level]}`}>
            <span className="text-slate-500">{fmtTime(l.ts)}</span> <span className="uppercase text-slate-400">[{l.source}]</span> {l.message}
          </div>
        ))}
      </div>
    </Card>
  );
}
