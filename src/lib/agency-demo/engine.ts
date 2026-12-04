/* Pure logic + seed data for POC #3 (Agency Workflow Showcase). 100% synthetic and generic. */

export const SEED_TS = "2026-12-04T02:30:00.000Z";
export const MAX_AUDIT = 200;
export const MAX_OUTPUTS = 12;

export type RoleId = "chief" | "archivist" | "research" | "infra" | "qa" | "scout" | "content" | "video" | "dev";
export type ActorId = RoleId | "human";
export const ROLE_IDS: RoleId[] = ["chief", "archivist", "research", "infra", "qa", "scout", "content", "video", "dev"];
export const ACTOR_IDS: ActorId[] = [...ROLE_IDS, "human"];

export type CapId = "read" | "draft" | "notes" | "send" | "merge" | "prod";
export type Perm = "auto" | "gate" | "never";
export const CAPS: { id: CapId; label: string }[] = [
  { id: "read", label: "Read data" },
  { id: "draft", label: "Draft content" },
  { id: "notes", label: "Internal notes & tasks" },
  { id: "send", label: "Send externally" },
  { id: "merge", label: "Merge or publish" },
  { id: "prod", label: "Write to production" },
];

export interface RoleDef {
  id: ActorId;
  name: string;
  tag: string;
  scope: string;
  auto: string[];
  gated: string[];
  never: string[];
  perms: Perm[] | null; // order matches CAPS; null for the human approver
}

