"use client";

import React from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { routes, site } from "@/lib/site";

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

export default function TradeHero() {

  return (
    <section className="relative overflow-hidden pt-6 pb-14 sm:pb-20 lg:pt-10">
      {/* Background accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] [background-size:3.5rem_3.5rem]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-[450px] w-[450px] rounded-full bg-secondary/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-20 h-[450px] w-[450px] rounded-full bg-primary/10 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-margin">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Heading and CTAs */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex flex-col space-y-6 lg:col-span-7"
          >
            {/* Division Badge */}
            <motion.div variants={rise} className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-1.5 shadow-sm backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_8px_#f59e0b]" />
                <span className="font-label-spec text-[11px] font-bold uppercase tracking-widest text-slate-900">
                  Beacon Trade · For Everyday Buyers
                </span>
              </span>
              <span className="rounded-full bg-secondary/20 px-3 py-1 font-label-spec text-[11px] font-semibold text-amber-900">
                Single Units to Bulk Lots
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              variants={rise}
              className="font-headline-xl text-[44px] font-bold uppercase leading-[46px] tracking-tight text-slate-900 sm:text-[58px] sm:leading-[60px] lg:text-[72px] lg:leading-[74px]"
            >
              Buy genuine products.{" "}
              <span className="bg-gradient-to-r from-secondary via-amber-500 to-primary bg-clip-text text-transparent">
                Direct trade rates.
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={rise}
              className="max-w-xl font-body-lg text-body-lg leading-relaxed text-slate-600"
            >
              Authorised stockist of DOWSIL™, 3M™, Enox, Fischer &amp; BOSS. Sealants, tapes, fasteners and architectural hardware for fabricators, workshops and individual jobs. See prices, add to your Quote List, and we confirm immediately.
            </motion.p>

            {/* Key benefits list */}
            <motion.ul variants={rise} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-2">
              {[
                "Full product catalogue with prices",
                "Authentic brand test certificates",
                "No minimum order: single items or cartons",
                "30-min Turbhe MIDC counter collection",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5 text-[14px] font-medium text-slate-700">
                  <span className="material-symbols-outlined text-[19px] text-secondary">check_circle</span>
                  <span>{feat}</span>
                </li>
              ))}
            </motion.ul>

            {/* Buttons */}
            <motion.div variants={rise} className="flex flex-wrap items-center gap-3 pt-4">
              <Link
                href={routes.products}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-7 font-label-lg text-label-lg font-bold text-slate-900 shadow-[0_6px_24px_rgba(245,158,11,0.4)] transition-all hover:bg-amber-400 hover:shadow-[0_8px_30px_rgba(245,158,11,0.55)] active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                <span>Browse Products</span>
              </Link>
              <Link
                href={routes.quote}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/15 bg-white/80 px-6 font-label-lg text-label-lg font-semibold text-slate-900 backdrop-blur-md transition-all hover:bg-slate-100 active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px] text-secondary">request_quote</span>
                <span>My Quote List</span>
              </Link>
              <a
                href={`tel:${site.phone.tel}`}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/10 bg-slate-200/50 px-5 font-label-lg text-label-lg font-medium text-slate-800 transition hover:bg-slate-200"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span>{site.phone.display}</span>
              </a>
            </motion.div>
          </motion.div>

          {/* Right Column: Trade feature cards & fast spec box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex flex-col gap-4 lg:col-span-5"
          >
            {/* Depot Counter Box */}
            <div className="overflow-hidden rounded-[24px] border border-black/10 bg-gradient-to-br from-primary via-[#102a63] to-[#0b1a36] p-6 text-white shadow-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <span className="font-label-spec text-[11px] font-bold uppercase tracking-widest text-secondary">
                    Trade Depot &amp; Warehouse
                  </span>
                  <h3 className="font-headline-sm text-[24px] font-bold uppercase leading-tight text-white mt-0.5">
                    Turbhe MIDC Counter
                  </h3>
                </div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-secondary">
                  <span className="material-symbols-outlined text-[26px]">storefront</span>
                </span>
              </div>

              <div className="mt-4 space-y-3 font-body-sm text-body-sm text-white/80">
                <p className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined shrink-0 text-[18px] text-secondary">location_on</span>
                  <span>{site.address}</span>
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 font-label-spec text-[11px] uppercase tracking-wider">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <span className="block text-white/50 text-[10px]">Mon – Fri</span>
                    <span className="font-bold text-white">08:30 – 19:30</span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <span className="block text-white/50 text-[10px]">Saturday</span>
                    <span className="font-bold text-white">09:00 – 17:00</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-label-spec text-[11px] uppercase tracking-wider text-secondary-fixed">
                  ⚡ Walk-ins Welcome
                </span>
                <Link
                  href="/#quick-spec-section"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-white hover:text-secondary transition-colors"
                >
                  <span>Quick Spec Lookup</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Switch to Corporate India Banner */}
            <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/80 p-4 shadow-md backdrop-blur-md">
              <div className="min-w-0 pr-3">
                <div className="font-label-spec text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Looking for project bulk supply or repairs?
                </div>
                <div className="font-headline-sm text-[18px] font-bold uppercase text-slate-900 leading-tight">
                  Beacon Trade India
                </div>
              </div>
              <Link
                href={routes.india}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 font-label-spec text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-primary shadow-sm"
              >
                <span>Switch Portal</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
