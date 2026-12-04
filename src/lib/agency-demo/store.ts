import { ACTOR_IDS, SCENARIO_IDS, seedState, type AState, type AuditEntry, type OutputCard } from "./engine";

const KEY = "agency-workflow-showcase:v1";
const SERVER_SNAPSHOT: AState = seedState();

let current: AState = SERVER_SNAPSHOT;
let loaded = false;
let epoch = 0;
const listeners = new Set<() => void>();
const epochListeners = new Set<() => void>();

const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const oneOf = <T extends string>(v: unknown, opts: readonly T[]): v is T => isStr(v) && (opts as readonly string[]).includes(v);
const isIso = (v: unknown): v is string => isStr(v) && !Number.isNaN(Date.parse(v));

function isAudit(x: unknown): x is AuditEntry {
  if (!x || typeof x !== "object") return false;
  const a = x as Partial<AuditEntry>;
  return (
    isStr(a.id) &&
    isIso(a.ts) &&
    isStr(a.runLabel) &&
    (a.scenarioId === "seed" || oneOf(a.scenarioId, SCENARIO_IDS)) &&
    oneOf(a.actor, ACTOR_IDS) &&
    isStr(a.action) &&
    oneOf(a.gate, ["none", "required", "approved", "edited", "cancelled", "blocked"] as const) &&
    oneOf(a.result, ["ok", "paused", "cancelled", "blocked"] as const)
  );
}
function isOutput(x: unknown): x is OutputCard {
  if (!x || typeof x !== "object") return false;
  const o = x as Partial<OutputCard>;
  return (
    isStr(o.id) &&
    isIso(o.ts) &&
    isStr(o.runLabel) &&
    oneOf(o.scenarioId, SCENARIO_IDS) &&
    isStr(o.title) &&
    oneOf(o.outcome, ["approved", "edited", "cancelled"] as const) &&
    isNum(o.redactions) &&
    isStr(o.md)
  );
}
function isValid(x: unknown): x is AState {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<AState>;
  return (
    s.version === 1 &&
    isNum(s.runCount) &&
    Number.isInteger(s.runCount) &&
    s.runCount >= 0 &&
    Array.isArray(s.audit) &&
    s.audit.every(isAudit) &&
    Array.isArray(s.outputs) &&
    s.outputs.every(isOutput)
  );
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      current = isValid(parsed) ? parsed : SERVER_SNAPSHOT;
    }
  } catch {
    current = SERVER_SNAPSHOT; /* corrupt or blocked storage -> seed */
  }
}
function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* in-memory only */
  }
}
const emit = () => listeners.forEach((l) => l());

export function getSnapshot(): AState {
  load();
  return current;
}
export const getServerSnapshot = (): AState => SERVER_SNAPSHOT;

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
export function update(fn: (s: AState) => AState) {
  load();
  current = fn(current);
  persist();
  emit();
}
export const getEpoch = () => epoch;
export function subscribeEpoch(l: () => void): () => void {
  epochListeners.add(l);
  return () => {
    epochListeners.delete(l);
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
