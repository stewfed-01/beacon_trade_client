"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuote } from "./QuoteContext";
import { useCompany } from "./CompanyContext";
import { site, routes, waLink } from "@/lib/site";

const TRADE_NAV_LINKS = [
  { label: "Products", href: routes.products },
  { label: "Brands", href: routes.brands },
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
  const {
    isIndia,
    companyName,
    companySubtitle,
    homeHref,
    switchCompany,
    phone,
    whatsapp,
    whatsappDisplay,
    getWaLink,
    otherCompany,
  } = useCompany();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Dynamic Top Strip Popover Modals
  const [activeTopModal, setActiveTopModal] = useState<"email" | "phone" | "location" | null>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  // Close modal when pressing Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveTopModal(null);
    };
    if (activeTopModal) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTopModal]);

  // Copy helper with 2.5s visual feedback
  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItem(key);
      setTimeout(() => setCopiedItem(null), 2500);
    } catch (err) {
      console.error("Failed to copy to clipboard:", err);
    }
  };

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

          {/* Contact Details Trigger Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 font-label-spec tracking-wider shrink-0 justify-end flex-nowrap">
            {/* Email Trigger */}
            <button
              type="button"
              onClick={() => setActiveTopModal(activeTopModal === "email" ? null : "email")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg transition-all shrink-0 cursor-pointer ${
                activeTopModal === "email"
                  ? "bg-white/25 text-secondary shadow-xs font-bold"
                  : "text-white/90 hover:text-secondary hover:bg-white/10"
              }`}
              title="Click for official email channels"
              aria-expanded={activeTopModal === "email"}
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px]">mail</span>
              <span className="hidden md:inline">info@beacontrade.in</span>
              <span className="material-symbols-outlined text-[12px] opacity-70">
                {activeTopModal === "email" ? "expand_less" : "expand_more"}
              </span>
            </button>

            {/* Phone Trigger */}
            <button
              type="button"
              onClick={() => setActiveTopModal(activeTopModal === "phone" ? null : "phone")}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-lg transition-all shrink-0 font-mono font-medium cursor-pointer ${
                activeTopModal === "phone"
                  ? "bg-white/25 text-secondary shadow-xs font-bold"
                  : "text-white hover:text-secondary hover:bg-white/10"
              }`}
              title={`Click for direct phone & WhatsApp desk (${companyName}: ${phone.display})`}
              aria-expanded={activeTopModal === "phone"}
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px] text-secondary">call</span>
              <span className="hidden sm:inline font-bold">{phone.display}</span>
              <span className="sm:hidden text-[9px] font-bold">{phone.display}</span>
              <span className="material-symbols-outlined text-[12px] opacity-70">
                {activeTopModal === "phone" ? "expand_less" : "expand_more"}
              </span>
            </button>

            {/* Location Trigger */}
            <button
              type="button"
              onClick={() => setActiveTopModal(activeTopModal === "location" ? null : "location")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg transition-all shrink-0 cursor-pointer ${
                activeTopModal === "location"
                  ? "bg-white/25 text-secondary shadow-xs font-bold"
                  : "text-white/85 hover:text-secondary hover:bg-white/10"
              }`}
              title="Click for warehouse address & Google Maps"
              aria-expanded={activeTopModal === "location"}
            >
              <span className="material-symbols-outlined text-[13px] sm:text-[14px] text-slate-300">location_on</span>
              <span className="hidden xl:inline">Turbhe MIDC, Navi Mumbai</span>
              <span className="hidden md:inline xl:hidden">Navi Mumbai</span>
              <span className="material-symbols-outlined text-[12px] opacity-70">
                {activeTopModal === "location" ? "expand_less" : "expand_more"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Top Popover Modals */}
      <AnimatePresence>
        {activeTopModal && (
          <div className="fixed inset-0 z-50 pointer-events-none flex items-start justify-end p-2.5 sm:p-4 pt-10 sm:pt-12">
            {/* Click-outside Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveTopModal(null)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs pointer-events-auto cursor-pointer"
              aria-hidden="true"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[calc(100vw-1.25rem)] max-w-sm sm:max-w-md bg-slate-950/95 backdrop-blur-2xl text-white rounded-3xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-5 sm:p-6 pointer-events-auto overflow-hidden mr-0 sm:mr-4 md:mr-10"
            >
              {/* Top Accent Gradient Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-secondary via-blue-400 to-emerald-400" />

              {/* Close Button */}
              <button
                onClick={() => setActiveTopModal(null)}
                className="absolute top-4 right-4 h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close popup"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>

              {/* 1. EMAIL MODAL */}
              {activeTopModal === "email" && (
                <div>
                  <div className="flex items-center gap-3 mb-4 pr-6">
                    <div className="h-10 w-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
                      <span className="material-symbols-outlined text-[20px]">mail</span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-sm sm:text-base font-bold uppercase text-white tracking-wide">
                        Official Email Desks
                      </h4>
                      <p className="text-[11px] text-slate-400">Direct channels for sales, RFQs, and support</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 mb-5">
                    {/* Primary Email */}
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">
                          General Inquiries &amp; Catalogues
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Mon-Sat
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs sm:text-sm font-bold text-white selection:bg-secondary">
                          {site.email}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(site.email, "primary_email")}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <span className="material-symbols-outlined text-[13px]">
                            {copiedItem === "primary_email" ? "check" : "content_copy"}
                          </span>
                          <span>{copiedItem === "primary_email" ? "Copied!" : "Copy"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Secondary Email (Sales / RFQ) */}
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">
                          RFQ Quotes &amp; Purchase Orders
                        </span>
                        <span className="text-[10px] font-mono text-secondary font-bold">Fast Response</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs sm:text-sm font-bold text-white selection:bg-secondary">
                          sales@beacontrade.in
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy("sales@beacontrade.in", "sales_email")}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <span className="material-symbols-outlined text-[13px]">
                            {copiedItem === "sales_email" ? "check" : "content_copy"}
                          </span>
                          <span>{copiedItem === "sales_email" ? "Copied!" : "Copy"}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${site.email}?subject=Inquiry%20from%20Beacon%20Trade%20Website`}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-secondary hover:bg-secondary-fixed-dim text-slate-950 text-xs font-label-spec font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">send</span>
                      <span>Send Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(`${site.email}, sales@beacontrade.in`, "both_emails")}
                      className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      {copiedItem === "both_emails" ? "Copied All!" : "Copy All"}
                    </button>
                  </div>
                </div>
              )}

              {/* 2. PHONE MODAL */}
              {activeTopModal === "phone" && (
                <div>
                  <div className="flex items-center gap-3 mb-4 pr-6">
                    <div className="h-10 w-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                      <span className="material-symbols-outlined text-[20px]">call</span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-sm sm:text-base font-bold uppercase text-white tracking-wide">
                        {companyName} Desk
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {isIndia ? "Corporate projects, tenders & architectural specs" : "Trade counter pickups & daily contractor dispatch"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 mb-5">
                    {/* Active Company Direct Line */}
                    <div className="p-3 rounded-2xl bg-white/10 border border-secondary/40 shadow-xs transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-mono font-bold text-secondary flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse" />
                          {companyName} · Direct Line
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          Active Desk
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm sm:text-base font-bold text-white tracking-wider">
                          {phone.display}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={phone.tel}
                            className="px-2.5 py-1 rounded-lg bg-secondary text-slate-950 text-[11px] font-bold hover:bg-amber-400 transition-colors flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[13px]">call</span>
                            Call
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(phone.display, "active_phone")}
                            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {copiedItem === "active_phone" ? "check" : "content_copy"}
                            </span>
                            <span>{copiedItem === "active_phone" ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Active Company WhatsApp */}
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">
                          {companyName} WhatsApp Desk
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">Fast Quotes</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm sm:text-base font-bold text-emerald-400 tracking-wider">
                          {whatsappDisplay}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={getWaLink(`Hello ${companyName}, I would like to inquire about materials and pricing.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[13px]">chat</span>
                            Chat
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(whatsappDisplay, "whatsapp")}
                            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {copiedItem === "whatsapp" ? "check" : "content_copy"}
                            </span>
                            <span>{copiedItem === "whatsapp" ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Sister Company Direct Line */}
                    <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-mono text-slate-400 block">
                          {otherCompany.name} ({otherCompany.side === "india" ? "Projects" : "Trade Counter"})
                        </span>
                        <span className="font-mono text-xs font-semibold text-white">
                          {otherCompany.phone.display}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={otherCompany.phone.tel}
                          className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1"
                          title={`Call ${otherCompany.name}`}
                        >
                          <span className="material-symbols-outlined text-[12px]">call</span>
                          Call
                        </a>
                        <a
                          href={waLink(`Hello ${otherCompany.name}, I have an inquiry.`, otherCompany.whatsapp)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-[11px] font-bold flex items-center gap-1"
                          title={`WhatsApp ${otherCompany.name}`}
                        >
                          <span className="material-symbols-outlined text-[12px]">chat</span>
                          WA
                        </a>
                      </div>
                    </div>

                    {/* Hours */}
                    <div className="p-2 rounded-xl bg-white/[0.04] text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between font-mono">
                      <span>Mon – Fri: 08:30 – 19:30</span>
                      <span>Sat: 09:00 – 17:00 IST</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={phone.tel}
                      className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-label-spec font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">call</span>
                      <span>Call {companyName.split(" ")[0]}</span>
                    </a>
                    <a
                      href={getWaLink(`Hello ${companyName}, I am looking for product consultation and quotes.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-label-spec font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>WhatsApp Now</span>
                    </a>
                  </div>
                </div>
              )}

              {/* 3. LOCATION MODAL */}
              {activeTopModal === "location" && (
                <div>
                  <div className="flex items-center gap-3 mb-4 pr-6">
                    <div className="h-10 w-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                      <span className="material-symbols-outlined text-[20px]">location_on</span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-sm sm:text-base font-bold uppercase text-white tracking-wide">
                        Warehouse &amp; Dispatch Hub
                      </h4>
                      <p className="text-[11px] text-slate-400">Navi Mumbai Central Distribution Centre</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 mb-5">
                    {/* Address Box */}
                    <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                        Physical Distribution Hub
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                        {site.address}
                      </p>
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>Landmark: Near Turbhe Naka</span>
                        <span className="text-emerald-400 font-bold">Daily Dispatch</span>
                      </div>
                    </div>

                    {/* Coverage pill */}
                    <div className="p-2.5 rounded-xl bg-white/[0.04] text-[11px] text-slate-300 flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-secondary shrink-0">local_shipping</span>
                      <span className="text-[11px] leading-snug">Same-day delivery across Mumbai, Navi Mumbai, Thane &amp; Pune</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        "Beacon Trade " + site.address
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-secondary hover:bg-secondary-fixed-dim text-slate-950 text-xs font-label-spec font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">map</span>
                      <span>Open in Maps</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(site.address, "address")}
                      className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {copiedItem === "address" ? "check" : "content_copy"}
                      </span>
                      <span>{copiedItem === "address" ? "Copied!" : "Copy Address"}</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
                  <a href={phone.tel} className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-secondary">call</span>
                    <span>{companyName}: <strong className="font-mono text-slate-900">{phone.display}</strong></span>
                  </a>
                  <a
                    href={getWaLink(`Hello ${companyName}, I have a quick inquiry.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-emerald-600 font-bold"
                  >
                    <span className="material-symbols-outlined text-[16px]">chat</span> WhatsApp: {whatsappDisplay}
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
