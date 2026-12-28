export function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export function DownloadIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

export function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="11" height="11" rx="0" />
      <path d="M5 15H4V4h11v1" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

export function CalculatorIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="4" width="16" height="16" />
      <path d="M4 9h16M9 13h2M13 13h2M9 16.5h2M13 16.5h2" />
    </svg>
  );
}

export function WorkflowIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="7" height="5" />
      <rect x="14" y="10" width="7" height="5" />
      <rect x="3" y="15" width="7" height="5" />
      <path d="M10 6.5h7V10M10 17.5h7V15" />
    </svg>
  );
}

export function CompassIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2.2 5-4.8 2 2.2-5 4.8-2Z" />
    </svg>
  );
}

export function MapPortalIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20V6.5Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

export function FlagshipPreview({ project }: { project: "hap" | "agy" | "tulong" | "brgy" }) {
  const host =
    project === "hap"
      ? "hap-installments.vercel.app"
      : project === "agy"
        ? "agy-codex · routes.json"
        : project === "tulong"
          ? "tulongph.vercel.app"
          : "ag-brgy-connect.vercel.app";

  const plateCode =
    project === "hap"
      ? "PLT-01"
      : project === "agy"
        ? "PLT-02"
        : project === "tulong"
          ? "PLT-03"
          : "PLT-04";

  return (
    <div
      aria-hidden="true"
      className="mb-5 overflow-hidden rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--rule-strong)] bg-[var(--surface-page)] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[12px] font-semibold text-[var(--ink-primary)] tabular-nums">
            {plateCode}
          </span>
          <span className="h-3 w-px bg-[var(--rule-strong)]" />
          <span className="truncate font-mono text-[12px] text-[var(--ink-muted)]">{host}</span>
        </div>
        <span
          className={`h-2 w-2 shrink-0 ${
            project === "tulong" ? "bg-[var(--amber)]" : "bg-[var(--status-ok)]"
          }`}
        />
      </div>

      <div className="p-3.5">
        {project === "hap" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--ink-primary)]">
                Installment Estimator
              </span>
              <span className="border border-[var(--accent)] bg-[var(--surface-pill)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--ink-accent)] tabular-nums">
                3% / mo fixed
              </span>
            </div>
            <div className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] p-2.5 space-y-2">
              <div className="flex items-center justify-between font-mono text-[12px] text-[var(--ink-secondary)] tabular-nums">
                <span>₱5K</span>
                <span className="font-semibold text-[var(--ink-primary)]">₱25,000 · 6 mos</span>
                <span>₱100K</span>
              </div>
              <div className="relative h-2 border border-[var(--rule-strong)] bg-[var(--surface-subtle)]">
                <div className="h-full w-2/5 bg-[var(--accent)]" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12px]">
                <div className="border border-[var(--rule-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-medium text-[var(--ink-primary)]">
                  Option A · Standard
                </div>
                <div className="border border-[var(--accent)] bg-[var(--surface-pill)] px-2 py-1 font-medium text-[var(--ink-accent)]">
                  Option B · Advance
                </div>
              </div>
            </div>
          </div>
        )}

        {project === "agy" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] font-semibold text-[var(--ink-primary)]">
                multi-agent harness
              </span>
              <span className="border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--status-ok)]">
                spec_gate PASS
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Architect", sub: "AGY Plan" },
                { label: "Implement", sub: "Codex CLI" },
                { label: "Review", sub: "Fresh PR" },
              ].map((step) => (
                <div
                  key={step.label}
                  className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-2 py-2 text-center"
                >
                  <div className="text-[12px] font-semibold text-[var(--ink-primary)]">{step.label}</div>
                  <div className="font-mono text-[12px] text-[var(--ink-muted)]">{step.sub}</div>
                </div>
              ))}
            </div>
            <div className="font-mono text-[12px] text-[var(--ink-muted)]">
              lock: POSIX flock / Windows Job Object
            </div>
          </div>
        )}

        {project === "tulong" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--ink-primary)] tabular-nums">
                18 Regions · 6 Languages
              </span>
              <span className="bg-[var(--amber)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--amber-ink)] tabular-nums">
                464K+ views
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-2.5 py-2">
                <div className="text-[12px] font-semibold text-[var(--ink-primary)]">Zero-Server PII</div>
                <div className="font-mono text-[12px] text-[var(--ink-muted)]">IndexedDB local</div>
              </div>
              <div className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-2.5 py-2">
                <div className="text-[12px] font-semibold text-[var(--ink-primary)]">AES-GCM 256</div>
                <div className="font-mono text-[12px] text-[var(--ink-muted)]">1-click wipe</div>
              </div>
            </div>
            <div className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
              Offline PWA · 2 MB PDF packet builder
            </div>
          </div>
        )}

        {project === "brgy" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--ink-primary)]">
                Resident &amp; Admin Portal
              </span>
              <span className="border border-[var(--accent)] bg-[var(--surface-pill)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--ink-accent)]">
                RBAC + AI
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 border border-[var(--rule-strong)] bg-[var(--surface-elevated)] p-2">
                <div className="grid grid-cols-4 gap-1">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-4 border ${
                        i === 1 || i === 6
                          ? "border-[var(--accent)] bg-[var(--accent)]"
                          : "border-[var(--rule-subtle)] bg-[var(--surface-subtle)]"
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-1.5 font-mono text-[12px] text-[var(--ink-muted)]">
                  Leaflet shelter map
                </div>
              </div>
              <div className="flex flex-col justify-between border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-2 py-2">
                <div className="text-[12px] font-semibold text-[var(--ink-primary)]">QR ID</div>
                <div className="font-mono text-[12px] text-[var(--ink-muted)]">Gemini</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const FLOW_NODES = {
  ops: ["Intake", "Quote", "Retry", "Digest"],
  booking: ["Book", "Remind", "Cart", "CMS"],
  agency: ["Draft", "Redact", "Approve", "Audit"],
} as const;

export function DemoFlowDiagram({ kind }: { kind: "ops" | "booking" | "agency" }) {
  const nodes = FLOW_NODES[kind];
  const highlightIndex = kind === "agency" ? 2 : 1;

  return (
    <svg
      role="img"
      aria-label={`${nodes.join(" to ")} workflow diagram`}
      viewBox="0 0 360 64"
      className="mt-4 h-auto w-full rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)] p-1.5"
    >
      {nodes.map((label, idx) => {
        const x = 6 + idx * 92;
        const isHighlight = idx === highlightIndex;
        return (
          <g key={label}>
            <rect
              x={x}
              y={10}
              width={72}
              height={44}
              rx={0}
              style={{
                fill: isHighlight ? "var(--invert-bg)" : "var(--surface-elevated)",
                stroke: "var(--rule-strong)",
                strokeWidth: 1,
              }}
            />
            <text
              x={x + 36}
              y={36}
              textAnchor="middle"
              style={{
                fill: isHighlight ? "var(--invert-ink)" : "var(--ink-primary)",
                fontSize: "12px",
                fontWeight: 600,
                fontFamily: "var(--font-sans)",
              }}
            >
              {label}
            </text>
            {idx < nodes.length - 1 && (
              <path
                d={`M ${x + 75} 32 L ${x + 88} 32 M ${x + 84} 28 L ${x + 88} 32 L ${x + 84} 36`}
                fill="none"
                style={{ stroke: "var(--accent)", strokeWidth: 1.75 }}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
