"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuote, AddItemInput } from "../QuoteContext";
import { ProductImage, StockBadge } from "../ui";
import { routes, waLink } from "../../lib/site";
import type { ApplicationDTO, ApplicationItemDTO } from "../../lib/types";

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div role="group" aria-label={`${label} quantity`} className="inline-flex items-center rounded-full border border-black/10 bg-white/90 shadow-sm">
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(Math.max(1, value - 1))} className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-slate-100 active:scale-90">
        <span className="material-symbols-outlined text-[20px]">remove</span>
      </button>
      <input
        inputMode="numeric" aria-label={`${label} quantity`} value={value}
        onChange={(e) => { const n = parseInt(e.target.value.replace(/\D/g, ""), 10); onChange(Number.isFinite(n) && n > 0 ? Math.min(n, 99999) : 1); }}
        className="h-11 w-14 bg-transparent text-center font-label-lg text-label-lg font-bold text-slate-900 outline-none"
      />
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(Math.min(99999, value + 1))} className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-slate-100 active:scale-90">
        <span className="material-symbols-outlined text-[20px]">add</span>
      </button>
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-secondary" : "bg-slate-300"}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function BomRow({ item, n, last, on, qty, setQty, toggle }: {
  item: ApplicationItemDTO; n: number; last: boolean; on: boolean; qty: number; setQty: (q: number) => void; toggle: () => void;
}) {
  const p = item.product;
  return (
    <motion.li
      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: n * 0.07, ease: "easeOut" }}
      className="relative pl-12 sm:pl-16"
    >
      {!last && <span aria-hidden className="absolute bottom-[-20px] left-[19px] top-11 border-l-2 border-dashed border-primary/25 sm:left-[23px]" />}
      <span className={`absolute left-0 top-1 grid h-10 w-10 place-items-center rounded-full border-2 font-mono text-[13px] font-bold transition-colors sm:h-12 sm:w-12 sm:text-[14px] ${on ? "border-secondary bg-secondary text-slate-900 shadow-[0_0_0_6px_rgba(245,158,11,0.18)]" : "border-slate-300 bg-white text-slate-400"}`}>
        {String(n + 1).padStart(2, "0")}
      </span>

      <div className={`rounded-[18px] border bg-white/80 p-4 shadow-lg backdrop-blur-xl transition-all sm:p-5 ${on ? "border-black/10" : "border-dashed border-slate-300 opacity-55"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="font-headline-md text-[24px] font-bold uppercase leading-[26px] text-slate-900">{item.label}</h4>
            {item.optional && <span className="mt-1 inline-block rounded bg-slate-200 px-1.5 py-0.5 font-label-spec text-[10px] font-bold uppercase tracking-wider text-slate-600">Optional</span>}
          </div>
          {item.optional && (
            <label className="flex shrink-0 items-center gap-2 text-[12px] font-medium text-slate-600">
              <span className="hidden sm:inline">{on ? "Included" : "Skipped"}</span>
              <Switch on={on} onChange={toggle} label={`Include ${item.label}`} />
            </label>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {p ? (
            <div className="flex min-w-0 items-center gap-3">
              <Link href={routes.product(p)} className="shrink-0">
                <ProductImage src={p.images[0]?.url} alt={p.name} code={p.code} className="h-20 w-20 rounded-xl border border-black/5 [&_span]:text-[11px] [&_.material-symbols-outlined]:text-[24px]" />
              </Link>
              <div className="min-w-0">
                <div className="font-label-spec text-label-spec font-semibold uppercase tracking-wider text-primary">{p.brandName}</div>
                <Link href={routes.product(p)} className="block font-headline-sm text-[19px] font-semibold uppercase leading-5 text-slate-900 hover:text-primary">{p.name}</Link>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded border border-dashed border-primary/40 bg-primary/5 px-1.5 py-0.5 font-mono text-[11px] text-primary">{p.code}</span>
                  <StockBadge status={p.stock.status} />
                </div>
              </div>
            </div>
          ) : item.category ? (
            <Link href={routes.category(item.category.slug)} className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/[0.04] p-3 transition hover:border-secondary hover:bg-secondary/10">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><span className="material-symbols-outlined text-[28px]">{item.category.icon ?? "category"}</span></span>
              <span className="min-w-0">
                <span className="block font-headline-sm text-[18px] font-semibold uppercase leading-5 text-slate-900">Choose from {item.category.name}</span>
                <span className="block text-[12px] text-slate-500">{item.category.productCount} items · we confirm type and size when we call</span>
              </span>
              <span className="material-symbols-outlined ml-auto text-primary transition-transform group-hover:translate-x-1">arrow_forward</span>
            </Link>
          ) : null}

          <div className="flex items-center gap-3 sm:shrink-0">
            <Stepper value={qty} onChange={setQty} label={item.label} />
            <span className="font-label-md text-label-md font-semibold uppercase tracking-wider text-slate-500">{item.unit}</span>
          </div>
        </div>
        {item.note && <p className="mt-3 flex items-start gap-1.5 text-[12px] text-slate-500"><span className="material-symbols-outlined text-[16px] text-secondary">info</span>{item.note}</p>}
      </div>
    </motion.li>
  );
}

/** The "bill of materials" for one application, with a sticky summary and Add all to Quote. */
export default function SetBuilder({ app, onFinder }: { app: ApplicationDTO; onFinder?: () => void }) {
  const { addItems } = useQuote();
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(app.items.map((i) => [i.id, !i.optional])));
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(app.items.map((i) => [i.id, i.quantity])));
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const lines = app.items.filter((i) => on[i.id]);
  const toConfirm = lines.filter((i) => !i.product).length;

  const addAll = () => {
    const inputs: AddItemInput[] = lines.map((i) => i.product
      ? { productId: i.product.id, name: i.product.name, code: i.product.code, brandName: i.product.brandName, unit: i.unit, quantity: qty[i.id], href: routes.product(i.product), image: i.product.images[0]?.url }
      : { id: `set-${app.slug}-${i.id}`, name: i.label, unit: i.unit, quantity: qty[i.id], note: `${i.category ? `${i.category.name}: ` : ""}type and size to be confirmed` });
    addItems(inputs, { title: `${app.name} set added`, desc: `${lines.length} items are in your Quote List` });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 5000);
  };

  const waText = [`Hello Beacon Trade, I need a quote for the ${app.name} set:`,
    ...lines.map((i, n) => `${n + 1}. ${i.product ? `${i.product.name} (${i.product.code})` : i.label}: ${qty[i.id]} ${i.unit}`)].join("\n");

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <ol className="space-y-5 lg:col-span-8">
        {app.items.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-slate-300 p-8 text-center bg-white/70">
            <span className="material-symbols-outlined text-[40px] text-slate-300 mb-1">inventory_2</span>
            <p className="text-sm text-slate-500 font-medium">No material items configured for this application set in the database.</p>
          </li>
        ) : (
          app.items.map((i, n) => (
            <BomRow key={i.id} item={i} n={n} last={n === app.items.length - 1} on={!!on[i.id]} qty={qty[i.id]}
              setQty={(q) => setQty((p) => ({ ...p, [i.id]: q }))} toggle={() => setOn((p) => ({ ...p, [i.id]: !p[i.id] }))} />
          ))
        )}
        {onFinder && app.showSealantHelper && (
          <li className="pl-12 sm:pl-16">
            <button onClick={onFinder} className="flex min-h-11 items-center gap-2 rounded-full border border-dashed border-primary/40 bg-white/60 px-5 font-label-lg text-label-lg font-semibold text-primary transition hover:border-secondary hover:bg-secondary/10">
              <span className="material-symbols-outlined text-[20px] text-secondary">lightbulb</span> Not sure which sealant? Use the finder
            </button>
          </li>
        )}
      </ol>

      {/* Summary: first on mobile, sticky on desktop */}
      <aside className="order-first lg:order-none lg:col-span-4">
        <div className="overflow-hidden rounded-[22px] border border-white/20 bg-gradient-to-br from-primary via-[#102a63] to-[#0b1a36] p-5 text-white shadow-2xl sm:p-6 lg:sticky lg:top-40">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">Your set</span>
              <h3 className="font-headline-md text-[28px] font-bold uppercase leading-[30px]">{app.name}</h3>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 font-label-spec text-[11px] font-bold uppercase tracking-wider">{lines.length} / {app.items.length} items</span>
          </div>

          <ul className="mt-4 hidden divide-y divide-dashed divide-white/15 text-[13px] sm:block">
            {lines.length === 0 && <li className="py-3 text-white/60">Switch on at least one item.</li>}
            {lines.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate text-white/85">{i.product?.name ?? i.label}</span>
                <span className="shrink-0 font-semibold">{qty[i.id]} <span className="font-normal text-white/50">{i.unit}</span></span>
              </li>
            ))}
          </ul>
          {toConfirm > 0 && <p className="mt-3 text-[12px] text-white/60">{toConfirm} line{toConfirm > 1 ? "s" : ""} will be confirmed by our team (type and size).</p>}

          <div className="mt-5 space-y-2.5">
            <button
              onClick={addAll} disabled={lines.length === 0}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-secondary font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_28px_rgba(245,158,11,0.55)] active:scale-[0.98] disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[20px]">{added ? "check_circle" : "playlist_add"}</span>
              {added ? "Set added to your list" : "Add all to Quote"}
            </button>
            {added && (
              <Link href={routes.quote} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-secondary/60 bg-secondary/10 font-label-lg text-label-lg font-semibold text-secondary-fixed transition hover:bg-secondary/20">
                Review your Quote List <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            )}
            <a href={waLink(waText)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/30 font-label-lg text-label-lg font-semibold transition hover:bg-white/10">
              <span className="material-symbols-outlined text-[18px] text-secondary">chat</span> Send this set on WhatsApp
            </a>
          </div>
          <p className="mt-4 text-[12px] leading-5 text-white/55">Quantities are a starting point. Change them, drop optional items, and we confirm the final list when we call back.</p>
        </div>
      </aside>
    </div>
  );
}
