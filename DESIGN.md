# Design System — Glazed Atelier

<!-- impeccable:design-schema 1 -->

## World & Intent

**Glazed Atelier** — an architectural specification grid inspired by industrial drafting studios and glazing schedules. Built for **Mark Huelgas** (Technical Consultant & Automation Engineer) to prove senior ex-Confluent and ex-Couchbase reliability at a glance: cool alabaster ground, true `1px` matte charcoal structural rules, crisp flat inset panes, signal cobalt reserved for primary actions, and oxide amber reserved for the headline `464K+ organic views` proof highlight.

No soft SaaS drop shadows, no eyebrow kickers above display headings, no nested card soup, and no fabricated proof.

## Color Tokens

### Light Mode (Alabaster Ground — `:root`)

| Token | Value | Role |
|---|---|---|
| `--surface-page` | `#f2f4f5` | Full-bleed page canvas & header backdrop |
| `--surface-elevated` | `#ffffff` | Inset panes, buttons, scope textarea |
| `--surface-subtle` | `#e7ebee` | Hover fills & subtle recessed strips |
| `--surface-pill` | `#e6edf9` | Cobalt-tinted badges & active nav wash |
| `--rule-strong` | `#14191e` | Structural `1px` pane rules & borders |
| `--rule-subtle` | `#cdd4da` | Secondary dividers |
| `--ink-primary` | `#14191e` | Headlines, body leads, primary labels |
| `--ink-secondary` | `#39434d` | Body copy & descriptions |
| `--ink-muted` | `#56616c` | Metadata, hints, captions |
| `--ink-accent` | `#1644b8` | Links, active indicators |
| `--accent` | `#1644b8` | Primary CTA fill (`#ffffff` ink) |
| `--accent-hover` | `#103492` | Primary CTA hover |
| `--amber` | `#b84d15` | Headline proof pill (`464K+ organic views`) |
| `--amber-ink` | `#ffffff` | Ink on oxide amber |
| `--invert-bg` | `#14191e` | Active tab / inverted button fill |
| `--invert-ink` | `#f2f4f5` | Active tab / inverted button ink |
| `--status-ok` | `#15803d` | Live/available indicator |

### Dark Mode (Blueprint Slate — `.dark`)

| Token | Value | Role |
|---|---|---|
| `--surface-page` | `#0e1217` | Full-bleed dark canvas |
| `--surface-elevated` | `#151b23` | Inset panes & controls |
| `--surface-subtle` | `#1b232e` | Hover & recessed strips |
| `--surface-pill` | `rgba(59,130,246,0.16)` | Tinted badges |
| `--rule-strong` | `#394554` | Structural `1px` dark rules |
| `--rule-subtle` | `#26303d` | Secondary dark dividers |
| `--ink-primary` | `#eef2f5` | Primary ink |
| `--ink-secondary` | `#c4ced8` | Secondary body ink |
| `--ink-muted` | `#8f9ca9` | Captions & metadata |
| `--ink-accent` | `#7cb0ff` | Links & highlights |
| `--accent` | `#2563eb` | Primary CTA fill (5.17:1 w/ `#ffffff`) |
| `--accent-hover` | `#1d4ed8` | Primary CTA hover |
| `--amber` | `#c2410c` | Headline proof pill (5.18:1 w/ `#ffffff`) |
| `--invert-bg` | `#eef2f5` | Active tab fill |
| `--invert-ink` | `#0e1217` | Active tab ink |
| `--status-ok` | `#4ade80` | Live/available indicator |

## Typography

- **Display & UI:** `Archivo` (`next/font/google`, weights `400, 500, 600, 700, 800`, `--font-archivo`).
- **Specs, Coordinates & Code:** `JetBrains Mono` (`next/font/google`, weights `400, 500, 600`, `--font-jetbrains`), used strictly for metrics, blueprint tags, file names, and index counters.
- **Readability Floor:** `--text-xs` resolves to `0.875rem` (14px), `--text-sm` resolves to `1rem` (16px).
- **Headings:** `text-wrap: balance`, tight negative tracking on display `<h1>` (`-0.035em`).

## Surface & Component Grammar

- **Full-bleed ruled grid:** Outer sections span edge-to-edge with `border-b border-[var(--rule-strong)]`; inner content aligns to `max-w-[1440px]` with `1px` structural dividers (`rounded-none` sharp corners).
- **Top Header (`SiteHeader.tsx`):** Sticky frosted bar, custom geometric `MH` monogram (`BrandMark.tsx`, plus adaptive `src/app/icon.svg`, `src/app/apple-icon.png`, and `public/mh-logo.png`), dot-separated nav with `IntersectionObserver` active state, square `ThemeToggle` (instant zero-lag switching), and bordered `Scope a project` button that inverts on hover.
- **Hero Scope Box (`HeroScopeBox.tsx`):** Working 4-tab scope selector (`Audit`, `Automation Sprint`, `AI Workflow`, `Web App`) on a single desktop row, inset editable textarea, single-row `Email Mark →`, `WhatsApp →`, and `Copy for Viber` actions, and verified engagement footer.
- **Flagship Proof Strip & Index Ledger:** 4-column flagship jump strip with authored SVG icons (`CalculatorIcon`, `WorkflowIcon`, `MapPortalIcon`) and oxide-amber `464K+ organic views` pill on TulongPH, followed by the 2-column monospace index bar (`03 INTERACTIVE BROWSER DEMOS` | `08 DOWNLOADABLE STARTER BLUEPRINTS`).
- **Drafting Schematics (`VisualPreviews.tsx`):** Sharp `rounded-none` browser/terminal plates (`PLT-01`–`PLT-04`) and inline SVG workflow diagrams (`rx={0}`, cobalt arrows, inverted checkpoint node).
- **Interactive Demos (`ops-demo/ui.tsx`):** Harmonized sharp `1px` borders, inverted charcoal active tabs, and `.dark .demo-shell` contrast mapping across all 3 demos.

## Accessibility & Motion

- Instant Light/Dark theme switching via no-flash `THEME_INIT_SCRIPT` and `useSyncExternalStore` (zero transition-delay dimness).
- Minimum `44px` (`min-h-11`) interactive hit targets, skip link, keyboard focus rings (`3px solid var(--accent)`), and `aria-live` copy feedback.
- `prefers-reduced-motion: reduce` collapses animations and transitions.
- Verified WCAG AA contrast (`>= 4.5:1`) in both light and dark modes, including `.dark` `--accent` (`#2563eb`, 5.17:1) and `--amber` (`#c2410c`, 5.18:1).
