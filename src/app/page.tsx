import Image from "next/image";
import Link from "next/link";
import HeroScopeBox from "@/components/HeroScopeBox";
import ScopeContactCta from "@/components/ScopeContactCta";
import ScopeJumpLink from "@/components/ScopeJumpLink";
import SiteHeader from "@/components/SiteHeader";
import BrandMark from "@/components/BrandMark";
import {
  ArrowRightIcon,
  CalculatorIcon,
  DemoFlowDiagram,
  DownloadIcon,
  ExternalLinkIcon,
  FlagshipPreview,
  MapPortalIcon,
  WorkflowIcon,
} from "@/components/VisualPreviews";
import {
  AGY_CODEX_WORKFLOW,
  AI_CODING,
  AUTOMATION_STACK,
  BRGY,
  BUILD_STACK,
  CONSULTING_FAQ,
  CONSULTING_PROCESS,
  DEMO_SHOWCASES,
  ENGAGEMENT_TIERS,
  HAP_INSTALLMENTS,
  PROFILE,
  PROJECT_PLAYBOOKS,
  TERMS,
  TULONG,
} from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: PROFILE.name,
      jobTitle: PROFILE.title,
      url: SITE_URL,
      sameAs: [PROFILE.github, PROFILE.hapLive, PROFILE.tulongLive],
      description: PROFILE.subhead,
    },
    {
      "@type": "ProfessionalService",
      name: `${PROFILE.name} — ${PROFILE.title}`,
      url: SITE_URL,
      areaServed: ["APAC", "Australia", "EMEA"],
      serviceType: [
        "Technical Architecture Audit",
        "Workflow & AI Automation",
        "Rapid Web Application Development",
        "Fractional Technical Consulting",
      ],
    },
  ],
};

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
      {children}
    </span>
  );
}

const linkBtnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-none bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]";
const linkBtnSecondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-none border border-[var(--rule-strong)] bg-[var(--surface-page)] px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--surface-subtle)]";
const textLink =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--ink-accent)] hover:underline";

function SectionHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="border-b border-[var(--rule-strong)] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-3xl">
          {title}
        </h2>
        {intro && (
          <p className="mt-2.5 max-w-[65ch] text-base text-[var(--ink-secondary)]">{intro}</p>
        )}
      </div>
    </div>
  );
}

