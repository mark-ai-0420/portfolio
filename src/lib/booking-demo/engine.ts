/* Pure logic + seed data for POC #2 (Booking & Multi-Branch Storefront). 100% synthetic. */

export const DEMO_TODAY = "2026-12-04"; // fixed so server HTML and client render identically
export const MYT = "Asia/Kuala_Lumpur";
export const LOW_STOCK = 5;
export const TAX_RATE = 0.06;
export const DELIVERY_FEE = 6;
export const FREE_DELIVERY_OVER = 100;

export type BranchId = "b1" | "b2" | "b3";
export const BRANCH_IDS: BranchId[] = ["b1", "b2", "b3"];

export interface Service {
  id: string;
  name: string;
  minutes: number;
  price: number;
  blurb: string;
}
export interface Trainer {
  id: string;
  name: string;
  focus: string;
}
export interface Plan {
  id: string;
  name: string;
  price: number;
  perks: string[];
  featured: boolean;
}
export interface Booking {
  id: string;
  serviceId: string;
  trainerId: string;
  date: string; // YYYY-MM-DD (studio local, UTC+8)
  time: string; // HH:MM
  name: string;
  email: string;
  phone: string;
  note: string;
  planInterest: string | null;
  status: "confirmed" | "cancelled";
  createdAt: string;
}
export interface Branch {
  id: BranchId;
  name: string;
  address: string;
  hours: string;
  pin: { x: number; y: number };
}
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  visible: boolean;
  stock: Record<BranchId, number>;
}
export interface CartLine {
  productId: string;
  qty: number;
}
export interface Order {
  id: string;
  branchId: BranchId;
  createdAt: string;
  customer: string;
  fulfilment: "pickup" | "delivery";
  lines: { name: string; qty: number; unit: number }[];
  subtotal: number;
  tax: number;
  delivery: number;
  total: number;
}
export interface Activity {
  id: string;
  ts: string;
  kind: "booking" | "store" | "cms" | "alert" | "system";
  message: string;
}
export interface BState {
  version: 1;
  banner: { text: string; visible: boolean };
  plans: Plan[];
  bookings: Booking[];
  products: Product[];
  branchId: BranchId;
  cart: CartLine[];
  orders: Order[];
  activity: Activity[];
}

export const SERVICES: Service[] = [
  { id: "intro", name: "Intro PT assessment", minutes: 45, price: 0, blurb: "Goals, movement screen and a starter plan — free for new members." },
  { id: "pt", name: "1-on-1 PT session", minutes: 60, price: 120, blurb: "Personal training tailored to your plan." },
  { id: "group", name: "Small-group strength (max 6)", minutes: 50, price: 45, blurb: "Coached group session, all levels." },
  { id: "recovery", name: "Mobility & recovery", minutes: 45, price: 80, blurb: "Guided stretching, foam-rolling and breath work." },
];
export const TRAINERS: Trainer[] = [
  { id: "t1", name: "Aiman R.", focus: "Strength & fat loss" },
  { id: "t2", name: "Mei Ling T.", focus: "Mobility & rehab" },
  { id: "t3", name: "Daniel K.", focus: "Group & conditioning" },
];
export const SLOTS = ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
export const BRANCHES: Branch[] = [
  { id: "b1", name: "Riverside Branch", address: "Lot 12, Jalan Contoh 1, Riverside (demo address)", hours: "Mon–Sun · 8:00–22:00", pin: { x: 28, y: 36 } },
  { id: "b2", name: "Harbour Branch", address: "No. 8, Jalan Contoh 4, Harbour Town (demo address)", hours: "Mon–Sat · 8:00–21:00 · Sun 9:00–18:00", pin: { x: 62, y: 62 } },
  { id: "b3", name: "Hillcrest Branch", address: "Block C-3, Jalan Contoh 9, Hillcrest (demo address)", hours: "Open daily · 24 hours", pin: { x: 78, y: 26 } },
];
export const CATEGORIES_SEED = ["Fresh", "Dairy & Eggs", "Pantry", "Beverages", "Household"];

