import { seedState } from "./engine";
import type { DemoState, Intake, LogEntry, Member, Quote, QuoteLine } from "./types";

const KEY = "ops-automation-demo:v1";
const SERVER_SNAPSHOT: DemoState = seedState();

let current: DemoState = SERVER_SNAPSHOT;
let loaded = false;
let epoch = 0;
const epochListeners = new Set<() => void>();
const listeners = new Set<() => void>();

const isStr = (v: unknown): v is string => typeof v === "string";
const isIso = (v: unknown): v is string => isStr(v) && !Number.isNaN(Date.parse(v));
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isNullStr = (v: unknown): v is string | null => v === null || isStr(v);
const oneOf = <T extends string>(v: unknown, opts: readonly T[]): v is T => isStr(v) && (opts as readonly string[]).includes(v);

function isIntake(x: unknown): x is Intake {
  if (!x || typeof x !== "object") return false;
  const i = x as Partial<Intake>;
  return (
    isStr(i.businessName) &&
    isStr(i.contactName) &&
    isStr(i.suburb) &&
    isStr(i.state) &&
    oneOf(i.service, ["solar", "fitout", "landscape"] as const) &&
    isNum(i.quantity) &&
    oneOf(i.urgency, ["standard", "priority", "emergency"] as const) &&
    isStr(i.notes)
  );
}

function isQuoteLine(x: unknown): x is QuoteLine {
  if (!x || typeof x !== "object") return false;
  const l = x as Partial<QuoteLine>;
  return isStr(l.label) && isStr(l.detail) && isNum(l.amount);
}

function isQuote(x: unknown): x is Quote {
  if (!x || typeof x !== "object") return false;
  const q = x as Partial<Quote>;
  return (
    isStr(q.id) &&
    isIso(q.createdAt) &&
    isIntake(q.intake) &&
    Array.isArray(q.lines) &&
    q.lines.every(isQuoteLine) &&
    isNum(q.subtotal) &&
    isNum(q.gst) &&
    isNum(q.total) &&
    isNum(q.deposit) &&
    isIso(q.validUntil) &&
    isStr(q.crmId) &&
    isStr(q.driveFolder) &&
    isBool(q.seed)
  );
}

function isMember(x: unknown): x is Member {
  if (!x || typeof x !== "object") return false;
  const m = x as Partial<Member>;
  return (
    isStr(m.id) &&
    isStr(m.name) &&
    isStr(m.plan) &&
    isNum(m.amount) &&
    isStr(m.reason) &&
    oneOf(m.outcome, ["recover", "escalate"] as const) &&
    oneOf(m.status, ["failed", "recovered", "escalated"] as const) &&
    isNum(m.attempts) &&
    isNullStr(m.reminderPreview) &&
    isNullStr(m.alertPreview) &&
    (m.lastRunAt === null || isIso(m.lastRunAt))
  );
}

function isLogEntry(x: unknown): x is LogEntry {
  if (!x || typeof x !== "object") return false;
  const e = x as Partial<LogEntry>;
  return (
    isStr(e.id) &&
    isIso(e.ts) &&
    oneOf(e.source, ["quote", "payments", "system"] as const) &&
    oneOf(e.level, ["info", "success", "warn", "alert"] as const) &&
    isStr(e.message)
  );
}

function isValid(x: unknown): x is DemoState {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<DemoState>;
  return (
    s.version === 1 &&
    Array.isArray(s.quotes) &&
    s.quotes.every(isQuote) &&
    Array.isArray(s.members) &&
    s.members.every(isMember) &&
    Array.isArray(s.log) &&
    s.log.every(isLogEntry)
  );
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValid(parsed)) current = parsed;
      else current = SERVER_SNAPSHOT;
    }
  } catch {
    /* corrupt or blocked storage: fall back to the seed */
    current = SERVER_SNAPSHOT;
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage unavailable: state stays in memory for this session */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function getSnapshot(): DemoState {
  load();
  return current;
}

export function getServerSnapshot(): DemoState {
  return SERVER_SNAPSHOT;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      current = SERVER_SNAPSHOT;
      load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(fn: (s: DemoState) => DemoState) {
  load();
  current = fn(current);
  persist();
  emit();
}

export function getEpoch(): number {
  return epoch;
}

export function subscribeEpoch(listener: () => void): () => void {
  epochListeners.add(listener);
  return () => {
    epochListeners.delete(listener);
  };
}

export function resetDemo() {
  epoch += 1;
  epochListeners.forEach((l) => l());
  current = seedState();
  loaded = true;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  emit();
}
