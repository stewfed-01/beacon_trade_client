"use client";

import React from "react";
import { motion } from "framer-motion";
import { sectionVariants, staggerContainer, cardVariants } from "./animations";

export default function WhyBeacon() {
  const advantages = [
    {
      icon: "warehouse",
      title: "25,000 Sq Ft Central Depot",
      desc: "Turbhe MIDC master hub stocking large-scale project reserves of structural silicone, gaskets, and heavy fasteners to eliminate site downtime.",
      sub: "Zero Lead-Time Delay",
    },
    {
      icon: "verified_user",
      title: "100% Genuine Direct Batches",
      desc: "Every drum, cartridge, and roll ships with original Manufacturer Test Certificates (MTC), expiry dates logged, and verifiable QR codes.",
      sub: "Traceable Batch Records",
    },
    {
      icon: "electric_bolt",
      title: "Same-Day Site Delivery",
      desc: "Dedicated trade vehicles dispatching multiple times daily across MMR: BKC, Lower Parel, Thane, Navi Mumbai, and JNPT industrial belt.",
      sub: "Fast Express Fleet",
    },
    {
      icon: "engineering",
      title: "Engineering Calculations",
      desc: "Structural silicone bite calculations, wind-load shear verification, and peel-adhesion testing on site substrates by experienced engineers.",
      sub: "ASTM C1401 Advisory",
    },
  ];

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={sectionVariants}
      className="w-full bg-slate-100/20 backdrop-blur-lg border-b border-black/5 py-24 relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="px-3.5 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary inline-block mb-3">
              Infrastructure Advantage
            </span>
            <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
              Why Contractors Build with Beacon
            </h2>
          </div>
          <p className="font-body-md text-body-md text-slate-600 max-w-sm">
            Navi Mumbai’s strategic physical hub eliminates site stalling and material delays on high-stake commercial deadlines.
          </p>
        </div>

        <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {advantages.map((item, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              className="p-6 rounded-[18px] bg-slate-50/40 backdrop-blur-2xl border border-black/10 shadow-xl hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-bold">{item.title}</h3>
                <p className="font-body-sm text-body-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <div className="pt-6 font-label-spec text-label-spec text-secondary uppercase tracking-wider flex items-center gap-1">
                <span>{item.sub}</span>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
