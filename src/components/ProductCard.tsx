"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuote } from "./QuoteContext";
import { useCompany } from "./CompanyContext";
import { ProductImage, StockBadge } from "./ui";
import { routes, waLink } from "../lib/site";
import type { ProductDTO } from "../lib/types";

interface Props {
  product: ProductDTO;
  /** Called instead of opening the datasheet, e.g. to ask for a phone number first. */
  onDatasheet?: (p: ProductDTO) => void;
}

/** Same fields, same order on every card, so a buyer can compare quickly (plan 3.2). */
export default function ProductCard({ product: p, onDatasheet }: Props) {
  const { addItem, getQty } = useQuote();
  const { isIndia } = useCompany();
  const qty = getQty(p.id);
  const href = routes.product(p);
  const extraSizes = Math.max(0, p.sizes.length - 3);

  const rows: { label: string; value: React.ReactNode }[] = [];
  if (p.grade) rows.push({ label: "Grade", value: p.grade });
  if (p.sizes.length) rows.push({
    label: "Sizes",
    value: <>{p.sizes.slice(0, 3).map((s) => s.label).join(" · ")}{extraSizes > 0 && <span className="text-secondary"> +{extraSizes}</span>}</>,
  });
  if (p.colours.length) rows.push({
    label: "Colours",
    value: (
      <span className="inline-flex items-center gap-1.5">
        {p.colours.slice(0, 4).map((c) => (
          <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: c.hex ?? "#cbd5e1" }} />
        ))}
        {p.colours.length > 4 && <span className="text-slate-500">+{p.colours.length - 4}</span>}
      </span>
    ),
  });
  if (p.mainUse) rows.push({ label: "Use", value: <span className="line-clamp-1">{p.mainUse}</span> });

  const price = p.pricing.mode === "public" && p.pricing.amount != null;
  const out = p.stock.status === "out_of_stock";

  return (
    <motion.article
      layout
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-black/10 bg-white/80 shadow-xl backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-secondary/50 hover:shadow-[0_14px_40px_rgba(245,158,11,0.2)]"
    >
      <Link href={href} className="relative block" aria-label={`${p.name}, details`}>
        <ProductImage src={p.images?.[0]?.url || (p as any).imageUrl} alt={p.images?.[0]?.alt ?? p.name} code={p.code} className="aspect-[4/3]" />
        <div className="absolute left-3 top-3"><StockBadge status={p.stock.status} /></div>
        {p.standards[0] && (
          <span className="absolute right-3 top-3 rounded bg-primary px-2 py-1 font-label-spec text-[10px] font-bold uppercase tracking-wider text-white shadow">
            {p.standards[0]}
          </span>
        )}
        {/* beam sweep on hover */}
        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/60 opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate font-label-spec text-label-spec font-semibold uppercase tracking-wider text-primary">{p.brandName}</span>
          <span className="shrink-0 rounded border border-dashed border-primary/40 bg-primary/5 px-2 py-0.5 font-mono text-[11px] tracking-wider text-primary">{p.code}</span>
        </div>

        <h3 className="font-headline-sm text-[22px] font-bold uppercase leading-[24px] text-slate-900">
          <Link href={href} className="hover:text-primary">{p.name}</Link>
        </h3>

        {rows.length > 0 && (
          <dl className="mt-3 divide-y divide-dashed divide-black/10 text-[12px]">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-3 py-1.5">
                <dt className="text-slate-500">{r.label}</dt>
                <dd className="text-right font-medium text-slate-900">{r.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Dynamic Pricing & Action Buttons stuck together at bottom */}
        <div className="mt-auto flex flex-col pt-3">
          {/* Dynamic Pricing: Wholesale RFQ for India (Projects) vs Trade Price for Everyday Buyers */}
          <div>
            {isIndia ? (
              <div className="flex items-center justify-between gap-1.5">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800">
                  <span className="material-symbols-outlined text-[16px] text-secondary">domain</span>
                  Wholesale Project RFQ
                </span>
                <span className="rounded bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold">
                  B2B Rates
                </span>
              </div>
            ) : price ? (
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="font-headline-md text-[24px] font-bold text-slate-900">
                  ₹{p.pricing.amount!.toLocaleString("en-IN")}
                </span>
                <span className="text-[12px] text-slate-500 font-mono">
                  / {p.pricing.unit ?? p.quoteUnit} + GST
                </span>
                {p.pricing.mrp && p.pricing.mrp > p.pricing.amount! && (
                  <span className="text-[11px] font-mono text-slate-400 line-through ml-1">
                    ₹{p.pricing.mrp.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            ) : (
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
                <span className="material-symbols-outlined text-[16px] text-secondary">sell</span>
                Trade price on request
              </span>
            )}
          </div>

          <div className="space-y-2 pt-3">
          {out ? (
            <a
              href={waLink(`Hello ${isIndia ? "Beacon Trade India" : "Beacon Trade"}, when will ${p.name} (${p.code}) be back in stock?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-slate-100 font-label-lg text-label-lg font-semibold text-slate-900 transition hover:bg-slate-200"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">chat</span> Ask about availability
            </a>
          ) : (
            <button
              onClick={() => addItem({
                productId: p.id, name: p.name, code: p.code, brandName: p.brandName, unit: p.quoteUnit,
                href, image: p.images[0]?.url,
              })}
              className={`relative flex min-h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full font-label-lg text-label-lg font-bold shadow-md transition-all active:scale-[0.98] ${
                qty > 0 ? "border border-secondary bg-secondary/15 text-slate-900" : "bg-secondary text-slate-900 hover:shadow-[0_6px_24px_rgba(245,158,11,0.45)]"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{qty > 0 ? "check_circle" : "add_circle"}</span>
              {qty > 0
                ? `${isIndia ? "In Project RFQ" : "In your list"} · ${qty}`
                : isIndia ? "Add to Project RFQ" : "Add to Quote"}
            </button>
          )}

          {p.datasheetUrl && (
            onDatasheet ? (
              <button onClick={() => onDatasheet(p)} className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/60 font-label-md text-label-md text-slate-900 transition hover:bg-white">
                <span className="material-symbols-outlined text-[16px] text-slate-500">description</span> Datasheet (PDF)
              </button>
            ) : (
              <a href={p.datasheetUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/60 font-label-md text-label-md text-slate-900 transition hover:bg-white">
                <span className="material-symbols-outlined text-[16px] text-slate-500">description</span> Datasheet (PDF)
              </a>
            )
          )}
        </div>
      </div>
      </div>
    </motion.article>
  );
}
