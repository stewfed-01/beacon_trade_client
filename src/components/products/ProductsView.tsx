"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProductCard from "../ProductCard";
import SealantHelper from "../SealantHelper";
import { useQuote } from "../QuoteContext";
import { useCompany } from "../CompanyContext";
import { CountUp, ProductImage, Reveal, Ruler, SectionHeading, StockBadge } from "../ui";
import { routes, site, waLink } from "../../lib/site";
import type { CategoryDTO, ProductDTO, ProductsPageData } from "../../lib/types";

/* ------------------------------------------------------------------ */
/* search scoring: typing 995, VHB or EPF 701 lands on the right item  */
/* ------------------------------------------------------------------ */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function score(p: ProductDTO, q: string): number {
  const ql = q.toLowerCase().trim();
  const qn = norm(q);
  if (!qn) return 0;
  const code = norm(p.code);
  let s = 0;
  if (code === qn) s += 100; else if (code.startsWith(qn)) s += 70; else if (code.includes(qn)) s += 45;
  if (p.name.toLowerCase().includes(ql)) s += 40;
  if (p.brandName.toLowerCase().includes(ql)) s += 25;
  if (p.searchKeywords.some((k) => k.toLowerCase().includes(ql))) s += 20;
  if (p.categoryName.toLowerCase().includes(ql)) s += 10;
  return s;
}

const HINTS = ["995", "VHB", "EPF 701", "backer rod", "floor spring", "ACP"];

