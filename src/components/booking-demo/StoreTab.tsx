"use client";

import { useState, useSyncExternalStore } from "react";
import {
  BRANCHES,
  LOW_STOCK,
  FREE_DELIVERY_OVER,
  DELIVERY_FEE,
  TAX_RATE,
  cartView,
  log,
  nextOrderId,
  rm,
  totals,
  fmtTs,
  type BState,
  type BranchId,
  type Order,
} from "@/lib/booking-demo/engine";
import { getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/booking-demo/store";
import { Card, btnPrimary, btnSecondary, inputCls } from "@/components/ops-demo/ui";

type Stage = "shop" | "checkout" | "done";

function MapPlaceholder({ branchId }: { branchId: BranchId }) {
  return (
    <div
      role="img"
      aria-label="Static map placeholder showing branch locations (no external map service)"
      className="relative h-44 w-full overflow-hidden rounded-xl border border-slate-200 bg-emerald-50"
      style={{ backgroundImage: "linear-gradient(#d1fae5 1px, transparent 1px), linear-gradient(90deg, #d1fae5 1px, transparent 1px)", backgroundSize: "28px 28px" }}
    >
      <div className="absolute left-[8%] top-[48%] h-2 w-[84%] -rotate-6 rounded bg-white/90" />
      <div className="absolute left-[44%] top-[6%] h-[88%] w-2 rotate-12 rounded bg-white/90" />
      {BRANCHES.map((b) => (
        <span
          key={b.id}
          className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[10px] font-bold text-white shadow ${b.id === branchId ? "h-8 w-8 bg-emerald-600 ring-4 ring-emerald-300" : "h-6 w-6 bg-slate-500"}`}
          style={{ left: `${b.pin.x}%`, top: `${b.pin.y}%` }}
        >
          {b.id.slice(1)}
        </span>
      ))}
      <span className="absolute bottom-1.5 right-2 rounded bg-white/80 px-1.5 py-0.5 text-[10px] text-slate-500">Map placeholder · no external API</span>
    </div>
  );
}

function stockBadge(n: number) {
  if (n <= 0) return <span className="rounded-full border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Out of stock</span>;
  if (n <= LOW_STOCK) return <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">Low · {n} left</span>;
  return <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">{n} in stock</span>;
}

export default function StoreTab() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [stage, setStage] = useState<Stage>("shop");
  const [fulfilment, setFulfilment] = useState<"pickup" | "delivery">("pickup");
  const [cust, setCust] = useState({ name: "", address: "" });
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});
  const [notice, setNotice] = useState("");
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  const branch = BRANCHES.find((b) => b.id === s.branchId) ?? BRANCHES[0];
  const categories = ["All", ...Array.from(new Set(s.products.filter((p) => p.visible).map((p) => p.category)))];
  const activeCategory = categories.includes(category) ? category : "All";
  const q = query.trim().toLowerCase();
  const shown = s.products.filter((p) => p.visible && (activeCategory === "All" || p.category === activeCategory) && (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) && (!inStockOnly || p.stock[branch.id] > 0));
  const cv = cartView(s, branch.id);
  const t = totals(cv.subtotal, fulfilment);
  const qtyOf = (id: string) => s.cart.find((c) => c.productId === id)?.qty ?? 0;
  const order: Order | null = s.orders.find((o) => o.id === lastOrderId) ?? null;

  function chooseBranch(id: BranchId) {
    if (id === s.branchId) return;
    const name = BRANCHES.find((b) => b.id === id)?.name ?? id;
    const removed: string[] = [];
    update((st) => {
      const cart = st.cart
        .map((c) => {
          const p = st.products.find((x) => x.id === c.productId);
          const max = p ? p.stock[id] : 0;
          if (!p || max <= 0) {
            if (p) removed.push(p.name);
            return null;
          }
          if (c.qty > max) removed.push(`${p.name} (reduced to ${max})`);
          return { ...c, qty: Math.min(c.qty, max) };
        })
        .filter((c): c is NonNullable<typeof c> => c !== null);
      return { ...st, branchId: id, cart };
    });
    setNotice(removed.length ? `Switched to ${name}. Cart adjusted to local stock: ${removed.join(", ")}.` : `Switched to ${name}.`);
    setStage("shop");
  }

  function setQty(productId: string, qty: number) {
    update((st) => {
      const p = st.products.find((x) => x.id === productId);
      if (!p) return st;
      const next = Math.max(0, Math.min(qty, p.stock[st.branchId]));
      const others = st.cart.filter((c) => c.productId !== productId);
      return { ...st, cart: next > 0 ? [...others, { productId, qty: next }].sort((a, b) => a.productId.localeCompare(b.productId, undefined, { numeric: true })) : others };
    });
  }

  function placeOrder() {
    const e: { name?: string; address?: string } = {};
    if (cust.name.trim().length < 2) e.name = "Enter a name (use a fake demo name).";
    if (fulfilment === "delivery" && cust.address.trim().length < 5) e.address = "Enter a delivery address (fake is fine).";
    setErrors(e);
    if (Object.keys(e).length) return;
    const st0 = getSnapshot();
    const view = cartView(st0, st0.branchId);
    if (!view.lines.length) {
      setNotice("Your cart is empty or items are no longer available.");
      setStage("shop");
      return;
    }
    const tt = totals(view.subtotal, fulfilment);
    const now = new Date().toISOString();
    const id = nextOrderId(st0.orders);
    const o: Order = {
      id,
      branchId: st0.branchId,
      createdAt: now,
      customer: cust.name.trim(),
      fulfilment,
      lines: view.lines.map((l) => ({ name: l.product.name, qty: l.qty, unit: l.product.price })),
      subtotal: view.subtotal,
      tax: tt.tax,
      delivery: tt.delivery,
      total: tt.total,
    };
    update((st) => {
      const bid = st.branchId;
      const products = st.products.map((p) => {
        const l = view.lines.find((x) => x.product.id === p.id);
        return l ? { ...p, stock: { ...p.stock, [bid]: Math.max(0, p.stock[bid] - l.qty) } } : p;
      });
      let next: BState = log({ ...st, products, cart: [], orders: [o, ...st.orders] }, "store", `${id} placed at ${BRANCHES.find((b) => b.id === bid)?.name}: ${view.lines.length} line(s), ${rm(tt.total)} — mock order, no payment processed.`, now);
      for (const l of view.lines) {
        const left = Math.max(0, l.product.stock[bid] - l.qty);
        if (left <= LOW_STOCK) next = log(next, "alert", `Low-stock alert (simulated): ${l.product.name} at ${BRANCHES.find((b) => b.id === bid)?.name} has ${left} left.`, now);
      }
      return next;
    });
    setLastOrderId(id);
    setStage("done");
    setNotice("");
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <Card title="1 · Choose a branch" right={<span className="text-xs text-slate-500">Stock and prices are per branch</span>}>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Branch">
            {BRANCHES.map((b) => (
              <button key={b.id} type="button" role="radio" aria-checked={b.id === branch.id} onClick={() => chooseBranch(b.id)} className={`min-h-11 min-w-0 rounded-xl border p-3 text-left text-sm transition ${b.id === branch.id ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                <span className="block font-semibold text-slate-900">{b.id.slice(1)}. {b.name}</span>
                <span className="block break-words text-slate-600">{b.address}</span>
                <span className="block text-xs text-slate-500">🕒 {b.hours}</span>
              </button>
            ))}
          </div>
          <MapPlaceholder branchId={branch.id} />
        </div>
        <div role="status" aria-live="polite" className="mt-3 min-h-5 break-words text-sm font-medium text-emerald-700">{notice}</div>
      </Card>

      {stage === "done" && order ? (
        <Card title={`Order confirmation — ${order.id}`}>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">✓ Mock order placed at {BRANCHES.find((b) => b.id === order.branchId)?.name}</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">No payment was processed. This is a demo — nothing is charged, shipped or sent.</p>
            <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1 text-sm">
              {order.lines.map((l) => (
                <li key={l.name} className="flex justify-between gap-3"><span className="min-w-0 break-words">{l.qty} × {l.name}</span><span className="shrink-0 tabular-nums">{rm(l.qty * l.unit)}</span></li>
              ))}
            </ul>
            <dl className="mt-3 grid gap-1 border-t border-emerald-200 pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{rm(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Tax (demo {TAX_RATE * 100}%)</dt><dd className="tabular-nums">{rm(order.tax)}</dd></div>
              <div className="flex justify-between"><dt>{order.fulfilment === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="tabular-nums">{order.delivery ? rm(order.delivery) : "Free"}</dd></div>
              <div className="flex justify-between text-base font-bold text-[#0f2a4a]"><dt>Total (not charged)</dt><dd className="tabular-nums">{rm(order.total)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-slate-500">Placed {fmtTs(order.createdAt)} PHT · for {order.customer}. Check the Mock CMS tab to see stock reduced and the activity log updated.</p>
            <button type="button" className={`${btnPrimary} mt-4`} onClick={() => { setStage("shop"); setLastOrderId(null); setCust({ name: "", address: "" }); }}>Start a new order</button>
          </div>
        </Card>
      ) : (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title={`2 · Catalogue — ${branch.name}`} right={<span className="text-xs text-slate-500">{shown.length} product{shown.length === 1 ? "" : "s"}</span>}>
            <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <label htmlFor="st-search" className="sr-only">Search products</label>
                <input id="st-search" type="search" className={inputCls} placeholder="Search products or categories…" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-700">
                <input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> In stock here only
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Category filter">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={activeCategory === c} onClick={() => setCategory(c)} className={`min-h-11 rounded-full border px-4 text-sm font-medium ${activeCategory === c ? "border-[#0f2a4a] bg-[#0f2a4a] text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"}`}>{c}</button>
              ))}
            </div>

            {shown.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
                No products match your filters.
                <div className="mt-3"><button type="button" className={btnSecondary} onClick={() => { setQuery(""); setCategory("All"); setInStockOnly(false); }}>Clear filters</button></div>
              </div>
            ) : (
              <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                {shown.map((p) => {
                  const st = p.stock[branch.id];
                  const inCart = qtyOf(p.id);
                  return (
                    <li key={p.id} className="flex min-w-0 flex-col rounded-xl border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="break-words font-semibold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.category}</div>
                        </div>
                        <div className="shrink-0 font-bold tabular-nums text-[#0f2a4a]">{rm(p.price)}</div>
                      </div>
                      <div className="mt-2">{stockBadge(st)}</div>
                      <div className="mt-3 pt-1">
                        <button type="button" className={`${btnSecondary} w-full`} disabled={st <= 0 || inCart >= st} onClick={() => setQty(p.id, inCart + 1)}>
                          {st <= 0 ? "Unavailable" : inCart >= st ? "Max in cart" : inCart ? `Add another (${inCart} in cart)` : "Add to cart"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title={`3 · Cart (${cv.lines.reduce((a, l) => a + l.qty, 0)})`} className="xl:sticky xl:top-20">
            {stage === "checkout" ? (
              <form noValidate onSubmit={(e) => { e.preventDefault(); placeOrder(); }} className="grid grid-cols-[minmax(0,1fr)] gap-3">
                <p className="text-sm font-semibold text-slate-800">Mock checkout · {branch.name}</p>
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-slate-700">Fulfilment</legend>
                  {(["pickup", "delivery"] as const).map((f) => (
                    <label key={f} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm">
                      <input type="radio" name="fulfilment" className="h-4 w-4 accent-emerald-600" checked={fulfilment === f} onChange={() => setFulfilment(f)} />
                      {f === "pickup" ? "Pickup at branch (free)" : `Delivery (${rm(DELIVERY_FEE)}, free over ${rm(FREE_DELIVERY_OVER)})`}
                    </label>
                  ))}
                </fieldset>
                <div className="min-w-0">
                  <label htmlFor="co-name" className="mb-1 block text-sm font-medium text-slate-700">Name (fake)</label>
                  <input id="co-name" className={inputCls} value={cust.name} maxLength={60} onChange={(e) => setCust({ ...cust, name: e.target.value })} placeholder="e.g. Siti Demo" />
                  {errors.name && <p role="alert" className="mt-1 text-xs font-medium text-rose-700">{errors.name}</p>}
                </div>
                {fulfilment === "delivery" && (
                  <div className="min-w-0">
                    <label htmlFor="co-addr" className="mb-1 block text-sm font-medium text-slate-700">Delivery address (fake)</label>
                    <input id="co-addr" className={inputCls} value={cust.address} maxLength={100} onChange={(e) => setCust({ ...cust, address: e.target.value })} placeholder="1 Jalan Contoh, Demo Town" />
                    {errors.address && <p role="alert" className="mt-1 text-xs font-medium text-rose-700">{errors.address}</p>}
                  </div>
                )}
                <Totals subtotal={cv.subtotal} tax={t.tax} delivery={t.delivery} total={t.total} fulfilment={fulfilment} />
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">No payment is taken. Placing this order only updates the demo data in your browser.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={btnPrimary}>Place mock order</button>
                  <button type="button" className={btnSecondary} onClick={() => setStage("shop")}>← Back to cart</button>
                </div>
              </form>
            ) : cv.lines.length === 0 ? (
              <p className="text-sm text-slate-600">Your cart is empty. Add products from the catalogue.</p>
            ) : (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
                  {cv.lines.map((l) => (
                    <li key={l.product.id} className="min-w-0 rounded-lg border border-slate-200 p-2.5">
                      <div className="flex justify-between gap-2 text-sm"><span className="min-w-0 break-words font-medium text-slate-900">{l.product.name}</span><span className="shrink-0 tabular-nums">{rm(l.line)}</span></div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <button type="button" aria-label={`Decrease ${l.product.name}`} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-lg font-bold hover:bg-slate-50" onClick={() => setQty(l.product.id, l.qty - 1)}>−</button>
                        <span aria-live="polite" className="w-8 text-center text-sm font-semibold tabular-nums">{l.qty}</span>
                        <button type="button" aria-label={`Increase ${l.product.name}`} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-lg font-bold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40" disabled={l.qty >= l.product.stock[branch.id]} onClick={() => setQty(l.product.id, l.qty + 1)}>+</button>
                        <button type="button" className="ml-auto min-h-11 px-2 text-xs font-semibold text-rose-700 hover:underline" onClick={() => setQty(l.product.id, 0)}>Remove</button>
                      </div>
                      <div className="text-xs text-slate-500">{rm(l.product.price)} each · max {l.product.stock[branch.id]} here</div>
                    </li>
                  ))}
                </ul>
                <Totals subtotal={cv.subtotal} tax={t.tax} delivery={t.delivery} total={t.total} fulfilment={fulfilment} />
                <button type="button" className={btnPrimary} onClick={() => { setStage("checkout"); setErrors({}); }}>Checkout (mock)</button>
              </div>
            )}
          </Card>
        </div>
      )}

      {s.orders.length > 0 && (
        <Card title={`Recent mock orders (${s.orders.length})`}>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 text-sm">
            {s.orders.slice(0, 5).map((o) => (
              <li key={o.id} className="flex min-w-0 justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"><span className="min-w-0 truncate">{o.id} · {BRANCHES.find((b) => b.id === o.branchId)?.name} · {o.lines.length} line(s)</span><span className="shrink-0 tabular-nums">{rm(o.total)}</span></li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Totals({ subtotal, tax, delivery, total, fulfilment }: { subtotal: number; tax: number; delivery: number; total: number; fulfilment: "pickup" | "delivery" }) {
  return (
    <dl className="grid gap-1 rounded-lg bg-slate-50 p-3 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{rm(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Tax (demo {TAX_RATE * 100}%)</dt><dd className="tabular-nums">{rm(tax)}</dd></div>
      <div className="flex justify-between"><dt>{fulfilment === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="tabular-nums">{delivery ? rm(delivery) : "Free"}</dd></div>
      <div className="flex justify-between border-t border-slate-200 pt-1 text-base font-bold text-[#0f2a4a]"><dt>Total</dt><dd className="tabular-nums">{rm(total)}</dd></div>
    </dl>
  );
}
