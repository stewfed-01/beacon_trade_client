"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useQuote } from "./QuoteContext";
import { ProductImage, StockBadge } from "./ui";
import { LOCATION_LABELS, SURFACE_LABELS, USE_LABELS } from "../lib/options";
import { routes, waLink } from "../lib/site";
import type { SealantRuleDTO } from "../lib/types";
import Link from "next/link";

type Sel = { surface?: string; location?: string; use?: string };
const uniq = (a: string[]) => Array.from(new Set(a));

/** "Which sealant do I need?" (plan 5.5). Options narrow as you answer, so every path ends in a suggestion. */
export default function SealantHelper({ rules }: { rules: SealantRuleDTO[] }) {
  const { addItem, getQty } = useQuote();
  const [sel, setSel] = useState<Sel>({});

  const surfaces = useMemo(() => uniq(rules.map((r) => r.surface)), [rules]);
  const locations = useMemo(() => uniq(rules.filter((r) => r.surface === sel.surface).map((r) => r.location)), [rules, sel.surface]);
  const uses = useMemo(
    () => uniq(rules.filter((r) => r.surface === sel.surface && r.location === sel.location).map((r) => r.use)),
    [rules, sel.surface, sel.location],
  );
  const match = rules.find((r) => r.surface === sel.surface && r.location === sel.location && r.use === sel.use);
  const step = !sel.surface ? 1 : !sel.location ? 2 : !sel.use ? 3 : 4;

  const pick = (key: keyof Sel, value: string) =>
    setSel((p) => {
      if (key === "surface") return p.surface === value ? {} : { surface: value };
      if (key === "location") return { surface: p.surface, location: p.location === value ? undefined : value };
      return { ...p, use: p.use === value ? undefined : value };
    });

  const groups: { key: keyof Sel; n: number; q: string; options: string[]; labels: Record<string, string> }[] = [
    { key: "surface", n: 1, q: "What are you bonding or sealing?", options: surfaces, labels: SURFACE_LABELS },
    { key: "location", n: 2, q: "Where is the joint?", options: locations, labels: LOCATION_LABELS },
    { key: "use", n: 3, q: "What must it do?", options: uses, labels: USE_LABELS },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-7">
        {groups.map((g) => {
          const locked = step < g.n;
          return (
            <div key={g.key} className={`rounded-[18px] border p-4 transition-opacity sm:p-5 ${locked ? "border-white/10 opacity-45" : "border-white/20 bg-white/[0.06]"}`}>
              <div className="mb-3 flex items-center gap-3">
                <span className={`grid h-7 w-7 place-items-center rounded-full font-label-spec text-[12px] font-bold ${sel[g.key] ? "bg-secondary text-slate-900" : "bg-white/15 text-white"}`}>
                  {sel[g.key] ? <span className="material-symbols-outlined text-[16px]">check</span> : g.n}
                </span>
                <h4 className="font-headline-sm text-[20px] font-semibold uppercase text-white">{g.q}</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {(locked ? [] : g.options).map((o) => (
                  <button
                    key={o} onClick={() => pick(g.key, o)} aria-pressed={sel[g.key] === o}
                    className={`min-h-11 rounded-full border px-4 font-label-lg text-label-lg transition-all active:scale-95 ${
                      sel[g.key] === o ? "border-secondary bg-secondary font-bold text-slate-900" : "border-white/25 text-white hover:border-secondary/70 hover:bg-white/10"
                    }`}
                  >
                    {g.labels[o] ?? o}
                  </button>
                ))}
                {locked && <span className="py-2 text-[13px] text-white/50">Answer the question above first</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-5">
        <div className="sticky top-40 overflow-hidden rounded-[22px] border border-white/25 bg-white/10 p-5 shadow-2xl backdrop-blur-2xl sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">Suggested match</span>
            {(sel.surface) && <button onClick={() => setSel({})} className="text-[12px] text-white/60 underline-offset-2 hover:text-white hover:underline">Start over</button>}
          </div>

          <AnimatePresence mode="wait">
            {match ? (
              <motion.div key={match.product.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
                <div className="flex gap-4">
                  <ProductImage src={match.product.images[0]?.url} alt={match.product.name} code={match.product.code} className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
                  <div className="min-w-0">
                    <div className="font-label-spec text-label-spec font-semibold uppercase tracking-wider text-secondary-fixed">{match.product.brandName}</div>
                    <h4 className="font-headline-md text-[24px] font-bold uppercase leading-[26px] text-white">{match.product.name}</h4>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded border border-dashed border-white/40 px-2 py-0.5 font-mono text-[11px] text-white/80">{match.product.code}</span>
                      <StockBadge status={match.product.stock.status} />
                    </div>
                  </div>
                </div>
                {match.advice && (
                  <p className="mt-4 flex gap-2 rounded-xl bg-secondary/15 p-3 text-[13px] leading-5 text-white/90">
                    <span className="material-symbols-outlined shrink-0 text-[18px] text-secondary">lightbulb</span>{match.advice}
                  </p>
                )}
                <div className="mt-4 space-y-2">
                  <button
                    onClick={() => addItem({ productId: match.product.id, name: match.product.name, code: match.product.code, brandName: match.product.brandName, unit: match.product.quoteUnit, href: routes.product(match.product), image: match.product.images[0]?.url })}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_24px_rgba(245,158,11,0.5)] active:scale-[0.98]"
                  >
                    <span className="material-symbols-outlined text-[18px]">{getQty(match.product.id) ? "check_circle" : "add_circle"}</span>
                    {getQty(match.product.id) ? `In your list · ${getQty(match.product.id)}` : "Add to Quote"}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href={routes.product(match.product)} className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-white/25 font-label-md text-label-md text-white transition hover:bg-white/10">
                      <span className="material-symbols-outlined text-[16px]">description</span> Full details
                    </Link>
                    <a
                      href={waLink(`Hello Beacon Trade, I need help with ${match.product.name} (${match.product.code}) for ${SURFACE_LABELS[match.surface] ?? match.surface}, ${LOCATION_LABELS[match.location] ?? match.location}, ${USE_LABELS[match.use] ?? match.use}.`)}
                      target="_blank" rel="noopener noreferrer"
                      className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-white/25 font-label-md text-label-md text-white transition hover:bg-white/10"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span> Ask us
                    </a>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center">
                <span className="material-symbols-outlined text-[44px] text-white/30">{rules.length === 0 ? "support_agent" : "touch_app"}</span>
                <p className="mx-auto mt-2 max-w-[24ch] font-body-md text-body-md text-white/70">
                  {rules.length === 0 ? "Not sure which product fits? Send us your joint details on WhatsApp." : "Answer the three questions and your product appears here."}
                </p>
                {rules.length === 0 && (
                  <a href={waLink("Hello Beacon Trade, which sealant do I need?")} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 font-label-lg font-bold text-slate-900">
                    <span className="material-symbols-outlined text-[18px]">chat</span> WhatsApp us
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