/* ---------- formatting ---------- */
export const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const rm = usd;

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const dayOfWeek = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export function fmtDay(iso: string, long = false): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: long ? "long" : "short", day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00Z`));
}
export function fmtInstant(d: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: MYT, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
}
export function fmtTs(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date(iso));
}
export const startOf = (b: Pick<Booking, "date" | "time">) => new Date(`${b.date}T${b.time}:00+08:00`);

export const BOOKING_DAYS: string[] = Array.from({ length: 7 }, (_, i) => addDays(DEMO_TODAY, i + 1));
export const isClosed = (iso: string) => dayOfWeek(iso) === 0; // studio closed Sundays

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
/** Deterministic "already booked by other members" slots + real demo bookings. */
export function isTaken(bookings: Booking[], trainerId: string, date: string, time: string, excludeId?: string): boolean {
  if (hash(`${trainerId}|${date}|${time}`) % 100 < 28) return true;
  return bookings.some((b) => b.status === "confirmed" && b.id !== excludeId && b.trainerId === trainerId && b.date === date && b.time === time);
}

/* ---------- validation ---------- */
export interface BookingForm {
  name: string;
  email: string;
  phone: string;
  note: string;
}
export function validateBookingForm(f: BookingForm): Partial<Record<keyof BookingForm, string>> {
  const e: Partial<Record<keyof BookingForm, string>> = {};
  if (f.name.trim().length < 2) e.name = "Enter a name (use a fake demo name).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email, e.g. demo.member@example.com.";
  if (!/^\+?[0-9][0-9\s-]{7,15}$/.test(f.phone.trim())) e.phone = "Enter a phone number (8–16 digits), e.g. +60 12 000 0000.";
  if (f.note.length > 200) e.note = "Keep notes under 200 characters.";
  return e;
}

/* ---------- reminders & calendar ---------- */
export interface Reminder {
  key: "email24" | "sms2" | "followup";
  label: string;
  channel: "Email" | "SMS";
  at: Date;
  message: string;
}
export const svcOf = (id: string) => SERVICES.find((s) => s.id === id) ?? SERVICES[0];
export const trainerOf = (id: string) => TRAINERS.find((t) => t.id === id) ?? TRAINERS[0];

export function reminderPlan(b: Booking): Reminder[] {
  const start = startOf(b);
  const svc = svcOf(b.serviceId);
  const end = new Date(start.getTime() + svc.minutes * 60000);
  const first = b.name.trim().split(" ")[0];
  const tr = trainerOf(b.trainerId).name;
  const when = `${fmtDay(b.date, true)} at ${b.time}`;
  return [
    { key: "email24", label: "Email · 24 h before", channel: "Email", at: new Date(start.getTime() - 24 * 3600000), message: `Hi ${first}, a reminder that your ${svc.name} with ${tr} is tomorrow, ${when} (MYT). Need to change it? Reschedule from your booking page (demo link).` },
    { key: "sms2", label: "SMS · 2 h before", channel: "SMS", at: new Date(start.getTime() - 2 * 3600000), message: `Lumen Studio (Demo): ${first}, see you at ${b.time} today for ${svc.name}. Bring water + a towel!` },
    { key: "followup", label: "Follow-up · 2 h after session", channel: "Email", at: new Date(end.getTime() + 2 * 3600000), message: `Hi ${first}, thanks for training with ${tr}! How did it go? Reply with feedback or book your next session (demo link).` },
  ];
}

const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
export function buildIcs(b: Booking): string {
  const start = startOf(b);
  const svc = svcOf(b.serviceId);
  const end = new Date(start.getTime() + svc.minutes * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Portfolio Demo//Booking POC//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@demo.invalid`,
    `DTSTAMP:${icsStamp(new Date(b.createdAt))}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${svc.name} with ${trainerOf(b.trainerId).name} (DEMO)`,
    "LOCATION:Lumen Fitness Studio (Demo)\\, Kuala Lumpur",
    `DESCRIPTION:Synthetic demo booking ${b.id}. Not a real appointment.`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Session in 2 hours",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function nextBookingId(bs: Booking[]): string {
  return `BK-${bs.reduce((m, b) => Math.max(m, Number(b.id.slice(3)) || 0), 1000) + 1}`;
}
export function nextOrderId(os: Order[]): string {
  return `ORD-${os.reduce((m, o) => Math.max(m, Number(o.id.slice(4)) || 0), 2000) + 1}`;
}
export function nextProductId(ps: Product[]): string {
  return `p-${ps.reduce((m, p) => Math.max(m, Number(p.id.slice(2)) || 0), 0) + 1}`;
}

