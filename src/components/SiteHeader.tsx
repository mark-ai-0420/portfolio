"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import BrandMark from "@/components/BrandMark";

const NAV_ITEMS = [
  { id: "projects", href: "#projects", label: "What I Build" },
  { id: "flagships", href: "#flagships", label: "Live Work" },
  { id: "demos", href: "#demos", label: "Demos" },
  { id: "engagements", href: "#engagements", label: "Engagements" },
];

export default function SiteHeader({ name }: { name: string }) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const ids = [...NAV_ITEMS.map((item) => item.id), "contact"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule-strong)] bg-[var(--surface-page)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#main"
          className="inline-flex min-h-11 min-w-0 items-center gap-2.5 text-base font-bold tracking-tight text-[var(--ink-primary)]"
        >
          <BrandMark className="h-6 w-6 shrink-0" />
          <span className="truncate">{name}</span>
        </a>

        <div className="flex shrink-0 items-center gap-3 lg:gap-5">
          <nav aria-label="Primary" className="hidden items-center lg:flex">
            {NAV_ITEMS.map((n, index) => {
              const active = activeId === n.id;
              return (
                <div key={n.href} className="flex items-center">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="mx-2.5 text-[var(--ink-muted)] select-none"
                    >
                      &middot;
                    </span>
                  )}
                  <a
                    href={n.href}
                    aria-current={active ? "location" : undefined}
                    className={`inline-flex min-h-11 items-center font-mono text-xs font-medium tracking-tight ${
                      active
                        ? "text-[var(--ink-accent)] underline decoration-2 underline-offset-8"
                        : "text-[var(--ink-primary)] hover:text-[var(--ink-accent)] hover:underline hover:underline-offset-8"
                    }`}
                  >
                    {n.label}
                  </a>
                </div>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <a
              href="#contact"
              className="inline-flex min-h-11 shrink-0 items-center rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-ink)]"
            >
              Scope a project
            </a>
          </div>
        </div>
      </div>

      <nav aria-label="Sections" className="border-t border-[var(--rule-subtle)] lg:hidden">
        <ul className="mx-auto flex max-w-[1440px] flex-wrap gap-x-1 px-2 py-1 font-mono text-xs font-medium sm:px-3">
          {NAV_ITEMS.map((n) => {
            const active = activeId === n.id;
            return (
              <li key={n.href} className="shrink-0">
                <a
                  href={n.href}
                  aria-current={active ? "location" : undefined}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center px-2.5 sm:px-3 ${
                    active
                      ? "bg-[var(--surface-pill)] font-semibold text-[var(--ink-accent)] underline decoration-2 underline-offset-4"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
