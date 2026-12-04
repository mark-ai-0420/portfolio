"use client";

import { useState, useSyncExternalStore } from "react";
import { BRANCHES, BRANCH_IDS, CATEGORIES_SEED, LOW_STOCK, fmtTs, log, nextProductId, rm, type BranchId, type Product } from "@/lib/booking-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/booking-demo/store";
import { Card, btnPrimary, btnSecondary, inputCls } from "@/components/ops-demo/ui";
import { DraftField, Switch, parseMoney, parseStock } from "./fields";

const kindColor = { booking: "text-sky-300", store: "text-emerald-300", cms: "text-violet-300", alert: "text-amber-300", system: "text-slate-300" } as const;

export default function CmsTab() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [np, setNp] = useState({ name: "", category: CATEGORIES_SEED[0], price: "", stock: "20", visible: true });
  const [npErr, setNpErr] = useState<Record<string, string>>({});
  const [added, setAdded] = useState("");

  const now = () => new Date().toISOString();
  const patchProduct = (id: string, fn: (p: Product) => Product, msg: string) => update((st) => log({ ...st, products: st.products.map((p) => (p.id === id ? fn(p) : p)) }, "cms", msg, now()));

  function addProduct() {
    const e: Record<string, string> = {};
    if (np.name.trim().length < 2) e.name = "Enter a product name (min 2 characters).";
    if (s.products.some((p) => p.name.toLowerCase() === np.name.trim().toLowerCase())) e.name = "A product with this name already exists.";
    const price = parseMoney(np.price);
    if (price === null) e.price = "Price like 4.50 (0–9999.99).";
    const stock = parseStock(np.stock);
    if (stock === null) e.stock = "Whole number 0–9999.";
    setNpErr(e);
    if (Object.keys(e).length || price === null || stock === null) return;
    const t = now();
    update((st) => {
      const id = nextProductId(st.products);
      const p: Product = { id, name: np.name.trim(), category: np.category, price, visible: np.visible, stock: { b1: stock, b2: stock, b3: stock } };
      return log({ ...st, products: [p, ...st.products] }, "cms", `Added product “${p.name}” (${rm(price)}, ${stock} per branch, ${np.visible ? "visible" : "hidden"}).`, t);
    });
    setAdded(`Added “${np.name.trim()}”. Open the Storefront tab to see it.`);
    setNp({ ...np, name: "", price: "" });
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <p className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900">
        Mock CMS: edits apply instantly to the Studio and Storefront tabs (type a value, then press <kbd className="rounded border bg-white px-1">Enter</kbd> or leave the field). Everything is stored only in this browser.
      </p>

      <Card title="Studio content" right={<span className="text-xs text-slate-500">Updates the Studio Booking landing</span>}>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <div className="min-w-0 rounded-xl border border-slate-200 p-3">
            <h4 className="text-sm font-semibold text-slate-800">Announcement banner</h4>
            <div className="mt-2 flex flex-wrap items-end gap-3">
              <DraftField id="banner-text" label="Banner text (max 140)" className="min-w-0 flex-1 basis-64" maxLength={140} value={s.banner.text} onCommit={(v) => { update((st) => log({ ...st, banner: { ...st.banner, text: v.trim() } }, "cms", `Banner text updated: “${v.trim().slice(0, 60)}”.`, now())); return null; }} />
              <div className="shrink-0"><span className="mb-1 block text-xs font-medium text-slate-600">Show banner</span><Switch label="Show announcement banner" checked={s.banner.visible} onChange={(v) => update((st) => log({ ...st, banner: { ...st.banner, visible: v } }, "cms", `Banner ${v ? "shown" : "hidden"}.`, now()))} /></div>
            </div>
            {s.banner.visible && s.banner.text.trim() && <p className="mt-3 break-words rounded-lg bg-emerald-600 px-3 py-2 text-center text-sm font-semibold text-white">{s.banner.text}</p>}
          </div>

          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-3">
            {s.plans.map((p) => (
              <div key={p.id} className="min-w-0 rounded-xl border border-slate-200 p-3">
                <h4 className="text-sm font-semibold text-slate-800">Plan: {p.name}</h4>
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
                  <DraftField id={`plan-name-${p.id}`} label="Name" maxLength={30} value={p.name} onCommit={(v) => { const t = v.trim(); if (t.length < 2) return "Name needs 2+ characters."; update((st) => log({ ...st, plans: st.plans.map((x) => (x.id === p.id ? { ...x, name: t } : x)) }, "cms", `Plan renamed to “${t}”.`, now())); return null; }} />
                  <DraftField id={`plan-price-${p.id}`} label="Price (RM / month)" inputMode="decimal" value={String(p.price)} onCommit={(v) => { const n = parseMoney(v); if (n === null) return "Enter a price like 189 or 189.50."; update((st) => log({ ...st, plans: st.plans.map((x) => (x.id === p.id ? { ...x, price: n } : x)) }, "cms", `Plan “${p.name}” price set to ${rm(n)}.`, now())); return null; }} />
                  <DraftField id={`plan-perks-${p.id}`} label="Perks (one per line, max 6)" multiline value={p.perks.join("\n")} onCommit={(v) => { const perks = v.split("\n").map((x) => x.trim()).filter(Boolean); if (perks.length === 0) return "Add at least one perk."; if (perks.length > 6) return "Max 6 perks."; if (perks.some((x) => x.length > 60)) return "Keep each perk under 60 characters."; update((st) => log({ ...st, plans: st.plans.map((x) => (x.id === p.id ? { ...x, perks } : x)) }, "cms", `Plan “${p.name}” perks updated (${perks.length}).`, now())); return null; }} />
                  <div className="flex items-center justify-between gap-2"><span className="text-sm text-slate-700">Featured</span><Switch label={`Feature plan ${p.name}`} checked={p.featured} onChange={(v) => update((st) => log({ ...st, plans: st.plans.map((x) => (x.id === p.id ? { ...x, featured: v } : x)) }, "cms", `Plan “${p.name}” ${v ? "marked" : "unmarked"} as most popular.`, now()))} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card title={`Products (${s.products.length})`} right={<span className="text-xs text-slate-500">Price · stock per branch · visibility</span>}>
        <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          {s.products.map((p) => (
            <li key={p.id} className={`min-w-0 rounded-xl border p-3 ${p.visible ? "border-slate-200" : "border-dashed border-slate-300 bg-slate-50"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><div className="break-words font-semibold text-slate-900">{p.name}</div><div className="text-xs text-slate-500">{p.category} · {p.visible ? "Visible in storefront" : "Hidden from storefront"}</div></div>
                <Switch label={`Visibility of ${p.name}`} checked={p.visible} onChange={(v) => patchProduct(p.id, (x) => ({ ...x, visible: v }), `“${p.name}” ${v ? "published to" : "hidden from"} storefront.`)} />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <DraftField id={`price-${p.id}`} label="Price (RM)" inputMode="decimal" value={p.price.toFixed(2)} onCommit={(v) => { const n = parseMoney(v); if (n === null) return "Use 0–9999.99"; if (n !== p.price) patchProduct(p.id, (x) => ({ ...x, price: n }), `“${p.name}” price ${rm(p.price)} → ${rm(n)}.`); return null; }} />
                {BRANCH_IDS.map((b: BranchId) => (
                  <DraftField key={b} id={`stock-${p.id}-${b}`} label={`Stock · ${BRANCHES.find((x) => x.id === b)?.name.replace(" Branch", "")}`} inputMode="numeric" value={String(p.stock[b])} onCommit={(v) => {
                    const n = parseStock(v);
                    if (n === null) return "Whole number 0–9999";
                    if (n !== p.stock[b]) {
                      const t = now();
                      const bn = BRANCHES.find((x) => x.id === b)?.name;
                      update((st) => {
                        let next = log({ ...st, products: st.products.map((x) => (x.id === p.id ? { ...x, stock: { ...x.stock, [b]: n } } : x)) }, "cms", `“${p.name}” stock at ${bn}: ${p.stock[b]} → ${n}.`, t);
                        if (n <= LOW_STOCK) next = log(next, "alert", `Low-stock alert (simulated): ${p.name} at ${bn} has ${n} left.`, t);
                        return next;
                      });
                    }
                    return null;
                  }} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Add a product">
        <form noValidate onSubmit={(e) => { e.preventDefault(); addProduct(); }} className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <label htmlFor="np-name" className="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input id="np-name" className={inputCls} maxLength={60} value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} placeholder="e.g. Coconut water 1 L" />
            {npErr.name && <p className="mt-1 text-xs font-medium text-rose-700">{npErr.name}</p>}
          </div>
          <div className="min-w-0">
            <label htmlFor="np-cat" className="mb-1 block text-sm font-medium text-slate-700">Category</label>
            <select id="np-cat" className={inputCls} value={np.category} onChange={(e) => setNp({ ...np, category: e.target.value })}>{CATEGORIES_SEED.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="min-w-0">
            <label htmlFor="np-price" className="mb-1 block text-sm font-medium text-slate-700">Price (RM)</label>
            <input id="np-price" inputMode="decimal" className={inputCls} value={np.price} onChange={(e) => setNp({ ...np, price: e.target.value })} placeholder="5.50" />
            {npErr.price && <p className="mt-1 text-xs font-medium text-rose-700">{npErr.price}</p>}
          </div>
          <div className="min-w-0">
            <label htmlFor="np-stock" className="mb-1 block text-sm font-medium text-slate-700">Stock per branch</label>
            <input id="np-stock" inputMode="numeric" className={inputCls} value={np.stock} onChange={(e) => setNp({ ...np, stock: e.target.value })} />
            {npErr.stock && <p className="mt-1 text-xs font-medium text-rose-700">{npErr.stock}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
            <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={np.visible} onChange={(e) => setNp({ ...np, visible: e.target.checked })} /> Visible in storefront</label>
            <button type="submit" className={btnPrimary}>Add product</button>
            <button type="button" className={btnSecondary} onClick={() => { setNp({ name: "Coconut water 1 L", category: "Beverages", price: "7.50", stock: "24", visible: true }); setNpErr({}); }}>Fill example</button>
          </div>
          <div role="status" aria-live="polite" className="min-h-5 text-sm font-medium text-emerald-700 sm:col-span-2 lg:col-span-4">{added}</div>
        </form>
      </Card>

      <Card title="Activity log" right={<span className="text-xs text-slate-500">{s.activity.length} events · PHT (UTC+8)</span>}>
        <div role="log" aria-live="polite" className="max-h-72 overflow-y-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed">
          {s.activity.map((a) => (
            <div key={a.id} className={`break-words ${kindColor[a.kind]}`}><span className="text-slate-500">{fmtTs(a.ts)}</span> <span className="uppercase text-slate-400">[{a.kind}]</span> {a.message}</div>
          ))}
        </div>
      </Card>
    </div>
  );
}