/* ------------------------------------------------------------------ */
/* Hero with live search                                               */
/* ------------------------------------------------------------------ */
function Hero({ data }: { data: ProductsPageData }) {
  const router = useRouter();
  const { addItem } = useQuote();
  const { homeHref } = useCompany();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const results = useMemo(() => {
    if (!q.trim()) return [];
    return data.searchIndex
      .map((p) => ({ p, s: score(p, q) })).filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.p);
  }, [q, data.searchIndex]);

  const go = (p?: ProductDTO) => { setOpen(false); router.push(p ? routes.product(p) : routes.search(q.trim())); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" && q.trim()) { e.preventDefault(); go(open ? results[active] : undefined); }
  };

  const stats = [
    { n: data.searchIndex.length, label: "Products", suffix: "" },
    { n: data.categories.length, label: "Categories", suffix: "" },
    { n: data.brands.length, label: "Brands", suffix: "" },
  ];

  return (
    <section className="relative overflow-hidden pb-14 pt-36 sm:pb-16 lg:pb-20 lg:pt-44">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,#b4c6f2_1px,transparent_1px),linear-gradient(to_bottom,#b4c6f2_1px,transparent_1px)] [background-size:4.5rem_4.5rem]" />
      {/* the beacon: a soft amber beam drifting across the page */}
      <motion.div aria-hidden
        className="pointer-events-none absolute -top-1/2 left-0 h-[220%] w-[28%] -skew-x-[18deg] bg-gradient-to-r from-transparent via-secondary/15 to-transparent"
        animate={{ x: ["-40%", "420%"] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 md:px-margin">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
          <Link href={homeHref} className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-slate-900">Products</span>
        </nav>

        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/50 px-4 py-1.5 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_8px_#ffba3c]" />
              <span className="font-label-spec text-label-spec uppercase tracking-widest text-secondary">The full catalogue · Navi Mumbai stock</span>
            </div>
            <h1 className="font-headline-xl text-[44px] font-bold uppercase leading-[46px] tracking-tight text-slate-900 sm:text-[56px] sm:leading-[58px] lg:text-[76px] lg:leading-[78px]">
              Find the right material,{" "}
              <span className="bg-gradient-to-r from-secondary via-secondary-fixed to-primary bg-clip-text text-transparent">fast.</span>
            </h1>
            <p className="mt-5 max-w-xl font-body-lg text-body-lg leading-relaxed text-slate-600">
              Search by name, brand or code. Build one Quote List across sealants, tapes, fasteners and hardware, and we price the lot.
            </p>

            {/* Search */}
            <div ref={wrap} className="relative mt-8 max-w-2xl">
              <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white/85 px-5 py-1.5 shadow-[0_10px_40px_rgba(15,23,42,0.12)] backdrop-blur-xl transition focus-within:border-secondary focus-within:ring-4 focus-within:ring-secondary/25">
                <span className="material-symbols-outlined text-[26px] text-secondary">search</span>
                <div className="relative flex-1">
                  <input
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
                    onFocus={() => setOpen(true)} onKeyDown={onKey}
                    role="combobox" aria-expanded={open && q.length > 0} aria-controls="search-results" aria-label="Search products"
                    className="h-14 w-full bg-transparent font-body-lg text-body-lg text-slate-900 outline-none"
                  />
                  {!q && (
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1.5 text-slate-400">
                      Try
                      <AnimatePresence mode="wait">
                        <motion.span key={hint} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="font-semibold text-slate-600">
                          “{HINTS[hint]}”
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  )}
                </div>
                {q && <button onClick={() => { setQ(""); setOpen(false); }} aria-label="Clear search" className="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-200/70"><span className="material-symbols-outlined text-[20px]">close</span></button>}
                <button onClick={() => q.trim() && go(open ? results[active] : undefined)} className="hidden min-h-11 rounded-full bg-secondary px-6 font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_24px_rgba(245,158,11,0.45)] sm:block">Search</button>
              </div>

              <AnimatePresence>
                {open && q.trim() && (
                  <motion.div
                    id="search-results" role="listbox"
                    initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}
                    className="absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-[20px] border border-black/10 bg-white/95 shadow-2xl backdrop-blur-2xl"
                  >
                    {results.length ? results.map((p, i) => (
                      <div key={p.id} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)}
                        className={`flex items-center gap-3 border-b border-dashed border-black/10 px-3 py-2.5 last:border-0 sm:px-4 ${i === active ? "bg-secondary/10" : ""}`}>
                        <button onClick={() => go(p)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                          <ProductImage src={p.images?.[0]?.url || (p as any).imageUrl} alt="" code="" className="h-12 w-12 shrink-0 rounded-lg" />
                          <span className="min-w-0">
                            <span className="block truncate font-headline-sm text-[18px] font-semibold uppercase leading-5 text-slate-900">{p.name}</span>
                            <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-slate-500">
                              <span className="rounded border border-dashed border-primary/40 px-1.5 font-mono text-primary">{p.code}</span>
                              {p.brandName}<span className="hidden sm:inline">· {p.categoryName}</span>
                            </span>
                          </span>
                        </button>
                        <StockBadge status={p.stock.status} className="hidden sm:inline-flex" />
                        <button
                          onClick={() => addItem({ productId: p.id, name: p.name, code: p.code, brandName: p.brandName, unit: p.quoteUnit, href: routes.product(p), image: p.images?.[0]?.url || (p as any).imageUrl })}
                          aria-label={`Add ${p.name} to quote`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-slate-900 transition active:scale-90"
                        ><span className="material-symbols-outlined text-[20px]">add</span></button>
                      </div>
                    )) : (
                      <div className="p-5 text-center">
                        <p className="font-body-md text-body-md text-slate-600">No item matches “{q}”. It may still be in stock.</p>
                        <a href={waLink(`Hello Beacon Trade, do you have "${q}"?`)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 font-label-lg font-bold text-slate-900">
                          <span className="material-symbols-outlined text-[18px]">chat</span> Ask on WhatsApp
                        </a>
                      </div>
                    )}
                    {results.length > 0 && (
                      <Link href={routes.search(q.trim())} className="flex items-center justify-between bg-slate-50 px-4 py-3 font-label-md text-label-md font-semibold text-primary hover:bg-slate-100">
                        See all results for “{q}” <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                      </Link>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="font-label-spec text-label-spec uppercase tracking-widest text-slate-500">Popular:</span>
              {["995", "VHB", "EPF 701", "Backer rod", "Floor spring"].map((t) => (
                <button key={t} onClick={() => { setQ(t); setOpen(true); setActive(0); }} className="min-h-9 rounded-full border border-black/10 bg-white/60 px-3.5 font-label-md text-label-md text-slate-900 backdrop-blur transition hover:border-secondary/60 hover:bg-secondary/10">{t}</button>
              ))}
            </div>
          </div>

          {/* stats: a glass spec-plate */}
          <div className="lg:col-span-4">
            <div className="grid grid-cols-3 overflow-hidden rounded-[22px] border border-black/10 bg-white/55 shadow-xl backdrop-blur-xl lg:grid-cols-1">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col justify-center border-r border-dashed border-black/10 p-4 last:border-0 sm:p-5 lg:flex-row lg:items-baseline lg:justify-between lg:border-b lg:border-r-0 lg:last:border-b-0">
                  <span className="font-headline-xl text-[34px] font-bold leading-none text-primary sm:text-[42px]"><CountUp to={s.n} suffix="+" /></span>
                  <span className="mt-1 font-label-spec text-label-spec uppercase tracking-widest text-slate-500 lg:mt-0">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Ruler className="absolute inset-x-0 bottom-0" />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Category bento                                                      */
/* ------------------------------------------------------------------ */
function CategoryTile({ c, i }: { c: CategoryDTO; i: number }) {
  const big = i === 0;
  const wide = i === 5;
  const shown = c.brandNames.slice(0, 3);
  const more = c.brandNames.length - shown.length;
  return (
    <Link
      href={routes.category(c.slug)}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`); }}
      className={`group relative flex h-full min-h-[92px] sm:min-h-[200px] flex-col justify-between overflow-hidden rounded-md sm:rounded-[22px] border p-2.5 sm:p-5 lg:p-6 shadow-sm sm:shadow-lg transition-all duration-300 hover:-translate-y-1 sm:hover:-translate-y-1.5 hover:shadow-md sm:hover:shadow-[0_16px_44px_rgba(245,158,11,0.22)] ${
        big ? "border-white/10 bg-gradient-to-br from-primary via-[#102a63] to-[#0b1a36] text-white lg:min-h-[440px]" : "border-black/10 bg-white/75 text-slate-900 backdrop-blur-xl hover:border-secondary/60"
      }`}
    >
      {c.imageUrl && <img src={c.imageUrl} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${big ? "opacity-30 mix-blend-luminosity" : "opacity-15"}`} />}
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(260px circle at var(--x,50%) var(--y,0%), rgba(245,158,11,.22), transparent 70%)" }} />
      <span aria-hidden className={`material-symbols-outlined pointer-events-none absolute -bottom-2 -right-2 text-[52px] sm:-bottom-4 sm:-right-3 sm:text-[120px] select-none leading-none transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${big ? "text-white/[0.07] lg:text-[220px]" : "text-primary/[0.07]"}`}>{c.icon ?? "category"}</span>

      <div className="relative flex items-start justify-between">
        <span className={`rounded px-1.5 py-0.5 sm:px-2 sm:py-1 font-mono text-[10px] sm:text-[12px] font-bold tracking-widest ${big ? "bg-secondary text-slate-900" : "bg-primary/10 text-primary"}`}>{String(i + 1).padStart(2, "0")}</span>
        <span className={`rounded-full px-2 py-0.5 sm:px-3 sm:py-1 font-label-spec text-[9px] sm:text-[11px] font-bold uppercase tracking-wider ${big ? "bg-white/15 text-white" : "bg-secondary/15 text-slate-800"}`}>{c.productCount} items</span>
      </div>

      <div className="relative mt-2 sm:mt-10">
        <h3 className={`font-headline-md font-bold uppercase leading-tight line-clamp-2 sm:line-clamp-none ${big ? "text-[13px] sm:text-[34px] sm:leading-[36px] lg:text-[44px] lg:leading-[46px]" : "text-[13px] sm:text-[26px] sm:leading-[30px]"}`}>{c.name}</h3>
        {(big || wide) && c.intro && <p className={`hidden sm:block mt-2 max-w-md font-body-md text-body-md ${big ? "text-white/75" : "text-slate-600"}`}>{c.intro}</p>}
        <div className="mt-1.5 sm:mt-4 flex items-center justify-between gap-1.5 sm:gap-3">
          <p className={`min-w-0 truncate font-label-spec text-[9px] sm:text-[11px] uppercase tracking-wider ${big ? "text-white/60" : "text-slate-500"}`}>
            {shown.join(" · ")}{more > 0 && ` +${more}`}
          </p>
          <span className={`grid h-5 w-5 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-full transition-all duration-300 group-hover:translate-x-1 group-hover:bg-secondary group-hover:text-slate-900 ${big ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
            <span className="material-symbols-outlined text-[13px] sm:text-[20px]">arrow_forward</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function ProductsView({ data }: { data: ProductsPageData }) {
  const { phone, companyName, getWaLink, whatsappDisplay } = useCompany();
  const shownBrands = data.brands.filter((b) => b.productCount > 0);
  return (
    <>
      <Hero data={data} />

      {/* 01 Categories */}
      <section className="py-8 sm:py-20" aria-labelledby="cats">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index="01" kicker="Shop by category" title="Eight ranges," accent="one supplier">
            Every category has its own filters for brand, size, colour and application.
          </SectionHeading>
          {data.categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white/70">
              <span className="material-symbols-outlined text-[44px] text-slate-300 mb-2">category</span>
              <p className="text-sm text-slate-600 font-medium">No product categories found in the database.</p>
            </div>
          ) : (
            <div id="cats" className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:auto-rows-[minmax(210px,auto)] lg:grid-cols-4">
              {data.categories.map((c, i) => (
                <Reveal key={c.id} delay={Math.min(i, 4) * 0.05} className={`h-full ${i === 0 ? "sm:col-span-2 lg:col-span-2 lg:row-span-2" : i === 5 ? "sm:col-span-2 lg:col-span-2" : ""}`}>
                  <CategoryTile c={c} i={i} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 02 Popular */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index="02" kicker="Popular with contractors" title="Core items," accent="ready to quote">
            The lines most often added to Quote Lists. Same layout on every card, so comparing is quick.
          </SectionHeading>
          {data.popular.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white/70">
              <span className="material-symbols-outlined text-[44px] text-slate-300 mb-2">inventory_2</span>
              <p className="text-sm text-slate-600 font-medium">No popular products currently catalogued in the database.</p>
            </div>
          ) : (
            <>
              <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
                {data.popular.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 0.06} className="w-[82%] shrink-0 snap-center sm:w-[56%] md:w-auto">
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-4 flex justify-center">
                <Link href={routes.allProducts} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white/70 px-6 font-label-lg text-label-lg font-semibold text-slate-900 backdrop-blur transition hover:border-secondary/60 hover:bg-secondary/10">
                  Browse all products <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 03 Trade Advisor & Specifier */}
      <section className="relative overflow-hidden bg-[#0b1a36] py-16 text-white sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:3rem_3rem]" />
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/2 left-0 h-[220%] w-[22%] -skew-x-[18deg] bg-gradient-to-r from-transparent via-secondary/20 to-transparent"
          animate={{ x: ["-60%", "520%"] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }} />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index="03" kicker="Trade specifier & advisor" title="Not sure what" accent="you need?" light>
            Select your trade or material below. Answer simple step-by-step questions, calculate window weights, and find the exact specification and accessories checklist.
          </SectionHeading>
          <SealantHelper rules={data.rules} allProducts={data.searchIndex} />
        </div>
      </section>

      {/* 04 Brands */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index="04" kicker="Browse by brand" title="Genuine brands," accent="one counter" />
          {shownBrands.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white/70">
              <span className="material-symbols-outlined text-[44px] text-slate-300 mb-2">verified</span>
              <p className="text-sm text-slate-600 font-medium">No authorized brands found in the database.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {shownBrands.map((b) => (
                <Link key={b.id} href={routes.brand(b.slug)} className="group flex min-h-12 items-center gap-3 rounded-full border border-black/10 bg-white/75 px-5 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-lg">
                  {b.showOnSite && b.logoUrl && <img src={b.logoUrl} alt="" className="h-6 w-auto object-contain mix-blend-multiply grayscale transition group-hover:grayscale-0" />}
                  <span className="font-headline-sm text-[19px] font-semibold uppercase tracking-wide text-slate-900">{b.displayName}</span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-label-spec text-[11px] font-bold text-primary">{b.productCount}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 05 CTA */}
      <section className="pb-4 pt-4">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <Reveal>
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-primary via-[#102a63] to-[#0b1a36] p-6 text-white shadow-2xl sm:p-10 lg:p-14">
              <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-secondary/25 blur-[110px]" />
              <div className="relative grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">Can’t find it? Have a long list?</span>
                  <h2 className="mt-3 font-headline-xl text-[34px] font-bold uppercase leading-[38px] sm:text-[44px] sm:leading-[48px] lg:text-[52px] lg:leading-[56px]">
                    Send your requirement list. <span className="text-secondary">We will price it.</span>
                  </h2>
                  <p className="mt-4 max-w-xl font-body-md text-body-md text-white/75">Upload a PDF, Excel sheet or photo of your list, or message us. A Beacon team member calls you back.</p>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <Link href={routes.quote} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-7 font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_28px_rgba(245,158,11,0.55)]">
                    <span className="material-symbols-outlined text-[20px]">request_quote</span> Request a Quote
                  </Link>
                  <a href={getWaLink(`Hello ${companyName}, I would like a quote.`)} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-7 font-label-lg text-label-lg font-semibold transition hover:bg-white/10">
                    <span className="material-symbols-outlined text-[20px] text-secondary">chat</span> WhatsApp us ({whatsappDisplay})
                  </a>
                  <a href={phone.tel} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-7 font-label-lg text-label-lg font-semibold transition hover:bg-white/10">
                    <span className="material-symbols-outlined text-[20px] text-secondary">call</span> {phone.display}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