export const ROLES: RoleDef[] = [
  {
    id: "chief",
    name: "Coordinator",
    tag: "Routes & redacts",
    scope: "The hub. Routes requests to the right role, assembles drafts from the other roles, runs the redaction check and prepares every approval prompt.",
    auto: ["Read task briefs and role outputs", "Assign work and track handoffs", "Assemble and redact drafts"],
    gated: ["Send any message outside the workspace", "Publish a brief or report", "Release a final deliverable"],
    never: ["Approve its own gates", "Access secrets or credentials", "Write to production"],
    perms: ["auto", "auto", "auto", "gate", "gate", "never"],
  },
  {
    id: "archivist",
    name: "Inbox Archivist",
    tag: "Sorts & summarises",
    scope: "Sorts and summarises inbound threads, files them with labels and sets follow-up reminders.",
    auto: ["Read and label threads", "Summarise threads into short notes", "Set internal follow-up reminders"],
    gated: ["Reply to or forward any thread", "Bulk-archive or delete"],
    never: ["Share thread contents outside the workspace", "Open unknown attachments automatically"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "research",
    name: "Research Analyst",
    tag: "Scores & summarises",
    scope: "Gathers public information, scores opportunities against a written checklist and writes short, sourced summaries.",
    auto: ["Search and read public sources", "Score and rank against a checklist", "Cite sources in notes"],
    gated: ["Share a research summary outside the workspace"],
    never: ["Contact people directly", "Use private or paid data without approval"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "infra",
    name: "Infra Monitor",
    tag: "Read-only watch",
    scope: "Watches uptime, build and error summaries in read-only mode and drafts incident notes.",
    auto: ["Read status and log summaries", "Draft incident or health notes", "Raise an internal alert"],
    gated: ["Notify clients or external channels", "Suggest a rollback for a human to run"],
    never: ["Restart, deploy or change production", "Hold write credentials"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "qa",
    name: "QA Reviewer",
    tag: "SHIP READY or HOLD",
    scope: "Reviews changes against a checklist (checks, accessibility, privacy) and issues a SHIP READY or HOLD verdict with findings.",
    auto: ["Read diffs and check results", "Run non-destructive checks in a sandbox", "Write a verdict with findings"],
    gated: ["Post findings to an external tracker", "Request a merge for a human to approve"],
    never: ["Merge or deploy", "Edit the code under review"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "scout",
    name: "Lead Scout",
    tag: "Finds opportunities",
    scope: "Finds and logs opportunities that match a written profile, with sources and a fit note.",
    auto: ["Search public listings", "Log opportunities in a shared sheet (draft status)", "Flag fit against the profile"],
    gated: ["Reach out to a lead", "Share lead details outside the workspace"],
    never: ["Send unsolicited messages", "Store personal contact details in notes"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "content",
    name: "Content Strategist",
    tag: "Drafts proposals",
    scope: "Drafts proposals, posts and briefs in an approved tone and keeps a content calendar.",
    auto: ["Draft proposals, posts and briefs", "Revise drafts after human edits", "Maintain the content calendar"],
    gated: ["Publish or send any draft"],
    never: ["Invent client results or testimonials", "Publish without approval"],
    perms: ["auto", "auto", "auto", "gate", "gate", "never"],
  },
  {
    id: "video",
    name: "Video Editor",
    tag: "Storyboards & cuts",
    scope: "Prepares scripts, storyboards and rough cuts from approved source material.",
    auto: ["Draft scripts and storyboards", "Assemble rough cuts from approved clips", "Generate captions for review"],
    gated: ["Publish or share a cut"],
    never: ["Use footage or audio without clearance", "Publish without approval"],
    perms: ["auto", "auto", "auto", "gate", "gate", "never"],
  },
  {
    id: "dev",
    name: "MVP Developer",
    tag: "Builds on a branch",
    scope: "Builds small features and fixes on a branch, opens pull requests and responds to review.",
    auto: ["Work on a feature branch", "Open a pull request with notes", "Respond to review comments"],
    gated: ["Request a merge"],
    never: ["Merge its own changes", "Push to protected branches", "Touch production data or secrets"],
    perms: ["auto", "auto", "auto", "gate", "never", "never"],
  },
  {
    id: "human",
    name: "Human approver",
    tag: "Owns every gate",
    scope: "Owns every gate: reads the redacted draft, then approves, edits or cancels. Merges and production changes are done by a human only.",
    auto: ["Approve, edit or cancel any gate", "Change roles and permissions", "Pause the whole team"],
    gated: ["Every decision is written to the audit log"],
    never: ["Delegate production access to an agent"],
    perms: null,
  },
];
export const roleOf = (id: ActorId): RoleDef => ROLES.find((r) => r.id === id) ?? ROLES[0];
export const actorName = (id: ActorId) => roleOf(id).name;

/* ---------------- state ---------------- */
export type ScenarioId = "lead" | "pr" | "brief";
export const SCENARIO_IDS: ScenarioId[] = ["lead", "pr", "brief"];
export type GateKind = "none" | "required" | "approved" | "edited" | "cancelled" | "blocked";
export type ResultKind = "ok" | "paused" | "cancelled" | "blocked";
export type Outcome = "approved" | "edited" | "cancelled";

export interface AuditEntry {
  id: string;
  ts: string;
  runLabel: string;
  scenarioId: ScenarioId | "seed";
  actor: ActorId;
  action: string;
  gate: GateKind;
  result: ResultKind;
}
export interface OutputCard {
  id: string;
  ts: string;
  runLabel: string;
  scenarioId: ScenarioId;
  title: string;
  outcome: Outcome;
  redactions: number;
  md: string;
}
export interface AState {
  version: 1;
  runCount: number;
  audit: AuditEntry[]; // newest first
  outputs: OutputCard[]; // newest first
}

export function seedState(): AState {
  const e = (n: number, min: number, actor: ActorId, action: string, gate: GateKind, result: ResultKind): AuditEntry => ({
    id: `seed-${n}`,
    ts: new Date(Date.parse(SEED_TS) + min * 60000).toISOString(),
    runLabel: "Sample run",
    scenarioId: "seed",
    actor,
    action,
    gate,
    result,
  });
  const chronological = [
    e(1, 0, "scout", "Scouted a sample lead that matches the written profile (synthetic).", "none", "ok"),
    e(2, 1, "research", "Scored the lead against the checklist: 82/100.", "none", "ok"),
    e(3, 2, "content", "Drafted a proposal outline (draft only).", "none", "ok"),
    e(4, 3, "chief", "Requested approval: send the proposal draft?", "required", "paused"),
    e(5, 5, "human", "Approved the proposal draft.", "approved", "ok"),
    e(6, 6, "infra", "Attempted a production change. Blocked by the read-only policy; a human must do it.", "blocked", "blocked"),
  ];
  return { version: 1, runCount: 0, audit: chronological.reverse(), outputs: [] };
}

/* ---------------- scenarios ---------------- */
export interface WorkStep {
  kind: "work";
  actor: RoleId;
  text: string;
}
export interface GateStep {
  kind: "gate";
  prompt: string;
  draft: string;
}
export type Step = WorkStep | GateStep;
export interface ScenarioDef {
  id: ScenarioId;
  title: string;
  blurb: string;
  holdOption?: string;
}
export const SCENARIOS: ScenarioDef[] = [
  {
    id: "lead",
    title: "New client lead to proposal",
    blurb: "Scouted, scored, proposal drafted, then a human approval gate before anything is sent (simulated).",
  },
  {
    id: "pr",
    title: "Pull request to merge approval",
    blurb: "Opened, QA review, SHIP READY or HOLD verdict, then a human approves the merge.",
    holdOption: "Simulate a failing check (HOLD verdict)",
  },
  {
    id: "brief",
    title: "Weekly ops brief assembly",
    blurb: "Role summaries are assembled into one brief, then a human approves before it is shared.",
  },
];
export const scenarioOf = (id: ScenarioId) => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];

export function buildSteps(id: ScenarioId, hold: boolean): Step[] {
  if (id === "lead") {
    return [
      { kind: "work", actor: "scout", text: "Scouted a new inbound lead: Lead A, a multi-branch retail chain that needs booking and stock automation (synthetic)." },
      { kind: "work", actor: "research", text: "Scored the lead against the written checklist: 82/100 (scope, budget range, timezone overlap)." },
      { kind: "work", actor: "content", text: "Drafted a proposal outline: scope, timeline and fixed-price options (draft only)." },
      { kind: "work", actor: "chief", text: "Assembled the draft proposal and ran the redaction check." },
      {
        kind: "gate",
        prompt: "Send this proposal draft to Lead A?",
        draft:
          "Hi Lead A team,\n\nThanks for reaching out about automating bookings and branch stock. Based on what you shared, I suggest a two-phase plan: (1) a booking flow with automated reminders, (2) a multi-branch stock view with low-stock alerts.\n\nProposed timeline: 3 weeks. Pricing: fixed price, quoted in writing before work starts.\n\nHappy to walk through it on a short call.\n\n[Sender name]",
      },
      { kind: "work", actor: "chief", text: "Sent the approved proposal (simulated, nothing was actually sent)." },
      { kind: "work", actor: "archivist", text: "Filed the thread under Leads and set a 3-day follow-up reminder (simulated)." },
    ];
  }
  if (id === "pr") {
    return [
      { kind: "work", actor: "dev", text: "Opened a pull request: Add reminder settings page, with a short change summary (synthetic)." },
      { kind: "work", actor: "qa", text: "Ran checks in a sandbox: lint, types, build and end-to-end (simulated results)." },
      {
        kind: "work",
        actor: "qa",
        text: hold ? "Verdict: HOLD. 1 blocker (keyboard focus is trapped in the settings dialog) and 2 nits." : "Verdict: SHIP READY. 0 blockers, 2 nits.",
      },
      { kind: "work", actor: "chief", text: hold ? "Prepared the HOLD findings for the human approver." : "Prepared the merge summary for the human approver." },
      {
        kind: "gate",
        prompt: hold ? "Send the HOLD findings back to the developer?" : "Approve this merge?",
        draft: hold
          ? "HOLD findings\n- Blocker: keyboard focus is trapped in the settings dialog\n- Nits: 2 copy edits\n- Next step: developer fixes, QA re-reviews"
          : "Merge summary\n- Change: Add reminder settings page\n- Checks: lint, types, build and end-to-end passed\n- QA verdict: SHIP READY (0 blockers, 2 nits)\n- Risk: low, no data migrations\n- Rollback: revert the merge",
      },
      hold
        ? { kind: "work", actor: "dev", text: "Received the change request and queued the fixes. No merge was performed; QA will re-review." }
        : { kind: "work", actor: "chief", text: "Recorded the human merge approval. A human performs the merge; production stays read-only (simulated)." },
      hold
        ? { kind: "work", actor: "qa", text: "Scheduled a re-review once the fixes are pushed." }
        : { kind: "work", actor: "infra", text: "Ran a read-only post-merge health check: all green (simulated)." },
    ];
  }
  return [
    { kind: "work", actor: "archivist", text: "Summarised the week's threads: 128 received, 14 need a reply, 3 are overdue (synthetic counts)." },
    { kind: "work", actor: "infra", text: "Read-only health summary: 99.9% uptime, 0 incidents, 2 slow builds (synthetic)." },
    { kind: "work", actor: "research", text: "Pipeline summary: 6 active leads, 2 proposals out, 1 awaiting a decision (synthetic)." },
    { kind: "work", actor: "video", text: "Storyboarded a 30-second recap clip for the team channel (draft only)." },
    { kind: "work", actor: "content", text: "Drafted the weekly brief from the summaries above." },
    { kind: "work", actor: "chief", text: "Assembled the brief and ran the redaction check." },
    {
      kind: "gate",
      prompt: "Share this brief with the team?",
      draft:
        "Weekly ops brief\n\nInbox: 128 threads, 14 need a reply, 3 overdue.\nHealth: 99.9% uptime, 0 incidents.\nPipeline: 6 active leads, 2 proposals out.\n\nNext week: clear the 3 overdue replies, review the 2 proposals, approve the recap clip.",
    },
    { kind: "work", actor: "chief", text: "Published the approved brief to the internal channel (simulated)." },
  ];
}

/* ---------------- redaction ---------------- */
export interface Redacted {
  text: string;
  count: number;
}
export function redact(input: string): Redacted {
  let count = 0;
  const sub = (re: RegExp, label: string) => {
    input = input.replace(re, () => {
      count += 1;
      return `[${label} redacted]`;
    });
  };
  // Links: any scheme:// URL first, so the rest of the URL is not re-matched.
  sub(/[a-z][a-z0-9+.-]*:\/\/[^\s<>"']+/gi, "link");
  // Obfuscated emails, then a standard address.
  sub(/[\w.+-]+\s*[\[(]\s*at\s*[\])]\s*[\w.-]+\s*[\[(]\s*dot\s*[\])]\s*[a-z]{2,}/gi, "email");
  sub(/[\w.+-]+\s*[\[(]\s*at\s*[\])]\s*[\w.-]+\.[a-z]{2,}/gi, "email");
  sub(/[\w.+-]+＠[\w.-]+\.[a-z]{2,}/gi, "email");
  sub(/[\w.+-]+\s+at\s+[\w-]+(?:\s+dot\s+[a-z]+)+/gi, "email");
  sub(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "email");
  // IPv4, shortener domains (with path), then a bare domain with a common TLD.
  sub(/\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g, "ip");
  sub(/\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:ly|me|be|gl)(?:\/[^\s<>"']*)?/gi, "link");
  sub(/\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|org|net|io|dev|co|app|ai|ph|au|uk|info|edu|gov|example|test)\b/gi, "link");
  // 16-digit cards (spaces, dashes, or none) before phone grouping, so the last group is not left behind.
  sub(/\b(?:\d{4}[ -]?){3}\d{4}\b/g, "card");
  // Phones: +, %2B-encoded, leftover 63 prefix, landlines, grouped digits, bare 10-digit mobiles starting with 9.
  sub(/\+\d[\d\s().-]{7,}\d/g, "phone");
  sub(/%2B\d[\d%s().-]{7,}\d/gi, "phone");
  sub(/\b63[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{3,4}\b/g, "phone");
  sub(/\(\d{1,4}\)\s*\d{3,5}[\s.-]?\d{3,5}\b/g, "phone");
  sub(/\b\d{3,4}[\s.-]\d{3,4}[\s.-]\d{3,4}\b/g, "phone");
  sub(/\b(?:0\d{9,12}|63\d{8,12})\b/g, "phone");
  sub(/\b9\d{9}\b/g, "phone");
  // Common token shapes: prefixed secrets, JWTs, long hex, 32+ opaque tokens.
  sub(/\b(?:sk|pk|ghp|gho|github_pat|xox[a-z]|AIza|ya29)[-_][A-Za-z0-9_-]{8,}\b/g, "secret");
  sub(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, "token");
  sub(/\b[0-9a-f]{32,}\b/gi, "token");
  sub(/\b[A-Za-z0-9_-]{32,}\b/g, "token");
  return { text: input, count };
}

/* ---------------- run model ---------------- */
export interface LogLine {
  kind: "work" | "gate" | "decision";
  actor: ActorId;
  from: ActorId | null;
  text: string;
}
export type RunStatus = "running" | "gate" | "editing" | "done";
export interface Run {
  scenarioId: ScenarioId;
  hold: boolean;
  label: string;
  steps: Step[];
  idx: number;
  status: RunStatus;
  log: LogLine[];
  gateDraft: string;
  finalDraft: string | null;
  outcome: Outcome | null;
  card: OutputCard | null;
  redactions: number;
}
export interface AuditSeed {
  actor: ActorId;
  action: string;
  gate: GateKind;
  result: ResultKind;
}

export function startRun(scenarioId: ScenarioId, hold: boolean, label: string): { run: Run; audit: AuditSeed[] } {
  const run: Run = {
    scenarioId,
    hold: scenarioId === "pr" ? hold : false,
    label,
    steps: buildSteps(scenarioId, scenarioId === "pr" ? hold : false),
    idx: 0,
    status: "running",
    log: [],
    gateDraft: "",
    finalDraft: null,
    outcome: null,
    card: null,
    redactions: 0,
  };
  return { run, audit: [{ actor: "chief", action: `Opened ${label}: ${scenarioOf(scenarioId).title}.`, gate: "none", result: "ok" }] };
}

const lastActor = (run: Run): ActorId | null => (run.log.length ? run.log[run.log.length - 1].actor : null);

/** Advance one animation step. Pure: returns the next run and the audit entries it produced. */
export function stepRun(run: Run): { run: Run; audit: AuditSeed[]; finished: boolean } {
  const step = run.steps[run.idx];
  if (!step || run.status !== "running") return { run, audit: [], finished: false };
  if (step.kind === "gate") {
    return {
      run: {
        ...run,
        status: "gate",
        gateDraft: step.draft,
        log: [...run.log, { kind: "gate", actor: "chief", from: lastActor(run), text: `Paused at the approval gate: ${step.prompt}` }],
      },
      audit: [{ actor: "chief", action: `Requested approval: ${step.prompt}`, gate: "required", result: "paused" }],
      finished: false,
    };
  }
  const next = run.idx + 1;
  const finished = next >= run.steps.length;
  return {
    run: {
      ...run,
      idx: next,
      status: finished ? "done" : "running",
      outcome: finished ? (run.finalDraft !== null ? "edited" : "approved") : run.outcome,
      log: [...run.log, { kind: "work", actor: step.actor, from: lastActor(run), text: step.text }],
    },
    audit: [{ actor: step.actor, action: step.text, gate: "none", result: "ok" }],
    finished,
  };
}

export function approveGate(run: Run): { run: Run; audit: AuditSeed[] } {
  const step = run.steps[run.idx];
  const prompt = step && step.kind === "gate" ? step.prompt : "the gate";
  return {
    run: { ...run, idx: run.idx + 1, status: "running", log: [...run.log, { kind: "decision", actor: "human", from: "chief", text: `Approved: ${prompt}` }] },
    audit: [{ actor: "human", action: `Approved: ${prompt}`, gate: "approved", result: "ok" }],
  };
}

export const EDIT_MIN = 10;
export const EDIT_MAX = 700;
export function validateEdit(text: string): string | null {
  const t = text.trim();
  if (t.length < EDIT_MIN) return `Write at least ${EDIT_MIN} characters, or approve the original draft.`;
  if (t.length > EDIT_MAX) return `Keep the draft under ${EDIT_MAX} characters.`;
  return null;
}

export function saveEditGate(run: Run, edited: string): { run: Run; audit: AuditSeed[] } {
  const step = run.steps[run.idx];
  const prompt = step && step.kind === "gate" ? step.prompt : "the gate";
  const clean = redact(edited.trim());
  return {
    run: {
      ...run,
      idx: run.idx + 1,
      status: "running",
      finalDraft: clean.text,
      redactions: run.redactions + clean.count,
      log: [...run.log, { kind: "decision", actor: "human", from: "chief", text: `Edited the draft and approved: ${prompt}${clean.count ? ` (${clean.count} item${clean.count === 1 ? "" : "s"} redacted)` : ""}` }],
    },
    audit: [{ actor: "human", action: `Edited the draft and approved: ${prompt}`, gate: "edited", result: "ok" }],
  };
}

export function cancelGate(run: Run): { run: Run; audit: AuditSeed[] } {
  const step = run.steps[run.idx];
  const prompt = step && step.kind === "gate" ? step.prompt : "the gate";
  return {
    run: { ...run, status: "done", outcome: "cancelled", log: [...run.log, { kind: "decision", actor: "human", from: "chief", text: `Cancelled at the gate: ${prompt} The run stopped; nothing was sent.` }] },
    audit: [{ actor: "human", action: `Cancelled at the gate: ${prompt}`, gate: "cancelled", result: "cancelled" }],
  };
}

/* ---------------- audit + output helpers ---------------- */
let counter = 0;
export function uid(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export function withAudit(s: AState, label: string, scenarioId: ScenarioId, seeds: AuditSeed[], ts: string): AState {
  if (!seeds.length) return s;
  const entries: AuditEntry[] = seeds.map((a) => ({ id: uid("a"), ts, runLabel: label, scenarioId, ...a })).reverse();
  return { ...s, audit: [...entries, ...s.audit].slice(0, MAX_AUDIT) };
}

export const OUTCOME_LABEL: Record<Outcome, string> = { approved: "Approved", edited: "Approved with edits", cancelled: "Cancelled at the gate" };

export function fmtTs(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date(iso));
}
export function fmtStamp(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}

export function buildCard(run: Run, outcome: Outcome, ts: string): OutputCard {
  const sc = scenarioOf(run.scenarioId);
  const gate = run.steps.find((s): s is GateStep => s.kind === "gate");
  const draft = run.finalDraft ?? gate?.draft ?? "";
  const lines = run.log.map((l, i) => `${i + 1}. **${actorName(l.actor)}**: ${l.text}`);
  const raw = [
    `# Sample output: ${sc.title}`,
    "",
    "_Demo Data. Synthetic and redacted. Nothing was sent, merged or published._",
    "",
    `- **Run:** ${run.label}`,
    `- **Outcome:** ${OUTCOME_LABEL[outcome]}`,
    `- **Generated:** ${fmtStamp(ts)} PHT`,
    "",
    "## Workflow trace",
    ...lines,
    "",
    outcome === "cancelled" ? "## Draft (not released)" : outcome === "edited" ? "## Final draft (edited by the human approver)" : "## Final draft (approved)",
    "",
    ...draft.split("\n").map((l) => `> ${l}`),
    "",
    "## Guardrails applied",
    "- Draft-first: agents only produce drafts.",
    "- Human gate: no send, merge or publish without a decision.",
    "- Read-only production and zero secrets.",
    "- Redaction: common emails, phone numbers, links and tokens are replaced before storage.",
    "",
  ].join("\n");
  const r = redact(raw);
  const total = run.redactions + r.count;
  const body = total ? `${r.text}\n_Redaction removed ${total} item${total === 1 ? "" : "s"} from this output._\n` : r.text;
  return {
    id: uid("o"),
    ts,
    runLabel: run.label,
    scenarioId: run.scenarioId,
    title: sc.title,
    outcome,
    redactions: total,
    md: body,
  };
}

export function addOutput(s: AState, card: OutputCard): AState {
  return { ...s, outputs: [card, ...s.outputs].slice(0, MAX_OUTPUTS) };
}

export function outputFilename(c: OutputCard): string {
  return `${c.runLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${c.scenarioId}-${c.outcome}.md`;
}

export const GATE_LABEL: Record<GateKind, string> = {
  none: "No gate",
  required: "Approval required",
  approved: "Approved",
  edited: "Edited + approved",
  cancelled: "Cancelled",
  blocked: "Blocked by policy",
};
export const RESULT_LABEL: Record<ResultKind, string> = { ok: "OK", paused: "Paused", cancelled: "Cancelled", blocked: "Blocked" };

export const GUARDRAILS: { title: string; body: string }[] = [
  { title: "Draft-first", body: "Agents produce drafts and summaries. Nothing leaves the workspace as-is." },
  { title: "No sends without approval", body: "Every external send, merge or publish stops at a human gate: approve, edit or cancel." },
  { title: "Read-only production", body: "Agents can read status and summaries only. Production changes are done by a human." },
  { title: "Zero secrets", body: "No credentials, tokens or keys in prompts, drafts, logs or blueprints. Connections are configured outside the agents." },
  { title: "Redaction policy", body: "Common emails, phone numbers, links and tokens are redacted before a draft is stored or shared. Names can be generalised (for example, Lead A). This is a best-effort pass, not a guarantee." },
];
