import type { DemoState, Intake, LogEntry, Member, Quote, QuoteLine, ServiceKey, Urgency } from "./types";

export const CURRENCY = "AUD";
export const GST_RATE = 0.1;
export const DEPOSIT_RATE = 0.2;

export const SERVICES: Record<
  ServiceKey,
  { label: string; unit: string; rate: number; assessment: number; materialsPct: number }
> = {
  solar: { label: "Rooftop solar + battery install", unit: "kW", rate: 1450, assessment: 180, materialsPct: 0.18 },
  fitout: { label: "Commercial office fit-out", unit: "m²", rate: 650, assessment: 350, materialsPct: 0.22 },
  landscape: { label: "Pool & landscape build", unit: "m²", rate: 420, assessment: 220, materialsPct: 0.3 },
};

export const URGENCY: Record<Urgency, { label: string; pct: number }> = {
  standard: { label: "Standard (3–4 weeks)", pct: 0 },
  priority: { label: "Priority (1–2 weeks)", pct: 0.15 },
  emergency: { label: "Emergency (48 hours)", pct: 0.3 },
};

export const AU_STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"] as const;

export interface Preset {
  key: string;
  title: string;
  blurb: string;
  intake: Intake;
}

export const PRESETS: Preset[] = [
  {
    key: "adelaide-solar",
    title: "Adelaide Solar Site Visit",
    blurb: "Trade business · SA · 6.6 kW + battery",
    intake: {
      businessName: "Southern Sun Electrical (Demo)",
      contactName: "Alex Morgan (Demo)",
      suburb: "Glenelg",
      state: "SA",
      service: "solar",
      quantity: 6.6,
      urgency: "standard",
      notes: "Single-storey roof, north-facing. Customer wants battery-ready wiring and a monitoring app.",
    },
  },
  {
    key: "sydney-fitout",
    title: "Sydney Commercial Fit-out",
    blurb: "Commercial · NSW · 220 m² office",
    intake: {
      businessName: "Harbourline Fitouts (Demo)",
      contactName: "Sam Rivera (Demo)",
      suburb: "Parramatta",
      state: "NSW",
      service: "fitout",
      quantity: 220,
      urgency: "priority",
      notes: "Level 4 tenancy, open plan + 3 meeting rooms. Out-of-hours access only.",
    },
  },
  {
    key: "brisbane-landscape",
    title: "Brisbane Pool & Landscape",
    blurb: "Residential trade · QLD · 140 m²",
    intake: {
      businessName: "Riverbend Landscapes (Demo)",
      contactName: "Jamie Chen (Demo)",
      suburb: "Indooroopilly",
      state: "QLD",
      service: "landscape",
      quantity: 140,
      urgency: "emergency",
      notes: "Storm damage to retaining wall and pool surround. Insurance assessor visiting this week.",
    },
  },
];

export const BLANK_INTAKE: Intake = {
  businessName: "",
  contactName: "",
  suburb: "",
  state: "NSW",
  service: "solar",
  quantity: 1,
  urgency: "standard",
  notes: "",
};

export function validateIntake(i: Intake): Partial<Record<keyof Intake, string>> {
  const e: Partial<Record<keyof Intake, string>> = {};
  if (i.businessName.trim().length < 2) e.businessName = "Business name is required (min 2 characters).";
  if (i.contactName.trim().length < 2) e.contactName = "Contact name is required (use a fake demo name).";
  if (i.suburb.trim().length < 2) e.suburb = "Suburb is required.";
  if (!Number.isFinite(i.quantity) || i.quantity <= 0) e.quantity = "Enter a quantity greater than 0.";
  else if (i.quantity > 5000) e.quantity = "Demo limit is 5,000.";
  return e;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export const money = (n: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: CURRENCY }).format(n);

/** Fixed-zone time formatting so server HTML and client render identically. */
export function fmtTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: "Asia/Manila",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function nextQuoteId(quotes: Quote[]): string {
  const max = quotes.reduce((m, q) => Math.max(m, Number(q.id.split("-")[2]) || 0), 0);
  return `Q-2026-${String(max + 1).padStart(4, "0")}`;
}

