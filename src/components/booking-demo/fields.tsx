"use client";

import { useState } from "react";
import { inputCls } from "@/components/ops-demo/ui";

/** Input that edits a local draft and commits on blur / Enter. onCommit returns an error string or null. */
export function DraftField({
  id,
  label,
  value,
  onCommit,
  multiline = false,
  inputMode,
  maxLength,
  className = "",
}: {
  id: string;
  label: string;
  value: string;
  onCommit: (next: string) => string | null;
  multiline?: boolean;
  inputMode?: "decimal" | "numeric" | "text";
  maxLength?: number;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const shown = draft ?? value;

  function commit() {
    if (draft === null) return;
    const e = onCommit(draft);
    if (e) setErr(e);
    else {
      setErr(null);
      setDraft(null);
    }
  }
  const common = {
    id,
    value: shown,
    maxLength,
    "aria-invalid": err ? true : undefined,
    "aria-describedby": err ? `${id}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
  };
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...common}
          rows={4}
          className={inputCls}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setDraft(null);
              setErr(null);
            }
          }}
        />
      ) : (
        <input
          {...common}
          inputMode={inputMode}
          className={inputCls}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur();
            if (e.key === "Escape") {
              setDraft(null);
              setErr(null);
            }
          }}
        />
      )}
      {err && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-rose-700">
          {err} <span className="font-normal text-slate-500">(Esc to revert)</span>
        </p>
      )}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
    >
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-emerald-600" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span>{checked ? "On" : "Off"}</span>
    </button>
  );
}

export function parseMoney(s: string): number | null {
  const t = s.trim();
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(t)) return null;
  return Number(t);
}
export function parseStock(s: string): number | null {
  const t = s.trim();
  if (!/^\d{1,4}$/.test(t)) return null;
  return Number(t);
}