/* ---------- cart maths ---------- */
export interface CartView {
  lines: { product: Product; qty: number; line: number }[];
  subtotal: number;
}
export function cartView(s: BState, branchId: BranchId): CartView {
  const lines = s.cart
    .map((c) => {
      const product = s.products.find((p) => p.id === c.productId);
      if (!product || !product.visible) return null;
      const qty = Math.min(c.qty, product.stock[branchId]);
      return qty > 0 ? { product, qty, line: Math.round(product.price * qty * 100) / 100 } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return { lines, subtotal: Math.round(lines.reduce((a, l) => a + l.line, 0) * 100) / 100 };
}
export function totals(subtotal: number, fulfilment: "pickup" | "delivery") {
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const delivery = fulfilment === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_OVER ? DELIVERY_FEE : 0;
  return { tax, delivery, total: Math.round((subtotal + tax + delivery) * 100) / 100 };
}

/* ---------- seed ---------- */
const P = (id: number, name: string, category: string, price: number, s: [number, number, number], visible = true): Product => ({
  id: `p-${id}`,
  name,
  category,
  price,
  visible,
  stock: { b1: s[0], b2: s[1], b3: s[2] },
});

export const SEED_TS = "2026-12-04T02:00:00.000Z";

export function seedState(): BState {
  return {
    version: 1,
    banner: { text: "Launch offer: free intro assessment for every new member this month (demo).", visible: true },
    plans: [
      { id: "starter", name: "Starter", price: 189, featured: false, perks: ["8 group classes / month", "App booking & reminders", "Free intro assessment"] },
      { id: "pro", name: "Pro", price: 329, featured: true, perks: ["Unlimited group classes", "4 PT sessions / month", "Monthly body-composition check"] },
      { id: "elite", name: "Elite", price: 549, featured: false, perks: ["Unlimited classes", "8 PT sessions / month", "Personalised nutrition plan", "Priority booking"] },
    ],
    bookings: [
      { id: "BK-1002", serviceId: "recovery", trainerId: "t2", date: addDays(DEMO_TODAY, 4), time: "18:00", name: "Farah (Demo)", email: "farah.demo@example.com", phone: "+60 12 000 0002", note: "", planInterest: "Pro", status: "confirmed", createdAt: SEED_TS },
      { id: "BK-1001", serviceId: "pt", trainerId: "t1", date: addDays(DEMO_TODAY, 3), time: "10:00", name: "Hafiz (Demo)", email: "hafiz.demo@example.com", phone: "+60 12 000 0001", note: "Focus on squat form.", planInterest: null, status: "confirmed", createdAt: SEED_TS },
    ],
    products: [
      P(1, "Bananas 1 kg", "Fresh", 4.5, [40, 25, 3]),
      P(2, "Tomatoes 500 g", "Fresh", 5.2, [30, 0, 18]),
      P(3, "Baby spinach 200 g", "Fresh", 6.9, [12, 9, 15]),
      P(4, "Seasonal papayas 1 kg", "Fresh", 9.9, [10, 10, 10], false),
      P(5, "Fresh milk 1 L", "Dairy & Eggs", 7.8, [50, 40, 6]),
      P(6, "Eggs tray of 10", "Dairy & Eggs", 5.9, [60, 35, 28]),
      P(7, "Cheddar block 250 g", "Dairy & Eggs", 11.9, [14, 0, 9]),
      P(8, "Jasmine rice 5 kg", "Pantry", 24.9, [22, 18, 30]),
      P(9, "Cooking oil 1 kg", "Pantry", 8.5, [35, 27, 4]),
      P(10, "Instant noodles 5-pack", "Pantry", 6.2, [80, 64, 52]),
      P(11, "Canned tuna 185 g", "Pantry", 4.2, [44, 31, 20]),
      P(12, "Mineral water 1.5 L", "Beverages", 1.9, [120, 90, 75]),
      P(13, "Iced coffee 240 ml", "Beverages", 4.5, [28, 10, 35]),
      P(14, "Green tea 500 ml", "Beverages", 2.8, [50, 0, 40]),
      P(15, "Dish soap 750 ml", "Household", 6.5, [26, 19, 11]),
      P(16, "Tissue 4-roll", "Household", 5.5, [40, 33, 25]),
      P(17, "Laundry liquid 1.5 L", "Household", 17.9, [15, 8, 0]),
    ],
    branchId: "b1",
    cart: [],
    orders: [],
    activity: [
      { id: "seed-2", ts: SEED_TS, kind: "alert", message: "Low-stock alert (simulated): Bananas 1 kg at Hillcrest Branch has 3 left." },
      { id: "seed-1", ts: SEED_TS, kind: "system", message: "Demo dataset loaded (synthetic, stored only in this browser)." },
    ],
  };
}

export function log(s: BState, kind: Activity["kind"], message: string, nowIso: string): BState {
  return { ...s, activity: [{ id: `${nowIso}-${s.activity.length}`, ts: nowIso, kind, message }, ...s.activity].slice(0, 150) };
}
