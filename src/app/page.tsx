import Image from "next/image";
import Link from "next/link";
import { AI_ASSISTED, AI_CODING, BRGY, BUILD_STACK, CONTACT, OFFERS, PROFILE, TERMS, TULONG } from "@/data/portfolio";

const NAV = [
  { href: "#services", label: "Services" },
  { href: "#flagships", label: "Live work" },
  { href: "#demos", label: "Demos" },
  { href: "#contact", label: "Contact" },
];

const DEMOS = [
  {
    href: "/demos/ops-automation-demo",
    title: "Ops & AI Automation Simulator",
    does: "Turns a site-visit intake into a priced quote, retries failed payments and writes the daily digest.",
    result: "A downloadable quote, a recovery log and an ops summary.",
  },
  {
    href: "/demos/booking-storefront-mvp",
    title: "Booking & Multi-Branch Storefront MVP",
    does: "Studio booking with reminders, a three-branch store with cart, and a mock CMS that edits both.",
    result: "A confirmed booking with a calendar file, and stock that updates live.",
  },
  {
    href: "/demos/agency-workflow-showcase",
    title: "Agency Workflow Showcase",
    does: "A human-approved AI agent team with permissions, approval gates and an audit log.",
    result: "Every simulated action is approved, edited or cancelled by a person.",
  },
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-700">{children}</span>;
}

const linkBtnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const linkBtnSecondary =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500";
const textLink = "inline-flex min-h-11 items-center text-base font-semibold text-blue-700 hover:underline";

function SectionHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-8 max-w-3xl">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
      {intro && <p className="mt-2 text-base text-slate-700">{intro}</p>}
    </div>
  );
}

/** Booking call to action: email first, then WhatsApp and Viber (same contact details as before). */
function BookCta({ heading = "h2" }: { heading?: "h2" | "p" }) {
  const Title = heading;
  return (
    <div>
      <Title className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Have a project in mind? Let&apos;s book it.</Title>
      <div className="mt-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a href={CONTACT.emailHref} className={linkBtnPrimary}>
          Email {CONTACT.email}
        </a>
        <a href={CONTACT.whatsapp} target="_blank" rel="noopener" className={linkBtnSecondary}>
          WhatsApp {CONTACT.phoneDisplay}
        </a>
        <a href={CONTACT.viber} className={linkBtnSecondary}>
          Viber {CONTACT.phoneDisplay} (Viber app required)
        </a>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#main" className="inline-flex min-h-11 min-w-0 items-center text-base font-semibold text-slate-900">
            {PROFILE.name}
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="inline-flex min-h-11 items-center hover:text-blue-700">
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#contact" className="inline-flex min-h-11 shrink-0 items-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
            Book a project
          </a>
        </div>
        <nav aria-label="Sections" className="border-t border-slate-100 md:hidden">
          <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-1 text-sm font-medium text-slate-700">
            {NAV.map((n) => (
              <li key={n.href} className="shrink-0">
                <a href={n.href} className="inline-flex min-h-11 items-center rounded-md px-3 hover:bg-slate-100">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero */}
        <section className="border-b border-slate-200">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
            <p className="text-base font-medium text-slate-600">{PROFILE.title}</p>
            <h1 className="mt-2 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-6xl">{PROFILE.name}</h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-700">I build web apps, automations and AI-assisted ops for lean teams. Fast, direct, with working proof.</p>
            <p className="mt-4 max-w-3xl text-base text-slate-700 sm:text-lg">
              Before this, I worked as a Senior Customer Success Technical Architect at Confluent, focused on cloud adoption, troubleshooting, onboarding and documentation, and as a Cloud Architect at DysrupIT/Couchbase, building proofs of concept and demos and guiding adoption. I bring the same habits to Tech VA and automation work: getting teams set up quickly, troubleshooting calmly, writing clear documentation and delivering working prototypes.
            </p>
            <p className="mt-3 text-base text-slate-600">
              {PROFILE.base} · {PROFILE.regions} · {PROFILE.rate}
            </p>
            <div className="mt-10 border-t border-slate-200 pt-8">
              <BookCta heading="p" />
            </div>
            <p className="mt-8 text-base text-slate-600">2 live production apps · 3 interactive demos · synthetic data only</p>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHead title="Services" />
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {OFFERS.map((o) => (
              <div key={o.title} className="border-t border-slate-200 pt-4">
                <dt className="font-semibold text-slate-900">{o.title}</dt>
                <dd className="mt-1 text-base text-slate-700">{o.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 grid gap-3 text-base text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">Build stack: </span>
              {BUILD_STACK.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-slate-900">AI-assisted coding: </span>
              {AI_CODING.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-slate-900">AI-assisted support only: </span>
              {AI_ASSISTED.join(", ")}. Set up with AI assistance for straightforward needs, not deep specialist work.
            </p>
          </div>
        </section>

        {/* Flagships */}
        <section id="flagships" className="border-y border-slate-200 bg-slate-50">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <SectionHead title="Live work" intro="Two production apps with public source code." />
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
        <section id="demos" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHead title="Interactive demos" intro="Try them in your browser. Synthetic data, nothing is sent." />
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {DEMOS.map((d, i) => (
              <li key={d.href} className="grid min-w-0 gap-3 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-slate-900">
                    <span className="text-slate-600">{i + 1}. </span>
                    {d.title}
                  </h3>
                  <p className="mt-1 text-base text-slate-700">{d.does}</p>
                  <p className="mt-1 text-base text-slate-900">
                    <span className="font-semibold">Result: </span>
                    {d.result}
                  </p>
                </div>
                <Link href={d.href} className={linkBtnPrimary} aria-label={`View demo: ${d.title}`}>
                  View demo
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Terms */}
        <section id="terms" className="border-y border-slate-200 bg-slate-50">
          <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
            {TERMS.map((t) => (
              <div key={t.title}>
                <h3 className="font-semibold text-slate-900">{t.title}</h3>
                <p className="mt-1 text-base text-slate-700">{t.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="contact" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <BookCta />
          <div className="mt-8 flex flex-wrap gap-x-6 text-sm">
            <a className={textLink} href={PROFILE.github} {...ext}>
              GitHub: github.com/mark-ai-0420
            </a>
            <a className={textLink} href={PROFILE.tulongLive} {...ext}>
              TulongPH: tulongph.vercel.app
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 text-base text-slate-600 sm:px-6">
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
    <article id={id} className="flex h-full min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold text-slate-900">{name}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-800">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          {badge}
        </span>
      </div>
      <p className="mt-3 text-base text-slate-700">{summary}</p>
      {/* Primary links sit directly under the summary so they are never buried. */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a href={live} className={linkBtnPrimary} {...ext}>
          Open live app ↗
        </a>
        <a href={repo} className={linkBtnSecondary} {...ext}>
          View source on GitHub ↗
        </a>
        {threadUrl && (
          <a
            href={threadUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 w-fit max-w-full items-center px-1 text-base font-semibold text-blue-700 hover:underline"
          >
            {threadLabel ?? "See the launch thread"} ↗
          </a>
        )}
      </div>
      {/* Engineering notes, stack and proof image stay available in a keyboard-accessible disclosure. */}
      <div className="mt-auto pt-4">
      <details className="project-details border-t border-slate-200 pt-2">
        <summary>
          {highlightsTitle}
          <span className="sr-only"> for {name}</span>
        </summary>
        <div className="pb-1">
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-slate-700">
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
              className="mt-4 block max-w-[20rem] min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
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
