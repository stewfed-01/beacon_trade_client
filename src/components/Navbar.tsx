"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuote } from "./QuoteContext";
import { useCompany } from "./CompanyContext";
import { routes } from "@/lib/site";

const TRADE_NAV_LINKS = [
  { label: "Products", href: routes.products },
  { label: "Brands", href: routes.brands },
  { label: "Solutions", href: routes.solutions },
  { label: "Projects", href: routes.projects },
  { label: "About", href: routes.about },
  { label: "Contact", href: routes.contact },
];

const INDIA_NAV_LINKS = [
  { label: "Solutions", href: routes.solutions },
  { label: "Products", href: routes.products },
  { label: "Repairs & Façade", href: routes.repairs },
  { label: "Projects", href: routes.projects },
  { label: "Brands", href: routes.brands },
  { label: "About", href: routes.about },
  { label: "Contact", href: routes.contact },
];

export default function Navbar() {
  const pathname = usePathname();
  const { quoteCount } = useQuote();
  const { isIndia, companyName, companySubtitle, homeHref, switchCompany } = useCompany();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = isIndia ? INDIA_NAV_LINKS : TRADE_NAV_LINKS;
  const switchTarget = isIndia ? routes.trade : routes.india;

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col">
      {/* Top Contact Strip & Division Switcher (Single Line Guaranteed across Mobile & Desktop) */}
      <div className="w-full bg-[#1e3a8a] text-white text-[9px] sm:text-[11px] md:text-xs py-1 sm:py-1.5 shadow-md relative z-50 whitespace-nowrap overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-margin flex flex-row justify-between items-center gap-1.5 sm:gap-3 flex-nowrap overflow-hidden">
          {/* Active Company Division Badge & Quick Switch */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 font-label-spec tracking-wider shrink-0 min-w-0">
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/15 px-2 sm:px-2.5 py-0.5 font-bold uppercase text-[9px] sm:text-[11px] text-secondary-fixed shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
              <span className="sm:hidden">{isIndia ? "Projects" : "Everyday Buyers"}</span>
              <span className="hidden sm:inline">{isIndia ? "Beacon Trade India · Projects" : "Beacon Trade · Everyday Buyers"}</span>
            </span>

            {/* Desktop Switch Button */}
            <button
              onClick={switchCompany}
              type="button"
              className="hidden sm:inline-flex items-center gap-1 text-white/80 hover:text-secondary transition-colors underline-offset-2 hover:underline text-[11px] cursor-pointer shrink-0"
              title="Switch between Retail & Corporate Project portals"
            >
              <span>{isIndia ? "Switch to Everyday Buyers (Beacon Trade)" : "Switch to Corporate & Projects (India)"}</span>
              <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
            </button>

            {/* Mobile Switch Icon Button */}
            <button
              onClick={switchCompany}
              type="button"
              className="sm:hidden inline-flex items-center gap-0.5 text-white/80 hover:text-secondary text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 transition-colors shrink-0 cursor-pointer"
              title={isIndia ? "Switch to Everyday Buyers" : "Switch to Corporate & Projects"}
            >
              <span className="material-symbols-outlined text-[12px]">swap_horiz</span>
              <span className="hidden xs:inline">{isIndia ? "Retail" : "Corp"}</span>
            </button>

            {/* Gateway Change Link */}
            <Link
              href={routes.gateway}
              className="hidden md:inline text-white/60 hover:text-white transition-colors text-[10px] sm:text-[11px] pl-1 shrink-0"
              title="Return to Company Selection Gateway"
            >
              [Change]
            </Link>
          </div>

          {/* Contact Details (Icons on Mobile, Text on Desktop) */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 font-label-spec tracking-wider shrink-0 justify-end flex-nowrap">
            {/* Email Icon / Link */}
            <a
              href="mailto:info@beacontrade.in"
              className="flex items-center gap-1 hover:text-secondary text-white/90 transition-colors shrink-0"
              title="Email: info@beacontrade.in"
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px]">mail</span>
              <span className="hidden md:inline">info@beacontrade.in</span>
            </a>

            {/* Phone Call Link */}
            <a
              href="tel:+912227784090"
              className="flex items-center gap-1 hover:text-secondary text-white transition-colors shrink-0 font-mono font-medium"
              title="Call: +91 22 2778 4090"
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px] text-secondary">call</span>
              <span className="hidden sm:inline">+91 22 2778 4090</span>
              <span className="sm:hidden text-[9px] font-bold">Call</span>
            </a>

            {/* Location */}
            <div
              className="flex items-center gap-1 hover:text-secondary text-white/85 transition-colors shrink-0 cursor-default"
              title="Turbhe MIDC, Navi Mumbai"
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px] text-slate-300">location_on</span>
              <span className="hidden xl:inline">Turbhe MIDC, Navi Mumbai</span>
              <span className="hidden md:inline xl:hidden">Navi Mumbai</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Navigation Bar */}
      <div className="w-full bg-primary-container/40 backdrop-blur-xl shadow-[0_4px_30px_rgba(5,19,44,0.4)] border-b border-black/5">
        <div className="h-24 max-w-[1440px] mx-auto px-margin flex items-center justify-between gap-space-lg">
          {/* Brand Logo - Remembers Company Home */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-space-md shrink-0"
          >
            <Link href={homeHref} className="flex items-center gap-3 sm:gap-space-md" title={`Go to ${companyName} Home`}>
              <img
                alt={`${companyName} Brand Logo`}
                className="h-14 sm:h-16 w-auto object-contain mix-blend-multiply"
                src="/Beacon_Logo.png"
              />
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm tracking-wide uppercase text-slate-900 font-semibold leading-tight">
                  {companyName}
                </span>
                <span className="font-label-spec text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                  {companySubtitle}
                </span>
              </div>
            </Link>
          </motion.div>

          {/* Quick Search */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden xl:flex items-center flex-1 max-w-xs relative"
          >
            <form action={routes.products} method="GET" className="w-full">
              <div className="w-full flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-slate-200/40 backdrop-blur-md hover:bg-slate-200/60 transition-all border border-black/5">
                <span className="material-symbols-outlined text-slate-500 text-[18px]">
                  search
                </span>
                <input
                  name="q"
                  className="w-full bg-transparent border-0 outline-none font-body-sm text-body-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                  placeholder="Search sealants, ACP, glass hardware..."
                  type="text"
                />
              </div>
            </form>
          </motion.div>

          {/* Nav Items */}
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hidden lg:flex items-center gap-space-xs bg-slate-50/30 backdrop-blur-md p-1.5 rounded-full border border-black/5"
          >
            {navLinks.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && !item.href.startsWith("/#") && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-space-md py-1.5 font-label-lg transition-colors rounded-full ${
                    isActive
                      ? "text-secondary bg-slate-200/60 font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </motion.nav>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-space-sm shrink-0"
          >
            <Link
              className="group hidden lg:flex items-center gap-2 px-space-lg py-2 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md text-on-secondary shadow-[0_0_20px_rgba(255,186,60,0.35)] transition-all"
              href={routes.quote}
            >
              <span className="font-label-lg text-label-lg font-bold">Quote List</span>
              <motion.span
                key={quoteCount}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center h-5 w-5 rounded-full bg-primary-container text-on-primary text-[11px] font-bold"
              >
                {quoteCount}
              </motion.span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 rounded-full bg-slate-200/40 hover:bg-slate-200/80 transition-all border border-black/5 flex items-center justify-center"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-slate-900 text-[24px]">
                {isMobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </motion.div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden w-full bg-slate-50/95 backdrop-blur-3xl border-b border-black/5 overflow-hidden absolute top-full left-0 shadow-[0_20px_40px_rgba(5,19,44,0.1)]"
            >
              <div className="flex flex-col py-4 px-margin gap-4 max-w-[1440px] mx-auto">
                <form action={routes.products} method="GET" className="w-full">
                  <div className="w-full flex items-center gap-space-xs px-space-md py-2.5 rounded-full bg-slate-200/50 border border-black/5">
                    <span className="material-symbols-outlined text-slate-500 text-[18px]">search</span>
                    <input
                      name="q"
                      className="w-full bg-transparent border-0 outline-none font-body-sm text-body-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                      placeholder="Search sealants, ACP, glass..."
                      type="text"
                    />
                  </div>
                </form>

                <Link
                  className="flex items-center justify-between px-space-md py-3 rounded-xl bg-secondary/10 hover:bg-secondary/20 border border-secondary/20 text-slate-900 transition-all"
                  href={routes.quote}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="font-label-lg font-bold">Quote List</span>
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary text-[12px] font-bold shadow-md">
                    {quoteCount}
                  </span>
                </Link>

                {/* Company Switcher Card in Mobile Menu */}
                <div className="rounded-2xl border border-secondary/30 bg-secondary/10 p-3.5 flex items-center justify-between gap-3 shadow-sm">
                  <div className="min-w-0">
                    <span className="inline-block font-label-spec text-[10px] font-bold uppercase tracking-wider text-secondary">
                      Current Division
                    </span>
                    <h5 className="font-headline-sm text-[16px] font-bold uppercase text-slate-900 leading-tight">
                      {companyName}
                    </h5>
                    <p className="text-[11px] text-slate-600 truncate">
                      {isIndia ? "Companies & Project Supply" : "Everyday Buyers & Counter"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      switchCompany();
                      setIsMobileMenuOpen(false);
                    }}
                    type="button"
                    className="shrink-0 rounded-full bg-slate-900 px-3.5 py-1.5 font-label-spec text-[10px] font-bold uppercase tracking-wider text-white shadow hover:bg-primary transition-colors cursor-pointer"
                  >
                    Switch
                  </button>
                </div>

                <nav className="flex flex-col gap-1 mt-1">
                  {navLinks.map((item) => {
                    const isActive = pathname === item.href || (item.href !== "/" && !item.href.startsWith("/#") && pathname?.startsWith(item.href));
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={`py-2.5 px-4 font-label-lg rounded-xl transition-colors ${
                          isActive
                            ? "font-bold text-secondary bg-primary/5"
                            : "font-semibold text-slate-700 hover:bg-primary/5 hover:text-primary"
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href={routes.gateway}
                    className="py-2.5 px-4 font-label-lg font-semibold text-slate-500 hover:text-slate-900 transition-colors flex items-center justify-between"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>Gateway (Change Company)</span>
                    <span className="material-symbols-outlined text-[16px]">tune</span>
                  </Link>
                </nav>

                <div className="mt-4 pt-4 border-t border-black/10 flex flex-col gap-3 font-label-spec text-slate-600">
                  <a href="mailto:info@beacontrade.in" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">mail</span> info@beacontrade.in
                  </a>
                  <a href="tel:+912227784090" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">call</span> +91 22 2778 4090
                  </a>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">location_on</span> Turbhe MIDC, Navi Mumbai Hub
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