export function buildQuote(intake: Intake, id: string, nowIso: string, seed = false): Quote {
  const svc = SERVICES[intake.service];
  const labour = r2(intake.quantity * svc.rate);
  const materials = r2(labour * svc.materialsPct);
  const base = r2(svc.assessment + labour + materials);
  const urgencyAmt = r2(base * URGENCY[intake.urgency].pct);
  const subtotal = r2(base + urgencyAmt);
  const gst = r2(subtotal * GST_RATE);
  const total = r2(subtotal + gst);
  const lines: QuoteLine[] = [
    { label: "Site visit & assessment", detail: "Flat fee", amount: svc.assessment },
    { label: svc.label, detail: `${intake.quantity} ${svc.unit} × ${money(svc.rate)}`, amount: labour },
    { label: "Materials & hardware allowance", detail: `${Math.round(svc.materialsPct * 100)}% of labour`, amount: materials },
  ];
  if (urgencyAmt > 0) {
    lines.push({
      label: `Scheduling surcharge — ${URGENCY[intake.urgency].label.split(" (")[0]}`,
      detail: `${Math.round(URGENCY[intake.urgency].pct * 100)}% of base`,
      amount: urgencyAmt,
    });
  }
  const seq = id.split("-")[2];
  const valid = new Date(new Date(nowIso).getTime() + 14 * 86400000).toISOString().slice(0, 10);
  return {
    id,
    createdAt: nowIso,
    intake,
    lines,
    subtotal,
    gst,
    total,
    deposit: r2(total * DEPOSIT_RATE),
    validUntil: valid,
    crmId: `DEMO-DL-${1000 + Number(seq)}`,
    driveFolder: `/Demo Drive/Quotes/${id} — ${intake.businessName.replace(" (Demo)", "")}`,
    seed,
  };
}

export function quoteToMarkdown(q: Quote): string {
  const svc = SERVICES[q.intake.service];
  const rows = q.lines.map((l) => `| ${l.label} | ${l.detail} | ${money(l.amount)} |`).join("\n");
  return `# Quote ${q.id} — DEMO DATA

> Synthetic output from the Ops & AI Automation Simulator. Not a real quote.

**Prepared for:** ${q.intake.contactName}, ${q.intake.businessName}
**Site:** ${q.intake.suburb}, ${q.intake.state}
**Service:** ${svc.label} (${q.intake.quantity} ${svc.unit})
**Priority:** ${URGENCY[q.intake.urgency].label}
**Valid until:** ${q.validUntil}

| Item | Basis | Amount (${CURRENCY}) |
| --- | --- | ---: |
${rows}
| **Subtotal** | | **${money(q.subtotal)}** |
| GST (${GST_RATE * 100}%) | | ${money(q.gst)} |
| **Total** | | **${money(q.total)}** |

**Deposit to confirm (${DEPOSIT_RATE * 100}%):** ${money(q.deposit)}

**Notes:** ${q.intake.notes || "—"}

---
CRM deal: ${q.crmId} (simulated) · Drive folder: ${q.driveFolder} (simulated)
`;
}

export function quoteToJson(q: Quote): string {
  return JSON.stringify({ demoData: true, currency: CURRENCY, ...q }, null, 2);
}

/* ---------- Payments ---------- */

export function firstName(n: string): string {
  return n.split(" ")[0].replace(".", "");
}

export function reminderText(m: Member): string {
  return `[SMS + email — preview only, nothing is sent]\n"Hi ${firstName(m.name)}, your ${m.plan} payment of ${money(m.amount)} didn't go through (${m.reason.toLowerCase()}). We'll retry automatically in 48 hours. Update your details here: https://example.com/update-payment (demo link)"`;
}

export function alertText(m: Member): string {
  return `[Ops Slack #ops-alerts + email — preview only, nothing is sent]\n🚨 Payment escalated — member ${m.id} (${m.name}, ${m.plan})\nAmount at risk: ${money(m.amount)} · Reason: ${m.reason}\nAttempts: 2 failed · Reminder sent: yes\nSuggested action: front-desk call within 24 h, offer to update the card on file.`;
}

export const SEED_TS = "2026-12-04T01:00:00.000Z";

function seedMembers(): Member[] {
  const base = (
    id: string,
    name: string,
    plan: string,
    amount: number,
    reason: string,
    outcome: Member["outcome"],
  ): Member => ({
    id,
    name,
    plan,
    amount,
    reason,
    outcome,
    status: "failed",
    attempts: 0,
    reminderPreview: null,
    alertPreview: null,
    lastRunAt: null,
  });
  return [
    base("D-1042", "J. Whitfield", "Premium 12-mo", 59.9, "Insufficient funds", "recover"),
    base("D-1043", "M. Okafor", "Standard monthly", 39.9, "Card expired", "escalate"),
    base("D-1047", "P. Nguyen", "Premium 12-mo", 59.9, "Bank decline (do not honour)", "recover"),
    base("D-1051", "L. Fraser", "Off-peak monthly", 29.9, "Insufficient funds", "recover"),
    base("D-1058", "T. Barakat", "Family plan", 89.9, "Card expired — new card required", "escalate"),
  ];
}

