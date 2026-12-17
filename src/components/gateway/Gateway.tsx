"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { site, waLink, routes } from "../../lib/site";

type SideKey = "trade" | "india";
interface Props { tradeHref?: string; indiaHref?: string }

/* ------------------------------------------------------------------ */
/* Content: edit the words here, nothing else needs to change          */
/* ------------------------------------------------------------------ */
const SIDES = {
  trade: {
    n: "01", audience: "For everyday buyers", name: "Beacon Trade", line: "Buy genuine products",
    text: "Sealants, tapes, fasteners, hardware and sheets for your own work. See prices, add what you need to a Quote List, and we will contact you.",
    points: ["Full product catalogue with prices", "Authentic brand certificates", "Single items or small orders", "Add to Quote, we call to confirm"],
    cta: "Browse products",
  },
  india: {
    n: "02", audience: "For companies and projects", name: "Beacon Trade India", line: "Bulk supply, job sets and repairs",
    text: "Complete material sets for glazing, cladding and roofing jobs, bulk supply to companies, and repair and restoration of buildings.",
    points: ["Bulk quotes: upload your BOQ", "Job sets: glazing, ACP, roofing", "Repairs and restoration, with site inspection", "Interior & Exterior application services"],
    cta: "Business enquiries",
  },
} as const;

const INTENTS: { id: string; label: string; side: SideKey; icon: string }[] = [
  { id: "buy", label: "Buy a product", side: "trade", icon: "shopping_bag" },
  { id: "price", label: "See product prices", side: "trade", icon: "sell" },
  { id: "genuine", label: "Check a brand is genuine", side: "trade", icon: "verified" },
  { id: "bulk", label: "Bulk order for my company", side: "india", icon: "inventory_2" },
  { id: "set", label: "A complete material set for a job", side: "india", icon: "construction" },
  { id: "repair", label: "Repair or restore a building", side: "india", icon: "home_repair_service" },
  { id: "services", label: "Explore Interior & Exterior services", side: "india", icon: "design_services" },
];

const COMPARE: { label: string; trade: string; india: string }[] = [
  { label: "Best for", trade: "Individual buyers, shops and small jobs", india: "Companies, contractors, builders and projects" },
  { label: "Prices", trade: "Shown on each product. A wholesale rate is shown where there is no retail price.", india: "Quoted for your list, with bulk and project pricing" },
  { label: "How you order", trade: "Add items to a Quote List. We contact you to confirm.", india: "Upload your list (BOQ). We price it and call you." },
  { label: "Also here", trade: "Authentic brand certificates", india: "Job sets, repairs & restoration, interior & exterior services" },
];

const STATS = [["20+", "Years in the trade"], ["8", "Product ranges"], ["2", "Dedicated Helplines"]];

/* remember the choice (cookie + localStorage for cross-tab and long-term memory) */
const COOKIE = "beacon-side";
const readSide = (): SideKey | null => {
  if (typeof document === "undefined") return null;
  const v = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))?.split("=")[1];
  if (v === "trade" || v === "india") return v;
  try {
    const ls = localStorage.getItem(COOKIE);
    if (ls === "trade" || ls === "india") return ls;
  } catch { }
  return null;
};
const saveSide = (v: SideKey) => {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE}=${v}; path=/; max-age=31536000; samesite=lax`;
  try { localStorage.setItem(COOKIE, v); } catch { }
};
const clearSide = () => {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE}=; path=/; max-age=0`;
  try { localStorage.removeItem(COOKIE); } catch { }
};


