"use client";

import { useState } from "react";
import { Card } from "@/components/ops-demo/ui";
import { CAPS, ROLES, roleOf, type ActorId, type Perm, type RoleId } from "@/lib/agency-demo/engine";

const GRID: RoleId[] = ["scout", "research", "content", "archivist", "chief", "infra", "video", "dev", "qa"];
// Cell centres (percent) for the connector lines, in GRID order.
const CENTRES = [
  [16.7, 16.7], [50, 16.7], [83.3, 16.7],
  [16.7, 50], [50, 50], [83.3, 50],
  [16.7, 83.3], [50, 83.3], [83.3, 83.3],
];

const permStyle: Record<Perm, string> = {
  auto: "border-emerald-200 bg-emerald-50 text-emerald-800",
  gate: "border-amber-300 bg-amber-50 text-amber-900",
  never: "border-slate-300 bg-slate-100 text-slate-600",
};
const permText: Record<Perm, string> = { auto: "Auto", gate: "Needs approval", never: "Never" };

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className="min-w-0">
      <h4 className={`text-xs font-semibold uppercase tracking-wide ${tone}`}>{title}</h4>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {items.map((i) => (
          <li key={i} className="break-words">{i}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ArchitectureTab() {
  const [sel, setSel] = useState<ActorId>("chief");
  const role = roleOf(sel);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      <Card title="Hub-and-spoke agent team" right={<span className="text-xs text-slate-500">Select a role</span>}>
        <p className="mb-3 text-sm text-slate-600">One coordinator routes work to specialist roles. Every outward action passes the human approver.</p>
        <div className="relative min-w-0">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
            {CENTRES.map(([x, y], i) =>
              i === 4 ? null : <line key={i} x1={50} y1={50} x2={x} y2={y} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />,
            )}
          </svg>
          <div role="group" aria-label="Agent roles" className="relative grid min-w-0 grid-cols-3 gap-x-2 gap-y-5">
            {GRID.map((id) => {
              const r = roleOf(id);
              const hub = id === "chief";
              const active = sel === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSel(id)}
                  className={`flex min-h-[4.5rem] min-w-0 flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    hub ? "border-[#0f2a4a] bg-[#0f2a4a] text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                  } ${active ? "ring-4 ring-emerald-300" : ""}`}
                >
                  <span className="break-words text-xs font-bold leading-tight sm:text-sm">{r.name}</span>
                  <span className={`mt-0.5 break-words text-[10px] leading-tight sm:text-xs ${hub ? "text-slate-200" : "text-slate-500"}`}>{r.tag}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5 flex min-w-0 flex-col items-center gap-1">
          <span aria-hidden className="text-xs text-slate-400">▲ every send, merge or publish ▲</span>
          <button
            type="button"
            aria-pressed={sel === "human"}
            onClick={() => setSel("human")}
            className={`min-h-11 w-full min-w-0 rounded-xl border-2 border-dashed border-emerald-600 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${sel === "human" ? "ring-4 ring-emerald-300" : ""}`}
          >
            Human approver · approval gate
          </button>
        </div>
      </Card>

      <Card title={role.name} right={<span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">{role.tag}</span>}>
        <div aria-live="polite" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <p className="break-words text-sm text-slate-700">{role.scope}</p>
          <List title="May do on its own" items={role.auto} tone="text-emerald-700" />
          <List title="Needs human approval" items={role.gated} tone="text-amber-700" />
          <List title="Never" items={role.never} tone="text-slate-600" />
        </div>
      </Card>

      <div className="min-w-0 lg:col-span-2">
        <Card title="Permission matrix" right={<span className="text-xs text-slate-500">Generic draft-first, read-only principles</span>}>
          <div tabIndex={0} role="region" aria-label="Permission matrix table" className="max-w-full min-w-0 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[34rem] border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Role</th>
                  {CAPS.map((c) => (
                    <th key={c.id} scope="col" className="px-2 py-2 font-semibold">{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROLES.filter((r) => r.perms).map((r) => (
                  <tr key={r.id} className={`border-t border-slate-200 ${sel === r.id ? "bg-emerald-50/60" : ""}`}>
                    <th scope="row" className="px-3 py-2 font-semibold text-slate-900">{r.name}</th>
                    {r.perms!.map((p, i) => (
                      <td key={CAPS[i].id} className="px-2 py-2">
                        <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${permStyle[p]}`}>{permText[p]}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">Auto = may act alone. Needs approval = drafts only until a human decides. Never = blocked by policy. The human approver is the only role that merges or changes production.</p>
        </Card>
      </div>
    </div>
  );
}