export function seedState(): DemoState {
  const q1 = buildQuote(
    { ...PRESETS[0].intake, businessName: "Coastline Solar Co (Demo)", suburb: "Henley Beach", quantity: 8.2 },
    "Q-2026-0001",
    SEED_TS,
    true,
  );
  const q2 = buildQuote(
    { ...PRESETS[2].intake, businessName: "Bayview Pools (Demo)", suburb: "Manly", state: "NSW", quantity: 90, urgency: "standard" },
    "Q-2026-0002",
    SEED_TS,
    true,
  );
  return {
    version: 1,
    quotes: [q2, q1],
    members: seedMembers(),
    log: [
      { id: "seed-3", ts: SEED_TS, source: "system", level: "info", message: "Demo dataset loaded (synthetic, stored only in this browser)." },
      { id: "seed-2", ts: SEED_TS, source: "payments", level: "warn", message: "Nightly billing run: 5 membership payments failed and were queued for retry." },
      { id: "seed-1", ts: SEED_TS, source: "quote", level: "success", message: "2 earlier quotes (Q-2026-0001, Q-2026-0002) already in the pipeline." },
    ],
  };
}

export function mkLog(
  source: LogEntry["source"],
  level: LogEntry["level"],
  message: string,
  nowIso: string,
  salt: string,
): LogEntry {
  return { id: `${nowIso}-${salt}`, ts: nowIso, source, level, message };
}

/* ---------- Digest ---------- */

export interface Digest {
  asOf: string;
  quotes: number;
  pipelineValue: number;
  avgQuote: number;
  recovered: number;
  recoveredValue: number;
  escalated: number;
  escalatedValue: number;
  pending: number;
  pendingValue: number;
  recoveryRate: number | null;
  actions: string[];
  text: string;
}

export function buildDigest(s: DemoState): Digest {
  const quotes = s.quotes.length;
  const pipelineValue = r2(s.quotes.reduce((a, q) => a + q.total, 0));
  const rec = s.members.filter((m) => m.status === "recovered");
  const esc = s.members.filter((m) => m.status === "escalated");
  const pen = s.members.filter((m) => m.status === "failed");
  const sum = (arr: Member[]) => r2(arr.reduce((a, m) => a + m.amount, 0));
  const handled = rec.length + esc.length;
  const recoveryRate = handled ? Math.round((rec.length / handled) * 100) : null;
  const asOf = s.log[0]?.ts ?? SEED_TS;

  const actions: string[] = [];
  for (const m of esc) actions.push(`Call ${m.name} (${m.id}) — ${m.reason.toLowerCase()}, ${money(m.amount)} at risk. Due within 24 h.`);
  if (pen.length) actions.push(`${pen.length} failed payment${pen.length > 1 ? "s" : ""} (${money(sum(pen))}) still waiting — run the retry cycle.`);
  for (const q of s.quotes.filter((x) => x.total >= 10000).slice(0, 3))
    actions.push(`Follow up on ${q.id} (${q.intake.businessName.replace(" (Demo)", "")}, ${money(q.total)}) — valid until ${q.validUntil}.`);
  if (!actions.length) actions.push("No open actions. Pipeline and payments are clear.");

  const lines = [
    `Daily Ops Digest — ${fmtDate(asOf)} (demo data, as of ${fmtTime(asOf)} PHT)`,
    ``,
    `QUOTES`,
    `• ${quotes} quote${quotes === 1 ? "" : "s"} generated · pipeline value ${money(pipelineValue)} incl. GST${quotes ? ` · average ${money(r2(pipelineValue / quotes))}` : ""}`,
    ``,
    `MEMBERSHIP PAYMENTS`,
    `• Recovered: ${rec.length} (${money(sum(rec))})`,
    `• Escalated to ops: ${esc.length} (${money(sum(esc))} at risk)`,
    `• Still in failed queue: ${pen.length} (${money(sum(pen))})`,
    `• Recovery rate on handled cases: ${recoveryRate === null ? "n/a (no retries run yet)" : `${recoveryRate}%`}`,
    ``,
    `ACTION ITEMS`,
    ...actions.map((a, i) => `${i + 1}. ${a}`),
  ];
  return {
    asOf,
    quotes,
    pipelineValue,
    avgQuote: quotes ? r2(pipelineValue / quotes) : 0,
    recovered: rec.length,
    recoveredValue: sum(rec),
    escalated: esc.length,
    escalatedValue: sum(esc),
    pending: pen.length,
    pendingValue: sum(pen),
    recoveryRate,
    actions,
    text: lines.join("\n"),
  };
}