/* ------------------------------------------------------------------ */
/* One door                                                            */
/* ------------------------------------------------------------------ */
function Door({ k, href, picked, intent, dim, onHover, onEnter, still }: {
  k: SideKey; href: string; picked: boolean; intent?: string; dim: boolean;
  onHover: (k: SideKey | null) => void; onEnter: (k: SideKey) => void; still: boolean;
}) {
  const s = SIDES[k];
  const accent = k === "trade" ? "text-secondary" : "text-sky-300";
  return (
    <Link
      href={href} onClick={() => onEnter(k)} aria-label={`${s.name}: ${s.line}`}
      onMouseEnter={() => onHover(k)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(k)} onBlur={() => onHover(null)}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`); }}
      className={`group relative flex flex-col overflow-hidden rounded-[28px] border bg-white/[0.07] p-5 backdrop-blur-xl transition-all duration-500 sm:p-7 ${picked ? "border-secondary shadow-[0_0_70px_rgba(245,158,11,0.35)]" : "border-white/15 hover:border-secondary/70"
        } ${dim ? "opacity-70" : ""}`}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(380px circle at var(--x,50%) var(--y,0%), rgba(245,158,11,.16), transparent 70%)" }} />
      <AnimatePresence>
        {picked && intent && (
          <motion.span initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute right-5 top-5 z-10 rounded-full bg-secondary px-3 py-1 font-label-spec text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-lg">
            Best for: {intent}
          </motion.span>
        )}
      </AnimatePresence>

      <div className="relative">
        <div className="mb-4 flex items-center gap-3">
          <span className={`rounded bg-white/10 px-2 py-1 font-mono text-[12px] font-bold tracking-widest ${accent}`}>{s.n}</span>
          <span className={`font-label-spec text-label-spec font-bold uppercase tracking-widest ${accent}`}>{s.audience}</span>
        </div>

        <h2 className="mt-6 font-headline-xl text-[38px] font-bold uppercase leading-[40px] text-white sm:text-[46px] sm:leading-[48px]">{s.name}</h2>
        <p className={`mt-1 font-headline-sm text-[22px] font-semibold uppercase tracking-wide ${accent}`}>{s.line}</p>
        <p className="mt-3 max-w-lg font-body-md text-body-md leading-relaxed text-white/75">{s.text}</p>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {s.points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-[14px] leading-5 text-white/85">
              <span className={`material-symbols-outlined mt-px text-[18px] ${accent}`}>check_circle</span>{p}
            </li>
          ))}
        </ul>

        <span className="mt-7 flex min-h-12 items-center justify-between rounded-full bg-secondary pl-6 pr-2 font-label-lg text-label-lg font-bold text-slate-900 transition-shadow group-hover:shadow-[0_8px_34px_rgba(245,158,11,0.55)]">
          {s.cta}
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-secondary transition-transform duration-300 group-hover:translate-x-1">
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </span>
        </span>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Gateway({ tradeHref = routes.trade, indiaHref = routes.india }: Props) {
  const router = useRouter();
  const still = !!useReducedMotion();
  const href: Record<SideKey, string> = { trade: tradeHref, india: indiaHref };
  const [hover, setHover] = useState<SideKey | null>(null);
  const [intentId, setIntentId] = useState<string | null>(null);
  const [saved, setSaved] = useState<SideKey | null>(null);

  useEffect(() => {
    const s = readSide();
    setSaved(s);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const isSwitching = params.get("switch") === "1" || params.get("gateway") === "1" || params.get("choose") === "1";
      if (s && !isSwitching) {
        // If the user already visited and chose a side, remember them and route them to their company page
        router.replace(href[s]);
      }
    }
  }, [router]);

  const intent = INTENTS.find((i) => i.id === intentId);
  const target: SideKey | null = intent?.side ?? null;
  const cols = hover === "trade" ? "1.1fr 0.9fr" : hover === "india" ? "0.9fr 1.1fr" : "1fr 1fr";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1a36] text-white">
      {/* stage */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:3.5rem_3.5rem]" />
      <div aria-hidden className="pointer-events-none absolute -left-32 top-0 h-[520px] w-[520px] rounded-full bg-secondary/20 blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-40 h-[560px] w-[560px] rounded-full bg-primary/60 blur-[140px]" />
      {!still && (
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/3 left-0 h-[170%] w-[18%] -skew-x-[18deg] bg-gradient-to-r from-transparent via-secondary/[0.12] to-transparent"
          animate={{ x: ["-60%", "620%"] }} transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }} />
      )}

      {/* Pristine white header with centered logo and clickable division links */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/90 shadow-[0_2px_15px_rgba(0,0,0,0.06)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-3 items-center px-4 py-3 sm:py-3.5 md:px-margin">
          {/* Left Side: Beacon Trade */}
          <div className="flex justify-start items-center">
            <Link
              href={tradeHref}
              onClick={() => saveSide("trade")}
              className="group flex items-center gap-1.5 sm:gap-2.5 py-1.5 px-2 sm:px-3.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all text-left"
              title="Visit Beacon Trade (Everyday Buyers & Retail)"
            >
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="font-headline-md text-[16px] sm:text-[22px] md:text-[25px] font-bold uppercase tracking-tight text-slate-900 group-hover:text-secondary transition-colors">
                    Beacon Trade
                  </span>
                  <span className="material-symbols-outlined text-[16px] sm:text-[20px] text-secondary transition-transform group-hover:translate-x-1 shrink-0">
                    arrow_forward
                  </span>
                </div>
                <span className="hidden sm:inline-block font-label-spec text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Everyday Buyers &amp; Retail
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Beacon Logo */}
          <div className="flex justify-center items-center">
            <Link href="/" className="group flex flex-col items-center justify-center shrink-0" aria-label="Beacon Trade Gateway">
              <img
                src="/Beacon_Logo.png"
                alt="Beacon Trade Logo"
                className="h-10 sm:h-12 md:h-14 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Right Side: Beacon Trade India */}
          <div className="flex justify-end items-center">
            <Link
              href={indiaHref}
              onClick={() => saveSide("india")}
              className="group flex items-center gap-1.5 sm:gap-2.5 py-1.5 px-2 sm:px-3.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all"
              title="Visit Beacon Trade India (Corporate & Projects)"
            >
              <div className="flex flex-col">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="font-headline-md text-[16px] sm:text-[22px] md:text-[25px] font-bold uppercase tracking-tight text-slate-900 group-hover:text-sky-600 transition-colors">
                    Beacon Trade India
                  </span>
                  <span className="material-symbols-outlined text-[16px] sm:text-[20px] text-sky-600 transition-transform group-hover:translate-x-1 shrink-0">
                    arrow_forward
                  </span>
                </div>
                <span className="hidden sm:inline-block font-label-spec text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Corporate &amp; Projects
                </span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pt-6 pb-16 md:px-margin">
        {/* returning visitor banner */}
        <AnimatePresence>
          {saved && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
              className="mb-8 flex flex-col gap-3 rounded-2xl border border-secondary/40 bg-secondary/15 px-5 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-secondary text-[24px]">history</span>
                <p className="text-[14px] sm:text-[15px] text-white/95">Welcome back. Your default company is set to <strong className="text-secondary font-bold">{SIDES[saved].name}</strong>.</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link href={href[saved]} className="flex min-h-10 items-center gap-1.5 rounded-full bg-secondary px-5 font-label-md text-label-md font-bold text-slate-900 transition hover:bg-amber-400 shadow-sm">Continue <span className="material-symbols-outlined text-[18px]">arrow_forward</span></Link>
                <button onClick={() => { clearSide(); setSaved(null); }} className="min-h-10 rounded-full border border-white/25 px-4 font-label-md text-label-md hover:bg-white/10 transition-colors">Choose again</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* hero text with the beacon */}
        <section className="mx-auto max-w-3xl pb-10 pt-4 text-center sm:pb-14">
          <p className="font-label-spec text-label-spec font-bold uppercase tracking-[0.25em] text-secondary">{site.tagline}</p>
          <h1 className="mt-3 font-headline-xl text-[44px] font-bold uppercase leading-[46px] tracking-tight sm:text-[64px] sm:leading-[66px] lg:text-[80px] lg:leading-[82px]">
            How can we <span className="bg-gradient-to-r from-secondary via-secondary-fixed to-white bg-clip-text text-transparent">help you</span> today?
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-body-lg text-body-lg leading-relaxed text-white/75">
            Beacon Trade supplies genuine glazing, cladding and sealing materials from Navi Mumbai. Choose the side that fits what you need, and we will take you to the right place.
          </p>
        </section>

        {/* the two doors */}
        <section aria-label="Choose your side" className="grid gap-5 transition-[grid-template-columns] duration-500 lg:[grid-template-columns:var(--cols)]" style={{ "--cols": cols } as React.CSSProperties}>
          {(["trade", "india"] as SideKey[]).map((k) => (
            <Door key={k} k={k} href={href[k]} still={still} picked={target === k} intent={target === k ? intent?.label : undefined}
              dim={!!target && target !== k} onHover={setHover} onEnter={(s) => saveSide(s)} />
          ))}
        </section>

        {/* not sure? */}
        <section className="mx-auto mt-14 max-w-4xl text-center" aria-labelledby="notsure">
          <h2 id="notsure" className="font-headline-md text-[30px] font-bold uppercase leading-9 sm:text-[36px]">Not sure which side? <span className="text-secondary">Tell us what you need.</span></h2>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {INTENTS.map((i) => (
              <button key={i.id} onClick={() => setIntentId(intentId === i.id ? null : i.id)} aria-pressed={intentId === i.id}
                className={`flex min-h-11 items-center gap-2 rounded-full border px-4 font-label-lg text-label-lg transition-all active:scale-95 ${intentId === i.id ? "border-secondary bg-secondary font-bold text-slate-900" : "border-white/25 bg-white/5 text-white hover:border-secondary/70 hover:bg-white/10"
                  }`}>
                <span className="material-symbols-outlined text-[18px]">{i.icon}</span>{i.label}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {intent && target && (
              <motion.div key={intent.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-secondary/50 bg-secondary/10 p-4 sm:flex-row sm:justify-between sm:text-left">
                <p className="text-[15px] text-white/90">For <strong>“{intent.label}”</strong>, the right side is <strong className="text-secondary">{SIDES[target].name}</strong>.</p>
                <Link href={href[target]} onClick={() => saveSide(target)} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-secondary px-6 font-label-lg text-label-lg font-bold text-slate-900">
                  Go there <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-5 text-[14px] text-white/60">
            Still unsure? Call{" "}
            <a className="font-semibold text-secondary hover:underline" href={`tel:${site.phoneTrade.tel}`}>
              Beacon Trade ({site.phoneTrade.display})
            </a>{" "}
            or{" "}
            <a className="font-semibold text-sky-300 hover:underline" href={`tel:${site.phoneIndia.tel}`}>
              Beacon Trade India ({site.phoneIndia.display})
            </a>
            , or{" "}
            <a
              className="font-semibold text-emerald-400 underline-offset-2 hover:underline"
              href={waLink("Hello Beacon Trade team, which side is right for my requirements?", site.whatsappTrade)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message us on WhatsApp
            </a>
            .
          </p>
        </section>

        {/* at a glance */}
        <section className="mx-auto mt-16 max-w-5xl" aria-labelledby="glance">
          <h2 id="glance" className="mb-6 font-headline-md text-[30px] font-bold uppercase leading-9 sm:text-[36px]">The two sides <span className="text-secondary">at a glance</span></h2>
          <div className="overflow-hidden rounded-[22px] border border-white/15 bg-white/[0.05] backdrop-blur-xl">
            <div className="hidden grid-cols-[170px_1fr_1fr] border-b border-white/15 bg-white/[0.06] sm:grid">
              <span />
              <span className="p-4 font-headline-sm text-[20px] font-semibold uppercase tracking-wide text-secondary">Beacon Trade</span>
              <span className="p-4 font-headline-sm text-[20px] font-semibold uppercase tracking-wide text-sky-300">Beacon Trade India</span>
            </div>
            {COMPARE.map((r) => (
              <div key={r.label} className="grid grid-cols-2 border-b border-dashed border-white/15 last:border-0 sm:grid-cols-[170px_1fr_1fr]">
                <span className="col-span-2 bg-white/[0.04] px-4 pb-1 pt-3 font-label-spec text-label-spec font-bold uppercase tracking-widest text-white/55 sm:col-span-1 sm:bg-transparent sm:p-4">{r.label}</span>
                <span className="p-4 text-[14px] leading-5 text-white/85"><b className="mb-1 block font-label-spec text-[10px] uppercase tracking-wider text-secondary sm:hidden">Beacon Trade</b>{r.trade}</span>
                <span className="p-4 text-[14px] leading-5 text-white/85"><b className="mb-1 block font-label-spec text-[10px] uppercase tracking-wider text-sky-300 sm:hidden">Beacon Trade India</b>{r.india}</span>
              </div>
            ))}
          </div>
        </section>

        {/* proof */}
        <section className="mx-auto mt-14 grid max-w-4xl grid-cols-3 gap-3 text-center">
          {STATS.map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-5">
              <div className="font-headline-xl text-[36px] font-bold leading-none text-secondary sm:text-[48px]">{n}</div>
              <div className="mt-2 font-label-spec text-[11px] uppercase tracking-wider text-white/60 sm:text-label-spec">{l}</div>
            </div>
          ))}
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-6 font-label-md text-label-md text-white/60 md:flex-row md:items-center md:justify-between md:px-margin">
          <p className="flex items-start gap-2"><span className="material-symbols-outlined shrink-0 text-[18px] text-secondary">location_on</span>{site.address}</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <a className="hover:text-secondary font-mono" href={`tel:${site.phoneTrade.tel}`} title="Beacon Trade Everyday Counter">
              Trade: {site.phoneTrade.display}
            </a>
            <a className="hover:text-sky-300 font-mono" href={`tel:${site.phoneIndia.tel}`} title="Beacon Trade India Corporate">
              India: {site.phoneIndia.display}
            </a>
            <a className="hover:text-secondary" href={`mailto:${site.email}`}>{site.email}</a>
            <span>© 2026 Beacon Trade and Beacon Trade India</span>
          </p>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `@keyframes paneLit{0%,100%{opacity:.25}50%{opacity:1}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}` }} />
    </div>
  );
}
