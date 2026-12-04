import Link from "next/link";
import type { ReactNode } from "react";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 ${className}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-blue-600" />
      Demo Data
    </span>
  );
}

export function Card({
  title,
  right,
  children,
  className = "",
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded-lg border border-slate-200 bg-white p-4 sm:p-5 ${className}`}>
      {(title || right) && (
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
          {right}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, tone = "slate" }: { label: string; value: string; tone?: "slate" | "blue" | "rose" }) {
  const tones = {
    slate: "text-slate-900",
    blue: "text-blue-700",
    rose: "text-rose-700",
  } as const;
  return (
    <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-1 truncate text-xl font-bold ${tones[tone]}`}>{value}</div>
    </div>
  );
}

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500";
export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-50";
export const inputCls =
  "block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30";

export const tabCls = (active: boolean) =>
  `min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition ${active ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"}`;

/** Shared demo header: back link, title, one-line key result, Demo Data badge and Reset Demo. */
export function DemoHeader({ title, result, resetMsg, onReset }: { title: string; result: string; resetMsg: boolean; onReset: () => void }) {
  return (
    <>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-blue-700 hover:underline">
            ← Back to portfolio
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          <p className="mt-2 max-w-3xl text-base text-slate-700">
            <span className="font-semibold text-slate-900">Result: </span>
            {result}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <button type="button" className={btnSecondary} onClick={onReset}>
            Reset Demo
          </button>
        </div>
      </header>
      <div role="status" aria-live="polite" className="mb-3 min-h-5 text-sm font-medium text-blue-700">
        {resetMsg ? "Demo reset to the initial synthetic dataset." : ""}
      </div>
    </>
  );
}
