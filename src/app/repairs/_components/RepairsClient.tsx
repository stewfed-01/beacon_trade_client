"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { site, waLink } from "@/lib/site";

const REPAIR_SERVICES = [
  {
    icon: "water_drop",
    title: "Curtain Wall & Façade Leakage Sealing",
    desc: "Systematic weatherseal failure detection, degraded silicone removal, joint degreasing, and re-application of Dow Corning / McCoy high-movement weatherproofing sealants.",
    cases: "Commercial towers, IT Parks, Hotels",
  },
  {
    icon: "warning",
    title: "Structural Sealant De-bonding & Safety Audits",
    desc: "Ultrasonic / physical bite-depth inspection of structural silicone joints (SSG) in high-rise glazing. Periodic certification and remedial re-glazing.",
    cases: "Curtain walls older than 7–10 years",
  },
  {
    icon: "layers",
    title: "ACP Panel Replacement & Re-alignment",
    desc: "Damaged panel fabrication matching, sub-frame rivet checks, non-combustible core replacement, and perimeter silicone joint restoration.",
    cases: "Façade refurbishments & corporate retrofits",
  },
  {
    icon: "build",
    title: "Spider Glazing & Glass Hardware Overhaul",
    desc: "Spider arm point-fixing realignment, articulated bolt gasket replacement, heavy door closer repairs, and toughened glass panel replacement.",
    cases: "Atriums, lobbies, commercial entrances",
  },
];

export default function RepairsClient() {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    phone: "",
    buildingName: "",
    location: "",
    issueType: "Curtain Wall Leakage",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-12 border-b border-black/10 pb-8">
        <div className="flex items-center gap-2 font-label-spec text-label-spec font-bold uppercase tracking-widest text-sky-600">
          <span>Beacon Trade India</span>
          <span>•</span>
          <span>Façade Engineering &amp; Remedial Division</span>
        </div>
        <h1 className="mt-2 font-headline-xl text-[36px] sm:text-[46px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Façade Repairs, <span className="text-secondary">Restoration</span> &amp; Audits
        </h1>
        <p className="mt-3 max-w-3xl font-body-lg text-slate-600 leading-relaxed">
          Comprehensive diagnostic and remedial services for curtain walls, structural glazing, ACP cladding, and skylights across Mumbai, Navi Mumbai, Pune, and Western India.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {REPAIR_SERVICES.map((s, idx) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div>
              <div className="h-12 w-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[28px]">{s.icon}</span>
              </div>
              <h3 className="font-headline-sm text-xl font-bold uppercase text-slate-900 leading-tight">
                {s.title}
              </h3>
              <p className="mt-2.5 font-body-md text-sm text-slate-600 leading-relaxed">
                {s.desc}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-label-spec uppercase tracking-wider">Typical Scope</span>
              <span className="font-bold text-slate-800">{s.cases}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Inspection Request Form & Emergency Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-black/10 shadow-lg">
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
            Request Site Inspection &amp; Audit
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Our façade engineer will visit your site to inspect water ingress, failed sealants, or glass deflection.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-xl bg-emerald-50 border border-emerald-200 p-8 text-center">
              <span className="material-symbols-outlined text-[48px] text-emerald-600">
                task_alt
              </span>
              <h3 className="mt-3 font-headline-sm text-xl font-bold text-slate-900">
                Inspection Request Booked
              </h3>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Thank you, {formData.name}. Our project engineering manager will contact you within 2 hours to confirm your site visit for {formData.buildingName || "your property"}.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 font-label-spec text-xs font-bold uppercase tracking-wider text-white"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Contact Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Mr. Anil Mehta"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Phone / Mobile *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="e.g. +91 98200 98765"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Company / Society Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Horizon Developers"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Building / Project Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Cyber City Tower B"
                    value={formData.buildingName}
                    onChange={(e) => setFormData({ ...formData, buildingName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Site Location *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. BKC, Mumbai / Vashi, Navi Mumbai"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Primary Issue
                  </label>
                  <select
                    value={formData.issueType}
                    onChange={(e) => setFormData({ ...formData, issueType: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
                  >
                    <option>Curtain Wall Leakage &amp; Water Ingress</option>
                    <option>Structural Sealant Failure / Safety Audit</option>
                    <option>Damaged ACP Sheet Replacement</option>
                    <option>Spider Glazing / Canopy Hardware Repair</option>
                    <option>Complete Façade Restoration &amp; Cleaning</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                  Observations / Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Height of building, approx floor where leakage happens, age of building..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-full bg-slate-900 py-3.5 font-label-lg font-bold text-white shadow hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Book Site Inspection</span>
                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              </button>
            </form>
          )}
        </div>

        {/* Contact info card */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900 mb-3">
              Need Urgent Leakage Assistance?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              During heavy monsoons or emergency glass breakage, contact our Rapid Remedial Team directly:
            </p>
            <div className="flex flex-col gap-4">
              <a
                href={`tel:${site.phoneIndia.tel}`}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <span className="material-symbols-outlined text-secondary text-[24px]">call</span>
                <div>
                  <span className="block text-[11px] font-label-spec uppercase tracking-wider text-slate-500">
                    Beacon Trade India · Direct Hotline
                  </span>
                  <span className="font-bold text-slate-900">{site.phoneIndia.display}</span>
                </div>
              </a>

              <a
                href={waLink("Hello Beacon Trade India, I have an urgent façade repair / inspection enquiry.", site.whatsappIndia)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-colors"
              >
                <span className="material-symbols-outlined text-emerald-600 text-[24px]">chat</span>
                <div>
                  <span className="block text-[11px] font-label-spec uppercase tracking-wider text-emerald-700">
                    WhatsApp Façade Engineer (Beacon Trade India)
                  </span>
                  <span className="font-bold text-emerald-950">{site.whatsappIndiaDisplay}</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