const DEMO_FLOW_MAP: Record<string, "ops" | "booking" | "agency"> = {
  "/demos/ops-automation-demo": "ops",
  "/demos/booking-storefront-mvp": "booking",
  "/demos/agency-workflow-showcase": "agency",
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <SiteHeader name={PROFILE.name} />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero Split */}
        <section className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid lg:grid-cols-12">
              <div className="flex flex-col justify-center border-b border-[var(--rule-strong)] px-5 py-12 sm:px-8 sm:py-16 lg:col-span-7 lg:border-b-0 lg:border-r lg:px-12 lg:py-20 xl:px-14">
                <h1 className="max-w-[18ch] text-4xl font-bold leading-[1.04] tracking-[-0.035em] text-[var(--ink-primary)] sm:text-5xl lg:text-[3.75rem]">
                  {PROFILE.headline}
                </h1>
                <p className="mt-5 text-base font-medium text-[var(--ink-primary)]">
                  Mark Huelgas · Senior Technical Architect · Cloud, Data &amp; Automation Systems
                </p>
                <p className="mt-1.5 font-mono text-xs tracking-[0.04em] text-[var(--ink-muted)]">
                  Manila (UTC+8) · APAC / AU / EMEA
                </p>
                <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                  {PROFILE.subhead}
                </p>
                <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {PROFILE.background}
                </p>

                <div className="mt-8 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <a href="#contact" className={linkBtnPrimary}>
                    <span>Scope a project</span>
                    <ArrowRightIcon />
                  </a>
                  <a href="#flagships" className={linkBtnSecondary}>
                    See live work &amp; demos
                  </a>
                </div>
                <p className="mt-4 text-sm text-[var(--ink-muted)]">
                  Written scope before work starts · Direct reply within 1 business day (UTC+8)
                </p>
              </div>

              <div className="flex items-center justify-center bg-[var(--surface-page)] px-5 py-10 sm:px-8 sm:py-12 lg:col-span-5 lg:px-10 lg:py-16">
                <div className="w-full max-w-[540px]">
                  <HeroScopeBox />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Bleed 4-Column Flagship Proof Strip */}
        <nav
          aria-label="Featured live work"
          className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]"
        >
          <div className="mx-auto grid max-w-[1440px] sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="#hap-installments"
              className="group flex min-w-0 items-start justify-between gap-4 border-b border-[var(--rule-strong)] px-5 py-5 transition hover:bg-[var(--surface-subtle)] sm:border-r sm:px-6 lg:border-b-0 lg:px-7"
            >
              <div className="min-w-0">
                <div className="text-base font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                  HAP Installments
                </div>
                <div className="mt-1 text-sm text-[var(--ink-muted)]">Fintech calculator</div>
              </div>
              <CalculatorIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--ink-primary)]" />
            </a>

            <a
              href="#agy-codex-workflow"
              className="group flex min-w-0 items-start justify-between gap-4 border-b border-[var(--rule-strong)] px-5 py-5 transition hover:bg-[var(--surface-subtle)] sm:px-6 lg:border-r lg:border-b-0 lg:px-7"
            >
              <div className="min-w-0">
                <div className="text-base font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                  AGY–Codex Workflow
                </div>
                <div className="mt-1 text-sm text-[var(--ink-muted)]">Multi-agent harness</div>
              </div>
              <WorkflowIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--ink-primary)]" />
            </a>

            <a
              href="#tulongph"
              className="group flex min-w-0 flex-col justify-between border-b border-[var(--rule-strong)] px-5 py-5 transition hover:bg-[var(--surface-subtle)] sm:border-b-0 sm:border-r sm:px-6 lg:px-7"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                  TulongPH
                </span>
                <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--amber)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--amber-ink)]">
                  464K+ organic views
                </span>
              </div>
              <div className="mt-1 text-sm text-[var(--ink-muted)]">Offline crisis navigator</div>
            </a>

            <a
              href="#barangay-connect"
              className="group flex min-w-0 items-start justify-between gap-4 px-5 py-5 transition hover:bg-[var(--surface-subtle)] sm:px-6 lg:px-7"
            >
              <div className="min-w-0">
                <div className="text-base font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                  Barangay Connect
                </div>
                <div className="mt-1 text-sm text-[var(--ink-muted)]">Civic web portal</div>
              </div>
              <MapPortalIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--ink-primary)]" />
            </a>
          </div>
        </nav>

        {/* Full-Bleed 2-Column Index Ledger */}
        <div className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]">
          <div className="mx-auto grid max-w-[1440px] sm:grid-cols-2">
            <a
              href="#demos"
              className="group flex items-center justify-between gap-3 border-b border-[var(--rule-strong)] px-5 py-4 font-mono text-xs font-medium tracking-[0.06em] text-[var(--ink-primary)] transition hover:bg-[var(--surface-subtle)] sm:border-b-0 sm:border-r sm:px-8 lg:px-12"
            >
              <span>03 INTERACTIVE BROWSER DEMOS</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]" />
            </a>
            <a
              href="#demos"
              className="group flex items-center justify-between gap-3 px-5 py-4 font-mono text-xs font-medium tracking-[0.06em] text-[var(--ink-primary)] transition hover:bg-[var(--surface-subtle)] sm:px-8 lg:px-12"
            >
              <span>08 DOWNLOADABLE STARTER BLUEPRINTS</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]" />
            </a>
          </div>
        </div>

        {/* Projects I can help with (Playbooks) */}
        <section id="projects" className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead
              title="Projects I can help you ship"
              intro="Four project types built around real operational bottlenecks. Each one links to live code or an interactive browser demo."
            />
            <div className="grid md:grid-cols-2">
              {PROJECT_PLAYBOOKS.map((playbook, idx) => {
                const isRoute = playbook.proofHref.startsWith("/");
                const borderClasses =
                  idx === 0
                    ? "border-b border-[var(--rule-strong)] md:border-r"
                    : idx === 1
                      ? "border-b border-[var(--rule-strong)]"
                      : idx === 2
                        ? "border-b border-[var(--rule-strong)] md:border-b-0 md:border-r"
                        : "";
                return (
                  <article
                    key={playbook.id}
                    className={`flex h-full min-w-0 flex-col bg-[var(--surface-elevated)] p-6 sm:p-8 lg:p-10 ${borderClasses}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-none border border-[var(--border-accent)] bg-[var(--surface-pill)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--ink-accent)]">
                        {playbook.tag}
                      </span>
                      <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                        {playbook.timeline}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                      {playbook.title}
                    </h3>
                    <dl className="mt-4 space-y-3 text-base text-[var(--ink-secondary)]">
                      <div>
                        <dt className="font-semibold text-[var(--ink-primary)]">The problem</dt>
                        <dd className="mt-0.5">{playbook.problem}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--ink-primary)]">What I build</dt>
                        <dd className="mt-0.5">{playbook.solution}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[var(--ink-primary)]">Deliverables</dt>
                        <dd className="mt-0.5">{playbook.deliverables}</dd>
                      </div>
                    </dl>
                    <div className="mt-auto pt-6">
                      {isRoute ? (
                        <Link href={playbook.proofHref} className={textLink}>
                          <span>{playbook.proofLabel}</span>
                          <ArrowRightIcon />
                        </Link>
                      ) : (
                        <a href={playbook.proofHref} className={textLink}>
                          <span>{playbook.proofLabel}</span>
                          <ArrowRightIcon />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="grid gap-4 border-t border-[var(--rule-strong)] bg-[var(--surface-subtle)] px-5 py-6 text-sm text-[var(--ink-secondary)] sm:px-8 lg:grid-cols-3 lg:gap-8 lg:px-12">
              <p>
                <span className="font-semibold text-[var(--ink-primary)]">Automation &amp; AI: </span>
                {AUTOMATION_STACK.join(", ")}
              </p>
              <p>
                <span className="font-semibold text-[var(--ink-primary)]">Web &amp; data stack: </span>
                {BUILD_STACK.join(", ")}
              </p>
              <p>
                <span className="font-semibold text-[var(--ink-primary)]">Agentic engineering: </span>
                {AI_CODING.join(", ")}
              </p>
            </div>
          </div>
        </section>

        {/* Consulting Process */}
        <section id="process" className="border-b border-[var(--rule-strong)] bg-[var(--surface-subtle)]">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead
              title="How we work"
              intro="A structured consulting rhythm designed to reduce risk and keep you owning every piece of what gets built."
            />
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4">
              {CONSULTING_PROCESS.map((item, idx) => {
                const borderClasses =
                  idx === 0
                    ? "border-b border-[var(--rule-strong)] sm:border-r lg:border-b-0"
                    : idx === 1
                      ? "border-b border-[var(--rule-strong)] lg:border-r lg:border-b-0"
                      : idx === 2
                        ? "border-b border-[var(--rule-strong)] sm:border-b-0 sm:border-r"
                        : "";
                return (
                  <li
                    key={item.step}
                    className={`bg-[var(--surface-page)] p-6 sm:p-8 ${borderClasses}`}
                  >
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ink-accent)]">
                      {item.step}
                    </span>
                    <h3 className="mt-2.5 text-lg font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-base text-[var(--ink-secondary)]">{item.body}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Flagships */}
        <section id="flagships" className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead
              title="Live work & open-source systems"
              intro="Four public builds spanning fintech, agentic engineering tooling, and civic platforms."
            />
            <div className="grid lg:grid-cols-2">
              <FlagshipCard
                id="hap-installments"
                preview="hap"
                name={HAP_INSTALLMENTS.name}
                badge={HAP_INSTALLMENTS.badge}
                summary={HAP_INSTALLMENTS.summary}
                highlights={HAP_INSTALLMENTS.highlights}
                stack={HAP_INSTALLMENTS.stack}
                live={HAP_INSTALLMENTS.live}
                repo={HAP_INSTALLMENTS.repo}
                highlightsTitle="Verified features & architecture"
                borderClass="border-b border-[var(--rule-strong)] lg:border-r"
              />
              <FlagshipCard
                id="agy-codex-workflow"
                preview="agy"
                name={AGY_CODEX_WORKFLOW.name}
                badge={AGY_CODEX_WORKFLOW.badge}
                summary={AGY_CODEX_WORKFLOW.summary}
                highlights={AGY_CODEX_WORKFLOW.highlights}
                stack={AGY_CODEX_WORKFLOW.stack}
                repo={AGY_CODEX_WORKFLOW.repo}
                highlightsTitle="Harness capabilities & guardrails"
                borderClass="border-b border-[var(--rule-strong)]"
              />
              <FlagshipCard
                id="tulongph"
                preview="tulong"
                name={TULONG.name}
                badge={TULONG.badge}
                summary={TULONG.summary}
                highlights={TULONG.highlights}
                stack={TULONG.stack}
                live={TULONG.live}
                repo={TULONG.repo}
                highlightsTitle="Security & engineering highlights"
                threadUrl={TULONG.threadUrl}
                threadLabel={TULONG.threadLabel}
                proofImage={TULONG.proofImage}
                proofAlt={TULONG.proofAlt}
                borderClass="border-b border-[var(--rule-strong)] lg:border-b-0 lg:border-r"
              />
              <FlagshipCard
                id="barangay-connect"
                preview="brgy"
                name={BRGY.name}
                badge={BRGY.badge}
                summary={BRGY.summary}
                highlights={BRGY.highlights}
                stack={BRGY.stack}
                live={BRGY.live}
                repo={BRGY.repo}
                highlightsTitle="Verified features (from the source code)"
                borderClass=""
              />
            </div>
          </div>
        </section>

        {/* Demos & Blueprint Showcase */}
        <section id="demos" className="border-b border-[var(--rule-strong)] bg-[var(--surface-subtle)]">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead
              title="Interactive business demos"
              intro="Try three real business scenarios in your browser (synthetic data only). Each demo walks through the story, problem, solution, and result, with technical blueprints ready for your team."
            />
            <div className="grid lg:grid-cols-3">
              {DEMO_SHOWCASES.map((d, idx) => {
                const borderClasses =
                  idx < DEMO_SHOWCASES.length - 1
                    ? "border-b border-[var(--rule-strong)] lg:border-b-0 lg:border-r"
                    : "";
                return (
                  <article
                    key={d.href}
                    className={`flex h-full min-w-0 flex-col bg-[var(--surface-elevated)] p-6 sm:p-8 ${borderClasses}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-none border border-[var(--border-accent)] bg-[var(--surface-pill)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--ink-accent)]">
                        {d.tag}
                      </span>
                      <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                        Demo Data
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                      {d.businessTitle}
                    </h3>

                    <dl className="mt-4 divide-y divide-[var(--rule-subtle)] border-y border-[var(--rule-subtle)] text-sm">
                      <div className="py-2.5">
                        <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          Story
                        </dt>
                        <dd className="mt-1 text-[var(--ink-secondary)]">{d.story}</dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          Problem
                        </dt>
                        <dd className="mt-1 text-[var(--ink-secondary)]">{d.problem}</dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-accent)]">
                          Solution
                        </dt>
                        <dd className="mt-1 text-[var(--ink-primary)]">{d.solution}</dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                          Result
                        </dt>
                        <dd className="mt-1 font-medium text-[var(--ink-primary)]">{d.result}</dd>
                      </div>
                    </dl>

                    <DemoFlowDiagram kind={DEMO_FLOW_MAP[d.href] ?? "ops"} />

                    <details className="project-details mt-5 border-t border-[var(--rule-strong)] pt-3">
                      <summary className="text-sm font-semibold">
                        Technical blueprints for dev/ops ({d.blueprints.length})
                      </summary>
                      <ul className="mt-2.5 divide-y divide-[var(--rule-strong)] border-y border-[var(--rule-strong)]">
                        {d.blueprints.map((bp) => (
                          <li key={bp.filename}>
                            <a
                              href={`/blueprints/${bp.filename}`}
                              download={bp.filename}
                              className="flex min-h-11 w-full items-center justify-between gap-2 bg-[var(--surface-page)] px-3 py-2 text-sm text-[var(--ink-primary)] transition hover:bg-[var(--surface-pill)]"
                            >
                              <span className="truncate font-medium">{bp.label}</span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-[var(--ink-accent)]">
                                <DownloadIcon className="h-3.5 w-3.5" />
                                {bp.kind}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>

                    <div className="mt-auto flex flex-col gap-2.5 pt-6">
                      <Link
                        href={d.href}
                        className={linkBtnPrimary}
                        aria-label={`Try interactive story: ${d.businessTitle}`}
                      >
                        <span>Try interactive story</span>
                        <ArrowRightIcon />
                      </Link>
                      <Link href={d.blueprintsHref} className={linkBtnSecondary}>
                        Inspect blueprints
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="border-t border-[var(--rule-strong)] bg-[var(--surface-page)] px-5 py-5 text-sm text-[var(--ink-secondary)] sm:px-8 lg:px-12">
              <span className="font-semibold text-[var(--ink-primary)]">
                8 downloadable starter blueprints:{" "}
              </span>
              3 n8n workflows · 2 Make scenarios · 2 PostgreSQL RLS schemas · 1 Agent Team spec. All files use placeholder endpoints with zero credentials and are structurally validated offline (not live import-tested).
            </div>
          </div>
        </section>

        {/* Engagement Tiers, Terms & Discovery FAQ */}
        <section id="engagements" className="border-b border-[var(--rule-strong)] bg-[var(--surface-page)]">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead
              title="Ways to work together"
              intro="Written scope and pricing before work begins. Pick an audit, a fixed-scope sprint, an MVP build, or a monthly partner retainer."
            />
            <div className="grid sm:grid-cols-2">
              {ENGAGEMENT_TIERS.map((tier, idx) => {
                const borderClasses =
                  idx === 0
                    ? "border-b border-[var(--rule-strong)] sm:border-r"
                    : idx === 1
                      ? "border-b border-[var(--rule-strong)]"
                      : idx === 2
                        ? "border-b border-[var(--rule-strong)] sm:border-b-0 sm:border-r"
                        : "";
                return (
                  <div
                    key={tier.title}
                    className={`flex h-full flex-col p-6 sm:p-8 lg:p-10 ${borderClasses} ${
                      tier.recommended
                        ? "bg-[var(--surface-elevated)] ring-2 ring-inset ring-[var(--accent)]"
                        : "bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
                        {tier.title}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-none px-2.5 py-0.5 font-mono text-xs font-semibold ${
                          tier.recommended
                            ? "bg-[var(--accent)] text-white"
                            : "border border-[var(--rule-strong)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {tier.bestFor}
                      </span>
                    </div>
                    <p className="mt-3 text-base text-[var(--ink-secondary)]">{tier.scope}</p>
                    <div className="mt-auto flex flex-col items-start gap-2 pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                        {tier.cadence}
                      </p>
                      <ScopeJumpLink
                        scopeId={tier.scopeId}
                        className={`${textLink} shrink-0 whitespace-nowrap`}
                      >
                        <span>Scope this engagement</span>
                        <ArrowRightIcon />
                      </ScopeJumpLink>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid border-t border-[var(--rule-strong)] bg-[var(--surface-subtle)] md:grid-cols-3">
              {TERMS.map((t, idx) => (
                <div
                  key={t.title}
                  className={`px-5 py-6 sm:px-8 lg:px-10 ${
                    idx < TERMS.length - 1
                      ? "border-b border-[var(--rule-strong)] md:border-b-0 md:border-r"
                      : ""
                  }`}
                >
                  <h3 className="font-bold text-[var(--ink-primary)]">{t.title}</h3>
                  <p className="mt-1.5 text-base text-[var(--ink-secondary)]">{t.body}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--rule-strong)] bg-[var(--surface-page)] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
              <div className="max-w-3xl">
                <h3 className="text-xl font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                  Common questions before starting
                </h3>
                <div className="mt-5 divide-y divide-[var(--rule-strong)] border-y border-[var(--rule-strong)]">
                  {CONSULTING_FAQ.map((item) => (
                    <details key={item.q} className="project-details py-1">
                      <summary>{item.q}</summary>
                      <p className="pb-4 pl-4 text-base text-[var(--ink-secondary)]">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="contact" className="border-b border-[var(--rule-strong)] bg-[var(--surface-subtle)]">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
            <ScopeContactCta />
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1 border-t border-[var(--rule-strong)] pt-6 text-sm">
              <a className={textLink} href={PROFILE.github} {...ext}>
                <span>GitHub: github.com/mark-ai-0420</span>
                <ExternalLinkIcon />
              </a>
              <a className={textLink} href={PROFILE.hapLive} {...ext}>
                <span>
                  HAP Installments: hap-installments.vercel.app{" "}
                  <ExternalLinkIcon className="inline h-4 w-4 align-[-2px]" />
                </span>
              </a>
              <a className={textLink} href={PROFILE.tulongLive} {...ext}>
                <span>TulongPH: tulongph.vercel.app</span>
                <ExternalLinkIcon />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[var(--surface-page)]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-5 py-6 text-sm text-[var(--ink-muted)] sm:px-8 lg:px-12">
          <BrandMark className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
          <span>© 2026 {PROFILE.name}. Demos use synthetic data only. TulongPH and Barangay Connect are independent civic projects.</span>
        </div>
      </footer>
    </>
  );
}

function FlagshipCard({
  id,
  preview,
  name,
  badge,
  summary,
  highlights,
  stack,
  live,
  repo,
  highlightsTitle,
  threadUrl,
  threadLabel,
  proofImage,
  proofAlt,
  borderClass,
}: {
  id: string;
  preview: "hap" | "agy" | "tulong" | "brgy";
  name: string;
  badge: string;
  summary: string;
  highlights: string[];
  stack: string[];
  live?: string;
  repo: string;
  highlightsTitle: string;
  threadUrl?: string;
  threadLabel?: string;
  proofImage?: string;
  proofAlt?: string;
  borderClass: string;
}) {
  return (
    <article
      id={id}
      className={`flex h-full min-w-0 flex-col bg-[var(--surface-elevated)] p-6 sm:p-8 lg:p-10 ${borderClass}`}
    >
      <FlagshipPreview project={preview} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold tracking-[-0.015em] text-[var(--ink-primary)]">{name}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border-accent)] bg-[var(--surface-pill)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink-accent)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          {badge}
        </span>
      </div>
      <p className="mt-3 text-base text-[var(--ink-secondary)]">{summary}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {live ? (
          <>
            <a href={live} className={linkBtnPrimary} {...ext}>
              <span>Open live app</span>
              <ExternalLinkIcon />
            </a>
            <a href={repo} className={linkBtnSecondary} {...ext}>
              <span>View source on GitHub</span>
              <ExternalLinkIcon />
            </a>
          </>
        ) : (
          <a href={repo} className={linkBtnPrimary} {...ext}>
            <span>View source on GitHub</span>
            <ExternalLinkIcon />
          </a>
        )}
        {threadUrl && (
          <a
            href={threadUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 w-fit max-w-full items-center gap-1.5 px-1 text-sm font-semibold text-[var(--ink-accent)] hover:underline"
          >
            <span>{threadLabel ?? "See the launch thread"}</span>
            <ExternalLinkIcon />
          </a>
        )}
      </div>
      <div className="mt-auto pt-5">
        <details className="project-details border-t border-[var(--rule-strong)] pt-2">
          <summary>
            {highlightsTitle}
            <span className="sr-only"> for {name}</span>
          </summary>
          <div className="pb-1">
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[var(--ink-secondary)]">
              {highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
            {threadUrl && proofImage && (
              <a
                href={threadUrl}
                target="_blank"
                rel="noopener"
                className="mt-4 block max-w-[20rem] min-w-0 overflow-hidden rounded-none border border-[var(--rule-strong)] bg-[var(--surface-subtle)]"
              >
                <Image
                  src={proofImage}
                  alt={proofAlt ?? "Threads post insights"}
                  width={687}
                  height={1048}
                  className="h-auto w-full"
                  sizes="20rem"
                  unoptimized
                />
              </a>
            )}
          </div>
        </details>
      </div>
    </article>
  );
}
