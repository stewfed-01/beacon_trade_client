import React from "react";
import Link from "next/link";
import { routes, site, waLink } from "../lib/site";

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const DEFAULT_CATEGORIES = [
  "Silicone & PU Sealants", "Applicator Guns", "Tapes", "Fasteners", "Hinges and Handles", "Glass Door Fittings", "ACP & Sheets", "Accessories",
].map((name) => ({ name, slug: slug(name) }));

/** Shared by every page. Pass `categories` from the database to keep the links live. */
export default function Footer({ categories = DEFAULT_CATEGORIES }: { categories?: { name: string; slug: string }[] }) {
  const col = "space-y-2.5 font-body-sm text-body-sm text-white/70";
  const link = "inline-block py-0.5 transition-colors hover:text-secondary";
  return (
    <footer className="relative mt-24 overflow-hidden bg-[#0b1a36] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:4rem_4rem]" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-secondary/20 blur-[100px]" />
      <div className="h-1 w-full bg-gradient-to-r from-secondary via-secondary-fixed to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-4 py-14 md:px-margin">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_10px_#f59e0b]" />
              <span className="font-headline-md text-[28px] font-bold uppercase tracking-tight">{site.name}</span>
            </div>
            <p className="max-w-sm font-body-sm text-body-sm leading-relaxed text-white/70">
              Authorised stockist of glazing, cladding and roofing materials, sealants, tapes, fasteners and architectural hardware, with repair and restoration services.
            </p>
            <p className="font-headline-sm text-[18px] uppercase tracking-wider text-secondary">{site.tagline}</p>
            <div className="space-y-2 pt-1 font-body-sm text-body-sm text-white/80">
              <div className="flex flex-col gap-1.5 pb-1">
                <a href={`tel:${site.phoneTrade.tel}`} className="flex items-center gap-2 hover:text-secondary">
                  <span className="material-symbols-outlined text-[18px] text-secondary">call</span>
                  <span>Beacon Trade: <strong className="font-mono text-white">{site.phoneTrade.display}</strong></span>
                </a>
                <a href={`tel:${site.phoneIndia.tel}`} className="flex items-center gap-2 hover:text-sky-300">
                  <span className="material-symbols-outlined text-[18px] text-sky-400">call</span>
                  <span>Beacon Trade India: <strong className="font-mono text-white">{site.phoneIndia.display}</strong></span>
                </a>
              </div>
              <a href={waLink("Hello Beacon Trade team, I have a quick inquiry.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-emerald-400">
                <span className="material-symbols-outlined text-[18px] text-emerald-400">chat</span>
                <span>WhatsApp: {site.whatsappTradeDisplay} / {site.whatsappIndiaDisplay}</span>
              </a>
              <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-secondary"><span className="material-symbols-outlined text-[18px] text-secondary">mail</span>{site.email}</a>
              <p className="flex items-start gap-2"><span className="material-symbols-outlined shrink-0 text-[18px] text-secondary">location_on</span>{site.address}</p>
            </div>
          </div>

          <nav aria-label="Products" className="lg:col-span-3">
            <h4 className="mb-3 font-headline-sm text-[18px] uppercase tracking-wider text-white">Products</h4>
            <ul className={col}>
              {categories.map((c) => <li key={c.slug}><Link className={link} href={routes.category(c.slug)}>{c.name}</Link></li>)}
            </ul>
          </nav>

          <nav aria-label="Company" className="lg:col-span-2">
            <h4 className="mb-3 font-headline-sm text-[18px] uppercase tracking-wider text-white">Explore</h4>
            <ul className={col}>
              {[["Solutions", routes.solutions], ["Services", routes.services], ["Interior Applications", routes.servicesInterior], ["Exterior Applications", routes.servicesExterior], ["Repairs & Restoration", routes.repairs], ["Projects", routes.projects], ["About us", routes.about], ["Contact", routes.contact], ["Downloads", routes.downloads], ["FAQs", routes.faqs]].map(([l, h]) => (
                <li key={h}><Link className={link} href={h}>{l}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h4 className="mb-3 font-headline-sm text-[18px] uppercase tracking-wider text-white">Depot hours</h4>
            <ul className="font-body-sm text-body-sm text-white/70">
              {site.hours.map((h) => (
                <li key={h.days} className="flex justify-between gap-4 border-b border-dashed border-white/15 py-2"><span className="text-white">{h.days}</span><span>{h.time}</span></li>
              ))}
            </ul>
            <Link href={routes.quote} className="mt-5 flex min-h-11 items-center justify-between rounded-full bg-secondary px-5 font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_24px_rgba(245,158,11,0.45)]">
              Request a quote <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-label-md text-label-md text-white/50 md:flex-row md:items-center">
          <p>© 2026 {site.name}. All rights reserved.</p>
          <p>Brand names and logos belong to their owners.</p>

          {/* ===== NEW: Developed by (link, but looks like normal text) ===== */}
          <p>
            <a
              href="https://stewconsultancy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 no-underline hover:text-white/50 hover:no-underline cursor-pointer"
            >
              Developed by Stew Consultancy Solutions
            </a>
          </p>
          {/* ===== END NEW ===== */}
        </div>
      </div>
    </footer>
  );
}
