"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function readTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribeTheme(onChange: () => void) {
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (!saved) {
        document.documentElement.classList.toggle("dark", mql.matches);
        onChange();
      }
    } catch {
      // Ignore storage restrictions
    }
  };
  window.addEventListener("portfolio:theme-change", onChange);
  window.addEventListener("storage", onChange);
  mql.addEventListener("change", onSystemChange);
  return () => {
    window.removeEventListener("portfolio:theme-change", onChange);
    window.removeEventListener("storage", onChange);
    mql.removeEventListener("change", onSystemChange);
  };
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as Theme);

  function toggle() {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      // Ignore storage restrictions
    }
    window.dispatchEvent(new Event("portfolio:theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-none border border-[var(--rule-strong)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-ink)] ${className}`}
    >
      {theme === "dark" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
        </svg>
      )}
    </button>
  );
}
