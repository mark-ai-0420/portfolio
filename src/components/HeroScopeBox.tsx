"use client";

import { useState } from "react";
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@/components/VisualPreviews";
import { CONTACT, SCOPE_OPTIONS } from "@/data/portfolio";

const HERO_TABS = [
  { id: "audit", label: "Audit" },
  { id: "automation", label: "Automation Sprint" },
  { id: "ai-workflows", label: "AI Workflow" },
  { id: "web-app", label: "Web App" },
] as const;

export default function HeroScopeBox() {
  const [activeId, setActiveId] = useState<string>("automation");
  const [note, setNote] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const selected = SCOPE_OPTIONS.find((opt) => opt.id === activeId) ?? SCOPE_OPTIONS[1];
  const outgoingMessage = note.trim().length > 0 ? note.trim() : selected.prefill;

  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(selected.subject)}&body=${encodeURIComponent(outgoingMessage)}`;
  const whatsappHref = `${CONTACT.whatsapp}?text=${encodeURIComponent(outgoingMessage)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(outgoingMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)]">
      <div
        role="group"
        aria-label="Project scope"
        className="grid grid-cols-2 border-b border-[var(--rule-strong)] sm:flex"
      >
        {HERO_TABS.map((tab, idx) => {
          const active = tab.id === activeId;
          const borderClasses = [
            idx % 2 === 0 ? "max-sm:border-r" : "",
            idx < 2 ? "max-sm:border-b" : "",
            idx < HERO_TABS.length - 1 ? "sm:border-r" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setActiveId(tab.id);
                if (copied) setCopied(false);
              }}
              className={`min-h-11 px-2.5 py-2.5 text-center text-[13px] leading-tight whitespace-nowrap sm:flex-auto border-[var(--rule-strong)] ${borderClasses} ${
                active
                  ? "bg-[var(--invert-bg)] font-semibold text-[var(--invert-ink)]"
                  : "bg-[var(--surface-elevated)] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div>
          <label htmlFor="hero-scope-note" className="sr-only">
            Describe your {selected.label.toLowerCase()} project
          </label>
          <textarea
            id="hero-scope-note"
            rows={5}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (copied) setCopied(false);
            }}
            placeholder="Describe the workflow or bottleneck you want automated..."
            className="w-full resize-y rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={mailtoHref}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-none bg-[var(--accent)] px-3 py-2 text-sm font-semibold whitespace-nowrap !text-white hover:bg-[var(--accent-hover)]"
          >
            <span>Email Mark</span>
            <ArrowRightIcon className="h-4 w-4" />
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-sm font-semibold whitespace-nowrap !text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
          >
            <span>WhatsApp</span>
            <ArrowRightIcon className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-sm font-semibold whitespace-nowrap !text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
          >
            {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
            <span>{copied ? "Copied" : "Copy for Viber"}</span>
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {copied ? "Scope note copied to clipboard for Viber." : ""}
        </p>
      </div>

      <div className="border-t border-[var(--rule-strong)] px-4 py-3 text-[13px] leading-snug text-[var(--ink-secondary)] sm:px-5">
        Written scope · Fixed or milestone · Direct principal access
      </div>
    </div>
  );
}
