"use client";

import { useState, useSyncExternalStore } from "react";
import { downloadText } from "@/lib/ops-demo/download";
import {
  BOOKING_DAYS,
  SERVICES,
  SLOTS,
  TRAINERS,
  buildIcs,
  fmtDay,
  fmtInstant,
  isClosed,
  isTaken,
  log,
  nextBookingId,
  reminderPlan,
  rm,
  svcOf,
  trainerOf,
  validateBookingForm,
  type Booking,
  type BookingForm,
} from "@/lib/booking-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/booking-demo/store";
import { Card, btnPrimary, btnSecondary, inputCls } from "@/components/ops-demo/ui";

const BLANK: BookingForm = { name: "", email: "", phone: "", note: "" };
const STEPS = ["Service & trainer", "Date", "Time", "Your details"] as const;

function DayPicker({ value, onPick }: { value: string; onPick: (d: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Choose a date">
      {BOOKING_DAYS.map((d) => {
        const closed = isClosed(d);
        return (
          <button
            key={d}
            type="button"
            disabled={closed}
            aria-pressed={value === d}
            onClick={() => onPick(d)}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-medium transition ${value === d ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
          >
            {fmtDay(d)}
            {closed && <span className="block text-xs font-normal">Closed</span>}
          </button>
        );
      })}
    </div>
  );
}

function SlotGrid({ bookings, trainerId, date, value, onPick, excludeId }: { bookings: Booking[]; trainerId: string; date: string; value: string; onPick: (t: string) => void; excludeId?: string }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6" role="group" aria-label="Choose a time slot (MYT)">
      {SLOTS.map((t) => {
        const taken = isTaken(bookings, trainerId, date, t, excludeId);
        return (
          <button
            key={t}
            type="button"
            disabled={taken}
            aria-pressed={value === t}
            aria-label={taken ? `${t} taken` : t}
            onClick={() => onPick(t)}
            className={`min-h-11 rounded-lg border px-2 py-2 text-sm font-medium tabular-nums transition ${value === t ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"} disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:line-through`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

function ReminderTimeline({ b }: { b: Booking }) {
  const [open, setOpen] = useState<string | null>(null);
  const plan = reminderPlan(b);
  return (
    <div className="min-w-0">
      <h4 className="text-sm font-semibold text-slate-800">Automated reminder timeline <span className="font-normal text-slate-500">(simulated — never sent)</span></h4>
      <ol className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
        {plan.map((r) => (
          <li key={r.key} className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-slate-900">{r.label}</span>
              <span className="text-xs text-slate-600">{fmtInstant(r.at)} MYT</span>
            </div>
            <button type="button" className="mt-1 inline-flex min-h-11 items-center text-xs font-semibold text-emerald-700 hover:underline" aria-expanded={open === r.key} onClick={() => setOpen(open === r.key ? null : r.key)}>
              {open === r.key ? "Hide message" : `Preview ${r.channel} message`}
            </button>
            {open === r.key && <p className="mt-1 break-words rounded-md bg-white p-2 text-sm text-slate-700">{r.message}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function BookingSummary({ b }: { b: Booking }) {
  const svc = svcOf(b.serviceId);
  return (
    <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
      <div><dt className="text-xs text-slate-500">Service</dt><dd className="font-medium text-slate-900">{svc.name} · {svc.minutes} min</dd></div>
      <div><dt className="text-xs text-slate-500">Trainer</dt><dd className="font-medium text-slate-900">{trainerOf(b.trainerId).name}</dd></div>
      <div><dt className="text-xs text-slate-500">When (MYT, UTC+8)</dt><dd className="font-medium text-slate-900">{fmtDay(b.date, true)} · {b.time}</dd></div>
      <div><dt className="text-xs text-slate-500">Price</dt><dd className="font-medium text-slate-900">{svc.price === 0 ? "Free" : rm(svc.price)}{b.planInterest ? ` · interested in ${b.planInterest}` : ""}</dd></div>
    </dl>
  );
}

export default function StudioTab() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [trainerId, setTrainerId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState<BookingForm>(BLANK);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingForm, string>>>({});
  const [plan, setPlan] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [cancelAsk, setCancelAsk] = useState<string | null>(null);
  const [resched, setResched] = useState<{ id: string; date: string; time: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const confirmed = s.bookings.find((b) => b.id === confirmedId) ?? null;
  const canNext = [serviceId && trainerId, date && !isClosed(date), time, true][step];

  function resetWizard() {
    setStep(0);
    setServiceId("");
    setTrainerId("");
    setDate("");
    setTime("");
    setForm(BLANK);
    setErrors({});
    setConfirmedId(null);
  }

  function submit() {
    const e = validateBookingForm(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (isTaken(getSnapshot().bookings, trainerId, date, time)) {
      setNotice("That slot was just taken — please pick another time.");
      setTime("");
      setStep(2);
      return;
    }
    const now = new Date().toISOString();
    const id = nextBookingId(getSnapshot().bookings);
    const b: Booking = { id, serviceId, trainerId, date, time, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), note: form.note.trim(), planInterest: plan, status: "confirmed", createdAt: now };
    update((st) => log({ ...st, bookings: [b, ...st.bookings] }, "booking", `${id} confirmed: ${svcOf(serviceId).name} with ${trainerOf(trainerId).name}, ${fmtDay(date)} ${time}. Reminders scheduled (simulated).`, now));
    setNotice("");
    setConfirmedId(id);
  }

  function cancel(id: string) {
    const now = new Date().toISOString();
    update((st) => log({ ...st, bookings: st.bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)) }, "booking", `${id} cancelled; pending reminders removed (simulated).`, now));
    setCancelAsk(null);
  }

  function confirmResched() {
    if (!resched || !resched.time) return;
    const now = new Date().toISOString();
    const r = resched;
    update((st) => log({ ...st, bookings: st.bookings.map((b) => (b.id === r.id ? { ...b, date: r.date, time: r.time } : b)) }, "booking", `${r.id} rescheduled to ${fmtDay(r.date)} ${r.time}; reminder timeline regenerated (simulated).`, now));
    setResched(null);
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      {/* ---- Landing ---- */}
      <section aria-labelledby="studio-hero" className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {s.banner.visible && s.banner.text.trim() && (
          <div role="note" className="break-words bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white">
            {s.banner.text}
          </div>
        )}
        <div className="bg-gradient-to-br from-[#0f2a4a] to-[#14507a] px-5 py-10 text-white sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">Kuala Lumpur · Interactive POC</p>
          <h2 id="studio-hero" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Lumen Fitness Studio <span className="font-medium text-slate-300">(Demo)</span></h2>
          <p className="mt-3 max-w-2xl text-slate-200">Strength, mobility and small-group training with coaches who plan around you. Book a free intro assessment in under a minute.</p>
          <a href="#studio-book" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-white">Book a session ↓</a>
        </div>
        <div className="p-5 sm:p-8">
          <h3 className="text-lg font-bold text-[#0f2a4a]">Membership plans</h3>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
            {s.plans.map((p) => (
              <article key={p.id} className={`flex min-w-0 flex-col rounded-2xl border p-5 ${p.featured ? "border-emerald-600 shadow-md ring-1 ring-emerald-600" : "border-slate-200"}`}>
                {p.featured && <span className="mb-2 w-fit rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">Most popular</span>}
                <h4 className="break-words text-lg font-bold text-slate-900">{p.name}</h4>
                <p className="mt-1 text-2xl font-extrabold text-[#0f2a4a]">{rm(p.price)}<span className="text-sm font-medium text-slate-500"> / month</span></p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {p.perks.map((k) => <li key={k} className="break-words">{k}</li>)}
                </ul>
                <button type="button" aria-pressed={plan === p.name} onClick={() => { setPlan(plan === p.name ? null : p.name); setNotice(plan === p.name ? "" : `Plan “${p.name}” noted — it will be attached to your booking.`); }} className={`${plan === p.name ? btnPrimary : btnSecondary} mt-auto`}>
                  {plan === p.name ? "✓ Selected" : "Choose plan"}
                </button>
              </article>
            ))}
          </div>
          <div role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-emerald-700">{notice}</div>
        </div>
      </section>

      {/* ---- Booking wizard ---- */}
      <Card title="Book a session" className="scroll-mt-20" right={plan ? <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">Plan: {plan}</span> : undefined}>
        <span id="studio-book" className="sr-only" />
        {confirmed ? (
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-semibold text-emerald-800">✓ Booking confirmed — {confirmed.id}</p>
              <p className="mt-1 text-sm text-slate-700">Thanks, {confirmed.name.split(" ")[0]}! A confirmation and reminders are scheduled <strong>(simulated — nothing is sent)</strong>.</p>
              <div className="mt-3"><BookingSummary b={confirmed} /></div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={btnPrimary} onClick={() => downloadText(`${confirmed.id}.ics`, buildIcs(confirmed), "text/calendar")}>⬇ Add to calendar (.ics)</button>
                <button type="button" className={btnSecondary} onClick={resetWizard}>Book another session</button>
              </div>
            </div>
            <ReminderTimeline b={confirmed} />
          </div>
        ) : (
          <>
            <ol className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Booking steps">
              {STEPS.map((t, i) => (
                <li key={t} aria-current={i === step ? "step" : undefined} className={`rounded-lg px-3 py-2 text-xs font-semibold ${i === step ? "bg-[#0f2a4a] text-white" : i < step ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                  {i < step ? "✓ " : `${i + 1}. `}{t}
                </li>
              ))}
            </ol>

            {step === 0 && (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">What would you like to book?</p>
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
                    {SERVICES.map((v) => (
                      <button key={v.id} type="button" aria-pressed={serviceId === v.id} onClick={() => setServiceId(v.id)} className={`min-h-11 min-w-0 rounded-lg border px-3 py-2 text-left text-sm ${serviceId === v.id ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                        <span className="block font-semibold text-slate-900">{v.name}</span>
                        <span className="block text-xs text-slate-600">{v.minutes} min · {v.price === 0 ? "Free" : rm(v.price)}</span>
                        <span className="block text-xs text-slate-500">{v.blurb}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">Choose a trainer</p>
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-3">
                    {TRAINERS.map((t) => (
                      <button key={t.id} type="button" aria-pressed={trainerId === t.id} onClick={() => setTrainerId(t.id)} className={`min-h-11 min-w-0 rounded-lg border px-3 py-2 text-left text-sm ${trainerId === t.id ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                        <span className="block font-semibold text-slate-900">{t.name}</span>
                        <span className="block text-xs text-slate-600">{t.focus}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {step === 1 && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Pick a date <span className="font-normal text-slate-500">(studio closed Sundays)</span></p>
                <DayPicker value={date} onPick={(d) => { setDate(d); setTime(""); }} />
              </div>
            )}
            {step === 2 && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Pick a time on {fmtDay(date, true)} with {trainerOf(trainerId).name} <span className="font-normal text-slate-500">(taken slots are disabled)</span></p>
                <SlotGrid bookings={s.bookings} trainerId={trainerId} date={date} value={time} onPick={setTime} />
              </div>
            )}
            {step === 3 && (
              <form noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }} className="grid min-w-0 gap-3 sm:grid-cols-2">
                <p className="text-sm text-slate-700 sm:col-span-2"><strong>{svcOf(serviceId).name}</strong> · {trainerOf(trainerId).name} · {fmtDay(date, true)} at {time} (MYT)</p>
                <div className="min-w-0">
                  <label htmlFor="bk-name" className="mb-1 block text-sm font-medium text-slate-700">Name (fake)</label>
                  <input id="bk-name" className={inputCls} value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aiman Demo" />
                  {errors.name && <p className="mt-1 text-xs font-medium text-rose-700">{errors.name}</p>}
                </div>
                <div className="min-w-0">
                  <label htmlFor="bk-email" className="mb-1 block text-sm font-medium text-slate-700">Email (use example.com)</label>
                  <input id="bk-email" type="email" className={inputCls} value={form.email} maxLength={80} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="demo.member@example.com" />
                  {errors.email && <p className="mt-1 text-xs font-medium text-rose-700">{errors.email}</p>}
                </div>
                <div className="min-w-0">
                  <label htmlFor="bk-phone" className="mb-1 block text-sm font-medium text-slate-700">Mobile (fake)</label>
                  <input id="bk-phone" type="tel" className={inputCls} value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+60 12 000 0000" />
                  {errors.phone && <p className="mt-1 text-xs font-medium text-rose-700">{errors.phone}</p>}
                </div>
                <div className="min-w-0">
                  <label htmlFor="bk-note" className="mb-1 block text-sm font-medium text-slate-700">Notes (optional)</label>
                  <input id="bk-note" className={inputCls} value={form.note} maxLength={200} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Goals, injuries…" />
                  {errors.note && <p className="mt-1 text-xs font-medium text-rose-700">{errors.note}</p>}
                </div>
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <button type="submit" className={btnPrimary}>Confirm booking</button>
                  <button type="button" className={btnSecondary} onClick={() => { setForm({ name: "Aiman Demo", email: "demo.member@example.com", phone: "+60 12 000 0000", note: "First time training — keen to start." }); setErrors({}); }}>Fill demo details</button>
                </div>
                {Object.keys(errors).length > 0 && <p role="alert" className="text-sm font-medium text-rose-700 sm:col-span-2">Please fix the highlighted fields.</p>}
                <p className="text-xs text-slate-500 sm:col-span-2">Demo only: details stay in this browser and are never sent anywhere.</p>
              </form>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {step > 0 && <button type="button" className={btnSecondary} onClick={() => setStep(step - 1)}>← Back</button>}
              {step < 3 && <button type="button" className={btnPrimary} disabled={!canNext} onClick={() => setStep(step + 1)}>{["Next: pick a date", "Next: pick a time", "Next: your details"][step]} →</button>}
              {(step > 0 || serviceId || trainerId) && <button type="button" className={btnSecondary} onClick={resetWizard}>Start over</button>}
            </div>
          </>
        )}
      </Card>

      {/* ---- Bookings list ---- */}
      <Card title={`Bookings (${s.bookings.length})`} right={<span className="text-xs text-slate-500">Cancel or reschedule any confirmed booking</span>}>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {s.bookings.map((b) => (
            <li key={b.id} className="min-w-0 rounded-xl border border-slate-200 p-3 sm:p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="break-words font-semibold text-slate-900">{b.name} <span className="font-mono text-xs font-normal text-slate-500">#{b.id}</span></div>
                  <div className="text-sm text-slate-600">{svcOf(b.serviceId).name} · {trainerOf(b.trainerId).name} · {fmtDay(b.date)} {b.time}</div>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${b.status === "confirmed" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-slate-100 text-slate-600"}`}>{b.status === "confirmed" ? "Confirmed" : "Cancelled"}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {b.status === "confirmed" && (
                  <>
                    <button type="button" className={btnSecondary} onClick={() => setExpanded(expanded === b.id ? null : b.id)} aria-expanded={expanded === b.id}>{expanded === b.id ? "Hide reminders" : "Reminders & .ics"}</button>
                    <button type="button" className={btnSecondary} onClick={() => { setResched(resched?.id === b.id ? null : { id: b.id, date: b.date, time: "" }); setCancelAsk(null); }}>Reschedule</button>
                    {cancelAsk === b.id ? (
                      <>
                        <button type="button" className="inline-flex min-h-11 items-center rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700" onClick={() => cancel(b.id)}>Yes, cancel booking</button>
                        <button type="button" className={btnSecondary} onClick={() => setCancelAsk(null)}>Keep it</button>
                      </>
                    ) : (
                      <button type="button" className={btnSecondary} onClick={() => { setCancelAsk(b.id); setResched(null); }}>Cancel</button>
                    )}
                  </>
                )}
              </div>
              {resched?.id === b.id && b.status === "confirmed" && (
                <div className="mt-3 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-lg bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-700">Choose a new date and time with {trainerOf(b.trainerId).name}</p>
                  <DayPicker value={resched.date} onPick={(d) => setResched({ id: b.id, date: d, time: "" })} />
                  {!isClosed(resched.date) && <SlotGrid bookings={s.bookings} trainerId={b.trainerId} date={resched.date} value={resched.time} onPick={(t) => setResched({ ...resched, time: t })} excludeId={b.id} />}
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btnPrimary} disabled={!resched.time} onClick={confirmResched}>Confirm new time</button>
                    <button type="button" className={btnSecondary} onClick={() => setResched(null)}>Close</button>
                  </div>
                </div>
              )}
              {expanded === b.id && b.status === "confirmed" && (
                <div className="mt-3 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
                  <ReminderTimeline b={b} />
                  <div><button type="button" className={btnSecondary} onClick={() => downloadText(`${b.id}.ics`, buildIcs(b), "text/calendar")}>⬇ Download .ics</button></div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
