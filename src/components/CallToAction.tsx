"use client";

import React from "react";
import { motion } from "framer-motion";
import { sectionVariants } from "./animations";
import { site, waLink } from "@/lib/site";

import { useCompany } from "./CompanyContext";

export default function CallToAction() {
  const { companyName, phone, whatsappDisplay, getWaLink } = useCompany();

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={sectionVariants}
      className="w-full py-24 bg-gradient-to-b from-surface-container-lowest/40 to-background/60 backdrop-blur-xl relative overflow-hidden"
    >
      <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-secondary/10 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="max-w-[1440px] mx-auto px-margin relative z-10">
        <div className="bg-slate-50/60 backdrop-blur-2xl border border-black/10 rounded-[26px] p-8 lg:p-14 shadow-2xl relative overflow-hidden">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-secondary">
              <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
              <span>2-Hour Estimation Guarantee</span>
            </div>

            <h2 className="font-headline-xl text-headline-xl lg:text-[60px] lg:leading-[64px] text-slate-900 uppercase font-bold tracking-tight">
              Ready with your bill of quantities? <br />
              <span className="text-secondary">We will price it in 2 hours.</span>
            </h2>

            <p className="font-body-lg text-body-lg text-slate-600 leading-relaxed">
              Upload your project schedule, send line items on WhatsApp, or speak directly with our senior hardware estimator. We provide volume tier pricing and scheduled site delivery trucks.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                className="relative group overflow-hidden px-8 py-4 rounded-full bg-secondary/90 backdrop-blur-md border border-secondary hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-[0_4px_24px_rgba(255,186,60,0.4)] transition-all flex items-center gap-2"
                href="mailto:desk@beacontrade.in?subject=BOQ%20Estimation%20Request"
              >
                <span className="relative z-10">Upload BOQ / Request Quote</span>
                <span className="material-symbols-outlined text-[18px] relative z-10 group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </a>

              <a
                className="px-7 py-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2"
                href={getWaLink(`Hello ${companyName} team, I have a BOQ / estimation request.`)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-emerald-600 text-[20px]">chat</span>
                <span>WhatsApp: {whatsappDisplay}</span>
              </a>

              <a
                className="px-6 py-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2"
                href={phone.tel}
              >
                <span className="material-symbols-outlined text-secondary text-[20px]">call</span>
                <span>Call: {phone.display}</span>
              </a>
            </div>

            <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 font-label-spec text-label-spec text-slate-600 uppercase tracking-wider">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-sm">schedule</span>
                <span>Mon - Sat: 8:30am - 7:30pm</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-sm">local_shipping</span>
                <span>Navi Mumbai, Mumbai, Thane</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-sm">credit_card</span>
                <span>Trade Credit Lines Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
