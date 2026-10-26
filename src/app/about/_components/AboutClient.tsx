"use client";

import React from "react";
import Link from "next/link";
import { site, routes } from "@/lib/site";

const CORE_STRENGTHS = [
  {
    icon: "history_edu",
    badge: "20+ Years",
    title: "Industry Experience",
    desc: "Over two decades of hands-on expertise in architectural glazing, structural silicones, cladding materials, and building envelope restoration.",
  },
  {
    icon: "verified_user",
    badge: "Genuine Brands",
    title: "Trusted Stockist",
    desc: "Trusted distributor and stockist for globally recognized architectural materials and proprietary brands including TapeSun and HardThread.",
  },
  {
    icon: "warehouse",
    badge: "Navi Mumbai Hub",
    title: "Turbhe MIDC Depot",
    desc: "Dedicated trade counter and central warehousing facility in Turbhe MIDC for instant counter pickup, batch inspection, and contractor collections.",
  },
  {
    icon: "local_shipping",
    badge: "Prompt Logistics",
    title: "Fast MMR Dispatch",
    desc: "Reliable distribution network delivering across Mumbai, Navi Mumbai, and Thane (MMR) for urgent site requirements and scheduled bulk orders.",
  },
];

export default function AboutClient() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-12 border-b border-black/10 pb-8 text-center max-w-3xl mx-auto">
        <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          Two Decades of Engineering Excellence
        </span>
        <h1 className="mt-3 font-headline-xl text-[38px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Where Quality <span className="text-secondary">Beckons</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed">
          Beacon Trade and Beacon Trade India form Navi Mumbai’s most trusted supply corridor for architectural glazing, curtain wall systems, silicone sealants, and building envelope restoration.
        </p>
      </div>

      {/* Two Divisions Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="p-8 rounded-3xl bg-white border border-black/10 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-block rounded-full bg-amber-100 px-3 py-1 font-label-spec text-xs font-bold uppercase tracking-wider text-amber-800 mb-4">
              Division 01 • Everyday Buyers
            </div>
            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
              Beacon Trade
            </h2>
            <p className="mt-3 font-body-md text-slate-600 text-sm leading-relaxed">
              Serving local fabricators, aluminium workshops, glass contractors, and retail shops. With transparent stock availability, wholesale counter pricing, and counter pickup in Turbhe MIDC.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-black/5">
            <Link
              href={routes.trade}
              className="inline-flex items-center gap-1.5 font-label-spec text-xs font-bold uppercase tracking-wider text-secondary hover:underline"
            >
              <span>Visit Everyday Buyers Portal</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-black/10 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-block rounded-full bg-sky-100 px-3 py-1 font-label-spec text-xs font-bold uppercase tracking-wider text-sky-800 mb-4">
              Division 02 • Corporate &amp; Projects
            </div>
            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
              Beacon Trade India
            </h2>
            <p className="mt-3 font-body-md text-slate-600 text-sm leading-relaxed">
              Specialized infrastructure supply partner catering to developers, façade fabricators, EPC contractors, and high-rise commercial towers. Offering BOQ estimating, batch-matched job sets, and façade water-leakage inspection.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-black/5">
            <Link
              href={routes.india}
              className="inline-flex items-center gap-1.5 font-label-spec text-xs font-bold uppercase tracking-wider text-sky-600 hover:underline"
            >
              <span>Visit Corporate &amp; Projects Portal</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Core Strengths */}
      <div className="mb-16">
        <div className="mb-8 text-center">
          <span className="font-label-spec text-xs font-bold uppercase tracking-widest text-secondary">
            Built on Reliability
          </span>
          <h3 className="mt-1 font-headline-sm text-2xl sm:text-3xl font-bold uppercase text-slate-900">
            Core Strengths &amp; Capabilities
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {CORE_STRENGTHS.map((s) => (
            <div
              key={s.title}
              className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-secondary/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="material-symbols-outlined text-[32px] text-primary">
                    {s.icon}
                  </span>
                  <span className="rounded-full bg-secondary/15 px-2.5 py-0.5 font-label-spec text-[10px] font-bold uppercase tracking-wider text-slate-800">
                    {s.badge}
                  </span>
                </div>
                <h4 className="font-headline-sm text-base font-bold uppercase text-slate-900">
                  {s.title}
                </h4>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Facilities & Address */}
      <div className="p-8 rounded-3xl bg-[#0b1a36] text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="font-label-spec text-xs uppercase tracking-widest text-secondary font-bold">
            Central Dispatch Hub
          </span>
          <h3 className="font-headline-sm text-2xl font-bold uppercase mt-1">
            Turbhe MIDC, Navi Mumbai
          </h3>
          <p className="mt-2 text-sm text-white/70 max-w-xl">
            {site.address}
          </p>
        </div>
        <div className="shrink-0 flex gap-4">
          <Link
            href={routes.contact}
            className="rounded-full bg-secondary px-6 py-3 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all"
          >
            Contact &amp; Directions
          </Link>
        </div>
      </div>
    </div>
  );
}
