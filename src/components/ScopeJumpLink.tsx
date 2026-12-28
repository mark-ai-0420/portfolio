"use client";

import type { ReactNode } from "react";

export default function ScopeJumpLink({
  scopeId,
  className,
  children,
}: {
  scopeId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href="#contact"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("portfolio:select-scope", { detail: scopeId }));
      }}
    >
      {children}
    </a>
  );
}
