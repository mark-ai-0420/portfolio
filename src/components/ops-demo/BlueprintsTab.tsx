"use client";

import { useState } from "react";
import { Card, btnSecondary } from "./ui";

export interface BlueprintFile {
  filename: string;
  title: string;
  description: string;
  content: string;
  mime: string;
  bytes: number;
  note: string;
}

export default function BlueprintsTab({ files }: { files: BlueprintFile[] }) {
  const [open, setOpen] = useState<string | null>(files[0]?.filename ?? null);
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <p className="text-sm text-slate-600">
        Static files served from this site — no database or automation platform is contacted. Endpoints use <code className="rounded bg-slate-100 px-1">example.com</code> placeholders and contain no credentials; connect your own accounts after import.
      </p>
      {files.map((f) => {
        const isOpen = open === f.filename;
        const lines = f.content.split("\n");
        const shown = isOpen ? lines.slice(0, 80).join("\n") : "";
        return (
          <Card key={f.filename} title={<span className="break-all font-mono text-sm">{f.filename}</span>} right={<span className="text-xs text-slate-500">{(f.bytes / 1024).toFixed(1)} KB · {lines.length} lines</span>}>
            <p className="text-sm font-medium text-slate-800">{f.title}</p>
            <p className="mt-1 text-sm text-slate-600">{f.description}</p>
            <p className="mt-1 text-xs text-amber-800">{f.note}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a className={btnSecondary} href={`/blueprints/${f.filename}`} download={f.filename}>
                ⬇ Download {f.filename.split(".").pop()?.toUpperCase()}
              </a>
              <button type="button" className={btnSecondary} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.filename)}>
                {isOpen ? "Hide preview" : "Show preview"}
              </button>
            </div>
            {isOpen && (
              <div className="mt-3">
                <pre tabIndex={0} aria-label={`Preview of ${f.filename}`} className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">
                  {shown}
                  {lines.length > 80 ? `\n… ${lines.length - 80} more lines in the download` : ""}
                </pre>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
