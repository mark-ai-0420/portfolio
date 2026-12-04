import Image from "next/image";
import Link from "next/link";
import { AI_ASSISTED, AI_CODING, BRGY, BUILD_STACK, CONTACT, OFFERS, PROFILE, TERMS, TULONG } from "@/data/portfolio";

const NAV = [
  { href: "#services", label: "Services" },
  { href: "#flagships", label: "Flagship work" },
  { href: "#demos", label: "Live demos" },
  { href: "#terms", label: "How I work" },
  { href: "#contact", label: "Contact" },
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Chip({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "emerald" | "navy" }) {
  const t = {
    slate: "border-slate-200 bg-slate-50 text-slate-700",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
    navy: "border-[#0f2a4a]/20 bg-[#0f2a4a]/5 text-[#0f2a4a]",
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${t}`}>{children}</span>;
}

const linkBtnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const linkBtnSecondary =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500";

function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0f2a4a] sm:text-3xl">{title}</h2>
      {intro && <p className="mt-3 text-slate-600">{intro}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#top" className="inline-flex min-h-11 min-w-0 flex-col justify-center text-sm font-bold leading-tight text-[#0f2a4a] sm:text-base">
            <span className="block">M. H. Huelgas</span>
            <span className="block font-medium text-slate-500">Tech VA &amp; Automation</span>
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="inline-flex min-h-11 items-center hover:text-emerald-700">
                {n.label}
              </a>
            ))}
          </nav>
          <Link href="/demos/ops-automation-demo" className="inline-flex min-h-11 shrink-0 items-center rounded-lg bg-[#0f2a4a] px-3 text-xs font-semibold text-white hover:bg-[#143a63] sm:text-sm">
            Try live demo
          </Link>
        </div>
        <nav aria-label="Sections" className="border-t border-slate-100 md:hidden">
          <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-1.5 text-xs font-medium text-slate-700">
            {NAV.map((n) => (
              <li key={n.href} className="shrink-0">
                <a href={n.href} className="inline-flex min-h-11 items-center rounded-md px-2.5 hover:bg-slate-100">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
            <div className="flex flex-wrap gap-2">
              <Chip tone="emerald">{PROFILE.base}</Chip>
              <Chip tone="navy">Serving {PROFILE.regions}</Chip>
              <Chip>Direct clients only</Chip>
            </div>
            <h1 className="mt-5 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-[#0f2a4a] sm:text-5xl">
              {PROFILE.name} — {PROFILE.title}
            </h1>
            <p className="mt-5 max-w-3xl text-base text-slate-700 sm:text-lg">
              I build reliable web apps, Make / Zapier / n8n workflows and AI-assisted ops for lean teams — then show you working proof, not slideware.
            </p>
            <p className="mt-3 text-sm font-semibold text-emerald-800">{PROFILE.rate}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/demos/ops-automation-demo" className={linkBtnPrimary}>
                Try Live Automation Demo
              </Link>
              <a href="#flagships" className={linkBtnSecondary}>
                View Flagship Work
              </a>
            </div>
            <dl className="mt-10 grid gap-3 text-sm sm:grid-cols-3">
              {[
                ["2 live production apps", "Public code on GitHub"],
                ["3 interactive demos", "Synthetic data · blueprints included"],
                ["Starter blueprints (review before import)", "n8n · Make · Supabase SQL"],
              ].map(([a, b]) => (
                <div key={a} className="rounded-xl border border-slate-200 bg-white p-4">
                  <dt className="font-semibold text-[#0f2a4a]">{a}</dt>
                  <dd className="mt-0.5 text-slate-600">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <SectionHead eyebrow="Services & stack" title="What I can take off your plate" intro="Pick a single task or a retained arrangement — scope and price are agreed in writing first." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {OFFERS.map((o) => (
              <article key={o.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-[#0f2a4a]">{o.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{o.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Core build stack</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {BUILD_STACK.map((s) => (
                  <Chip key={s} tone="navy">
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">AI-assisted coding</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {AI_CODING.map((s) => (
                  <Chip key={s} tone="emerald">
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">AI-assisted support only</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {AI_ASSISTED.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">I set these up with AI assistance for straightforward needs; they are not areas of deep specialist mastery.</p>
            </div>
          </div>
        </section>

        {/* Flagships */}
        <section id="flagships" className="border-y border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
            <SectionHead eyebrow="Flagship work" title="Two live production apps you can open right now" intro="Real, deployed products with public source code — the strongest proof I can offer before we speak." />
            <div className="grid gap-6 lg:grid-cols-2">
              <FlagshipCard
                id="tulongph"
                name={TULONG.name}
                badge="Live Production"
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
              />
              <FlagshipCard
                id="barangay-connect"
                name={BRGY.name}
                badge="Live Production"
                summary={BRGY.summary}
                highlights={BRGY.highlights}
                stack={BRGY.stack}
                live={BRGY.live}
                repo={BRGY.repo}
                highlightsTitle="Verified features (from the source code)"
              />
            </div>
          </div>
        </section>

        {/* Demos */}
        <section id="demos" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <SectionHead eyebrow="Interactive POCs" title="Click through the automation, not a screenshot" intro="Proofs of concept built on synthetic data. Nothing sends, charges or stores anything outside your browser." />
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="flex min-w-0 flex-col rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm lg:col-span-1">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="emerald">POC #1</Chip>
                <Chip>Interactive POC · Synthetic Data</Chip>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#0f2a4a]">Ops &amp; AI Automation Simulator</h3>
              <p className="mt-2 text-sm text-slate-600">
                <strong>Problem:</strong> quotes, failed payments and daily reporting eaten by manual work.
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Run a site-visit-to-quote pipeline and download the quote</li>
                <li>Watch failed payments retry, remind and escalate</li>
                <li>Get a live AI-style daily digest</li>
                <li>Download n8n, Make and Supabase SQL blueprints</li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">Stack: Next.js · TypeScript · n8n / Make · Supabase (schema)</p>
              <div className="mt-auto pt-5">
                <Link href="/demos/ops-automation-demo" className={`${linkBtnPrimary} w-full`}>
                  Launch Demo
                </Link>
              </div>
            </article>

            <article className="flex min-w-0 flex-col rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm lg:col-span-1">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="emerald">POC #2</Chip>
                <Chip>Interactive POC · Synthetic Data</Chip>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#0f2a4a]">Booking &amp; Multi-Branch Storefront MVP</h3>
              <p className="mt-2 text-sm text-slate-600">
                <strong>Problem:</strong> bookings, stock and site updates handled by hand across messages and spreadsheets.
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Book a trainer slot and get a calendar file plus a reminder timeline</li>
                <li>Browse three branches with per-branch stock and a working cart</li>
                <li>Edit prices, stock, plans and banners in a mock CMS and see them update live</li>
                <li>Download n8n, Make and Supabase SQL blueprints</li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">Stack: Next.js · TypeScript · n8n / Make · Supabase (schema)</p>
              <div className="mt-auto pt-5">
                <Link href="/demos/booking-storefront-mvp" className={`${linkBtnPrimary} w-full`}>
                  Launch Demo
                </Link>
              </div>
            </article>

            <article className="flex min-w-0 flex-col rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm lg:col-span-1">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="emerald">POC #3</Chip>
                <Chip>Interactive POC · Synthetic Data</Chip>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#0f2a4a]">Agency Workflow Showcase</h3>
              <p className="mt-2 text-sm text-slate-600">
                <strong>Problem:</strong> AI agents that act without a clear owner, limits or an audit trail are hard to trust with real work.
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Explore a hub-and-spoke agent team and its permission matrix</li>
                <li>Run a workflow and decide at a human approval gate: approve, edit or cancel</li>
                <li>Review an audit log and the hard guardrails behind it</li>
                <li>Download a reusable agent team blueprint and an n8n approval pattern</li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">Stack: Next.js · TypeScript · n8n (approval pattern)</p>
              <div className="mt-auto pt-5">
                <Link href="/demos/agency-workflow-showcase" className={`${linkBtnPrimary} w-full`}>
                  Launch Demo
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Terms */}
        <section id="terms" className="border-y border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
            <SectionHead eyebrow="How I work" title="Simple, direct, written down" />
            <div className="grid gap-4 md:grid-cols-3">
              {TERMS.map((t) => (
                <div key={t.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="font-semibold text-[#0f2a4a]">{t.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{t.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-[#0f2a4a] text-slate-200">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-white">Let&apos;s talk about your workflow</h2>
            <p className="mt-2 text-sm text-slate-300">Open to direct-client projects, part-time and full-time.</p>
          </div>
          <div className="flex min-w-0 flex-col text-sm">
            <a href={CONTACT.emailHref} className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline">
              Project and gig inquiries — {CONTACT.email}
            </a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener" className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline">
              WhatsApp (local clients) — {CONTACT.phoneDisplay}
            </a>
            <a href={CONTACT.viber} className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline">
              Viber (local clients) — {CONTACT.phoneDisplay} (Viber app required)
            </a>
            <a className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline" href={PROFILE.github} {...ext}>
              GitHub — github.com/mark-ai-0420
            </a>
            <a className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline" href={PROFILE.tulongLive} {...ext}>
              TulongPH — tulongph.vercel.app
            </a>
            <Link className="flex min-h-11 min-w-0 items-center font-semibold break-words text-emerald-300 hover:underline" href="/demos/ops-automation-demo">
              Ops &amp; AI Automation Simulator (demo)
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-400">
          © 2026 {PROFILE.name}. Demos use synthetic data only. TulongPH and Barangay Connect are independent civic projects.
        </div>
      </footer>
    </>
  );
}

function FlagshipCard({
  id,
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
}: {
  id: string;
  name: string;
  badge: string;
  summary: string;
  highlights: string[];
  stack: string[];
  live: string;
  repo: string;
  highlightsTitle: string;
  threadUrl?: string;
  threadLabel?: string;
  proofImage?: string;
  proofAlt?: string;
}) {
  return (
    <article id={id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold text-[#0f2a4a]">{name}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {badge}
        </span>
      </div>
      <p className="mt-3 text-sm text-slate-700">{summary}</p>
      {threadUrl && (
        <div className="mt-4 grid min-w-0 gap-3">
          {proofImage && (
            <a
              href={threadUrl}
              target="_blank"
              rel="noopener"
              className="block max-w-[20rem] min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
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
          <a
            href={threadUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 w-fit max-w-full items-center font-semibold text-emerald-700 hover:underline"
          >
            {threadLabel ?? "See the launch thread"} ↗
          </a>
        </div>
      )}
      <h4 className="mt-4 text-sm font-semibold text-slate-900">{highlightsTitle}</h4>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
        {highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {stack.map((s) => (
          <Chip key={s} tone="navy">
            {s}
          </Chip>
        ))}
      </div>
      <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
        <a href={live} className={linkBtnPrimary} {...ext}>
          Open live app ↗
        </a>
        <a href={repo} className={linkBtnSecondary} {...ext}>
          View source on GitHub ↗
        </a>
      </div>
    </article>
  );
}
