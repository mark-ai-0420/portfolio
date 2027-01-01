import Link from "next/link";
import type { ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import BrandMark from "@/components/BrandMark";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink-primary)] ${className}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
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
    <section
      className={`min-w-0 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] p-4 sm:p-5 ${className}`}
    >
      {(title || right) && (
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-strong)] pb-2.5">
          {title && <h2 className="text-base font-semibold text-[var(--ink-primary)]">{title}</h2>}
          {right}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, tone = "slate" }: { label: string; value: string; tone?: "slate" | "blue" | "rose" }) {
  const tones = {
    slate: "text-[var(--ink-primary)]",
    blue: "text-[var(--ink-accent)]",
    rose: "text-rose-700 dark:text-rose-300",
  } as const;
  return (
    <div className="min-w-0 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)] p-3">
      <div className="break-words font-mono text-xs leading-snug font-medium uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </div>
      <div className={`mt-1 truncate text-xl font-bold tabular-nums ${tones[tone]}`}>{value}</div>
    </div>
  );
}

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] disabled:text-[var(--ink-muted)]";
export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50";
export const inputCls =
  "block min-h-11 w-full min-w-0 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-2 focus:outline-[var(--accent)]/30";

export const tabCls = (active: boolean) =>
  `min-h-11 rounded-none border px-3 py-2 text-sm font-semibold transition ${
    active
      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--surface-page)]"
      : "border-[var(--rule-strong)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
  }`;

/** Shared demo header: back link, title, optional subtitle or one-line key result, Scope CTA, Demo Data badge and Reset Demo. */
export function DemoHeader({
  title,
  subtitle,
  result,
  resetMsg,
  onReset,
  scopeId,
}: {
  title: string;
  subtitle?: string;
  result?: string;
  resetMsg: boolean;
  onReset: () => void;
  scopeId?: string;
}) {
  const scopeHref = scopeId ? `/?scope=${scopeId}#contact` : "/#contact";
  return (
    <>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule-strong)] pb-4">
        <div className="min-w-0">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--ink-accent)] hover:underline"
          >
            <BrandMark className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
            <span>← Back to portfolio</span>
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-3xl text-base text-[var(--ink-secondary)]">{subtitle}</p>
          ) : result ? (
            <p className="mt-2 max-w-3xl text-base text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink-primary)]">Result: </span>
              {result}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <ThemeToggle />
          <Link href={scopeHref} className={btnPrimary}>
            Scope a similar build
          </Link>
          <button type="button" className={btnSecondary} onClick={onReset}>
            Reset Demo
          </button>
        </div>
      </header>
      <div role="status" aria-live="polite" className="mb-3 min-h-5 text-sm font-medium text-[var(--ink-accent)]">
        {resetMsg ? "Demo reset to the initial synthetic dataset." : ""}
      </div>
    </>
  );
}

/** Plain-English business narrative panel: Story -> Problem -> Solution -> Result with guided try-it steps. */
export function DemoStoryBrief({
  activeLabel,
  story,
  problem,
  solution,
  result,
  steps,
  activeStepId,
  onSelectStep,
}: {
  activeLabel?: string;
  story: string;
  problem: string;
  solution: string;
  result: string;
  steps?: { id: string; label: string }[];
  activeStepId?: string;
  onSelectStep?: (id: string) => void;
}) {
  const panes = [
    { num: "01", label: "Story", body: story },
    { num: "02", label: "Problem", body: problem },
    { num: "03", label: "Solution", body: solution },
    { num: "04", label: "Result", body: result },
  ];
  return (
    <section
      aria-label={activeLabel ? `Business story overview: ${activeLabel}` : "Business story overview"}
      className="mb-5 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)]"
    >
      {activeLabel && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-[var(--rule-strong)] bg-[var(--surface-subtle)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
        >
          Scenario: {activeLabel}
        </div>
      )}
      <div className="grid divide-y divide-[var(--rule-strong)] md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {panes.map((pane, idx) => (
          <div
            key={pane.num}
            className={`p-4 ${
              idx === 1 ? "md:border-l md:border-[var(--rule-strong)]" : ""
            } ${
              idx >= 2 ? "md:border-t md:border-[var(--rule-strong)] lg:border-t-0" : ""
            } ${
              idx === 3 ? "md:border-l md:border-[var(--rule-strong)]" : ""
            }`}
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-accent)]">
              {pane.num} {pane.label}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">{pane.body}</p>
          </div>
        ))}
      </div>
      {steps && steps.length > 0 && onSelectStep && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--rule-strong)] bg-[var(--surface-subtle)] px-4 py-3">
          <span className="mr-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
            Try it yourself:
          </span>
          {steps.map((step) => {
            const active = activeStepId === step.id;
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectStep(step.id)}
                className={`min-h-11 rounded-none border px-3 py-1 text-sm font-medium transition ${
                  active
                    ? "border-[var(--invert-bg)] bg-[var(--invert-bg)] text-[var(--invert-ink)]"
                    : "border-[var(--rule-strong)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:bg-[var(--surface-pill)]"
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** Bottom conversion strip linking each demo directly to the matching contact scope. */
export function DemoCtaBar({ title, scopeId }: { title: string; scopeId: string }) {
  return (
    <section className="mt-8 flex flex-col gap-4 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">{title}</h2>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Want a production version wired to your own tools, accounts, and data?
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link href={`/?scope=${scopeId}#contact`} className={btnPrimary}>
          Scope this build →
        </Link>
        <Link href="/#flagships" className={btnSecondary}>
          Back to all work
        </Link>
      </div>
    </section>
  );
}
