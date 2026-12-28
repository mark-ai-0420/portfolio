"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CheckIcon, CopyIcon } from "@/components/VisualPreviews";
import { CONTACT, SCOPE_OPTIONS } from "@/data/portfolio";

const linkBtnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-none bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold !text-white hover:bg-[var(--accent-hover)]";
const linkBtnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-5 py-2.5 text-sm font-semibold !text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]";

function getSearchScope(): string {
  const param = new URLSearchParams(window.location.search).get("scope") ?? "";
  return SCOPE_OPTIONS.some((opt) => opt.id === param) ? param : "";
}

function subscribeSearchScope(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

export default function ScopeContactCta() {
  const urlScopeId = useSyncExternalStore(subscribeSearchScope, getSearchScope, () => "");
  const [manualId, setManualId] = useState<string | null>(null);
  const [draftOverride, setDraftOverride] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeId = manualId ?? (urlScopeId || SCOPE_OPTIONS[0].id);
  const selected = SCOPE_OPTIONS.find((opt) => opt.id === activeId) ?? SCOPE_OPTIONS[0];
  const message = draftOverride ?? selected.prefill;

  function handleSelect(id: string) {
    if (!SCOPE_OPTIONS.some((opt) => opt.id === id)) return;
    setManualId(id);
    setDraftOverride(null);
    setCopied(false);
  }

  useEffect(() => {
    function onSelectScope(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string" && SCOPE_OPTIONS.some((opt) => opt.id === detail)) {
        setManualId(detail);
        setDraftOverride(null);
        setCopied(false);
      }
    }
    window.addEventListener("portfolio:select-scope", onSelectScope);
    return () => window.removeEventListener("portfolio:select-scope", onSelectScope);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(selected.subject)}&body=${encodeURIComponent(message)}`;
  const whatsappHref = `${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          Have a project in mind? Pick a scope to start.
        </h2>
        <p className="mt-2 max-w-[65ch] text-base text-[var(--ink-secondary)]">
          Choose what you need help with to pre-fill your email or WhatsApp message. You can edit the note before sending.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Project scope">
        {SCOPE_OPTIONS.map((opt) => {
          const active = opt.id === selected.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(opt.id)}
              className={
                active
                  ? "inline-flex min-h-11 items-center rounded-none border border-[var(--invert-bg)] bg-[var(--invert-bg)] px-4 py-2 text-sm font-semibold !text-[var(--invert-ink)]"
                  : "inline-flex min-h-11 items-center rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium !text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="max-w-3xl space-y-2">
        <label htmlFor="scope-message" className="block text-sm font-semibold text-[var(--ink-primary)]">
          Starter message ({selected.label})
        </label>
        <textarea
          id="scope-message"
          rows={3}
          value={message}
          onChange={(e) => {
            setDraftOverride(e.target.value);
            if (copied) setCopied(false);
          }}
          className="w-full rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="space-y-3">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={mailtoHref} className={linkBtnPrimary}>
            Email {CONTACT.email}
          </a>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={linkBtnSecondary}>
            WhatsApp {CONTACT.phoneDisplay}
          </a>
          <a href={CONTACT.viber} className={linkBtnSecondary}>
            Viber {CONTACT.phoneDisplay} (Viber app required)
          </a>
          <button type="button" onClick={handleCopy} className={linkBtnSecondary}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? "Copied message" : "Copy message for Viber / chat"}</span>
          </button>
        </div>
        <p className="text-sm text-[var(--ink-muted)]">
          What happens next: I read your note, ask 2–3 clarifying questions if needed, and reply with a plain-English scope within 1 business day (UTC+8).
        </p>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Starter message copied to clipboard." : ""}
      </p>
    </div>
  );
}
