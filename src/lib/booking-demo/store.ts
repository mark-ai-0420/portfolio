import { BRANCH_IDS, seedState, type Activity, type Booking, type BState, type CartLine, type Order, type Plan, type Product } from "./engine";

const KEY = "booking-storefront-demo:v1";
const SERVER_SNAPSHOT: BState = seedState();

let current: BState = SERVER_SNAPSHOT;
let loaded = false;
let epoch = 0;
const listeners = new Set<() => void>();
const epochListeners = new Set<() => void>();

const isStr = (v: unknown): v is string => typeof v === "string";
const isIso = (v: unknown): v is string => isStr(v) && !Number.isNaN(Date.parse(v));
const isYmd = (v: unknown): v is string => isStr(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isHm = (v: unknown): v is string => isStr(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isNullStr = (v: unknown): v is string | null => v === null || isStr(v);
const oneOf = <T extends string>(v: unknown, opts: readonly T[]): v is T => isStr(v) && (opts as readonly string[]).includes(v);

function isPlan(x: unknown): x is Plan {
  if (!x || typeof x !== "object") return false;
  const p = x as Partial<Plan>;
  return isStr(p.id) && isStr(p.name) && isNum(p.price) && Array.isArray(p.perks) && p.perks.every(isStr) && isBool(p.featured);
}

function isBooking(x: unknown): x is Booking {
  if (!x || typeof x !== "object") return false;
  const b = x as Partial<Booking>;
  return (
    isStr(b.id) &&
    isStr(b.serviceId) &&
    isStr(b.trainerId) &&
    isYmd(b.date) &&
    isHm(b.time) &&
    isStr(b.name) &&
    isStr(b.email) &&
    isStr(b.phone) &&
    isStr(b.note) &&
    isNullStr(b.planInterest) &&
    oneOf(b.status, ["confirmed", "cancelled"] as const) &&
    isIso(b.createdAt)
  );
}

function isProduct(x: unknown): x is Product {
  if (!x || typeof x !== "object") return false;
  const p = x as Partial<Product>;
  if (!isStr(p.id) || !isStr(p.name) || !isStr(p.category) || !isNum(p.price) || !isBool(p.visible) || !p.stock || typeof p.stock !== "object") return false;
  return BRANCH_IDS.every((id) => isNum((p.stock as Record<string, unknown>)[id]));
}

function isCartLine(x: unknown): x is CartLine {
  if (!x || typeof x !== "object") return false;
  const c = x as Partial<CartLine>;
  return isStr(c.productId) && isNum(c.qty) && c.qty > 0;
}

function isOrder(x: unknown): x is Order {
  if (!x || typeof x !== "object") return false;
  const o = x as Partial<Order>;
  return (
    isStr(o.id) &&
    oneOf(o.branchId, BRANCH_IDS) &&
    isIso(o.createdAt) &&
    isStr(o.customer) &&
    oneOf(o.fulfilment, ["pickup", "delivery"] as const) &&
    Array.isArray(o.lines) &&
    o.lines.every((l) => l && typeof l === "object" && isStr((l as { name?: unknown }).name) && isNum((l as { qty?: unknown }).qty) && isNum((l as { unit?: unknown }).unit)) &&
    isNum(o.subtotal) &&
    isNum(o.tax) &&
    isNum(o.delivery) &&
    isNum(o.total)
  );
}

function isActivity(x: unknown): x is Activity {
  if (!x || typeof x !== "object") return false;
  const a = x as Partial<Activity>;
  return isStr(a.id) && isIso(a.ts) && oneOf(a.kind, ["booking", "store", "cms", "alert", "system"] as const) && isStr(a.message);
}

function isValid(x: unknown): x is BState {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<BState>;
  return (
    s.version === 1 &&
    !!s.banner &&
    typeof s.banner === "object" &&
    isStr(s.banner.text) &&
    isBool(s.banner.visible) &&
    oneOf(s.branchId, BRANCH_IDS) &&
    Array.isArray(s.plans) &&
    s.plans.every(isPlan) &&
    Array.isArray(s.bookings) &&
    s.bookings.every(isBooking) &&
    Array.isArray(s.products) &&
    s.products.every(isProduct) &&
    Array.isArray(s.cart) &&
    s.cart.every(isCartLine) &&
    Array.isArray(s.orders) &&
    s.orders.every(isOrder) &&
    Array.isArray(s.activity) &&
    s.activity.every(isActivity)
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
    /* corrupt or blocked storage -> seed */
    current = SERVER_SNAPSHOT;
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

export function getSnapshot(): BState {
  load();
  return current;
}
export const getServerSnapshot = (): BState => SERVER_SNAPSHOT;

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
export function update(fn: (s: BState) => BState) {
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
