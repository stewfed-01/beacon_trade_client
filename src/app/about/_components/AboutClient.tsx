"use client";

import React from "react";
import Link from "next/link";
import { site, routes } from "@/lib/site";

const MILESTONES = [
  { year: "2004", title: "Trade Counter Founded", desc: "Started wholesale distribution of architectural silicone and glazing hardware from Navi Mumbai." },
  { year: "2012", title: "Authorized Dow & 3M Partnership", desc: "Recognized as an official master stockist for certified structural silicones and high-bond VHB tapes." },
  { year: "2018", title: "Beacon Trade India Formed", desc: "Established dedicated corporate & infrastructure projects division with BOQ estimating and façade remedial services." },
  { year: "2024+", title: "50,000+ Sq Ft Central Hub", desc: "Climate-controlled batch storage, same-day MMR logistics dispatch, and complete job-set packaging." },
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

      {/* Timeline */}
      <div className="mb-16">
        <h3 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-8 text-center">
          Our Journey
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MILESTONES.map((m) => (
            <div key={m.year} className="p-6 rounded-2xl bg-slate-100 border border-slate-200">
              <span className="font-headline-xl text-3xl font-bold text-secondary">{m.year}</span>
              <h4 className="mt-2 font-headline-sm text-base font-bold text-slate-900">{m.title}</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">{m.desc}</p>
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
