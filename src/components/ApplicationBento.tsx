"use client";

import React from "react";
import { motion } from "framer-motion";
import { sectionVariants, staggerContainer, cardVariants } from "./animations";
import { useQuote } from "./QuoteContext";

export default function ApplicationBento() {
  const { addToQuote } = useQuote();

  const additionalScopes = [
    {
      scope: "03",
      scopeName: "Weatherproof",
      title: "Windows & Doors Hardware",
      desc: "High-cycle casement friction stays, precision multi-point locking rods, and EPDM gaskets for airtight seal.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbW7ebz3MwMOc7K62uyv0QjU_0TzUHJynpWLRTJDUQr8t-qTB_uq0Ykw8cthkvFbL_qTIyd25fwqIjfs-eUScWpP9K0b1pz2wfIfmZUlm_ONcwl5yvS2lYM2aFsumP1kgWZLOHRR7B6PJ9D1sLbDWs4AUJF76PRzsZivMsQnh9X0enPoG19KlK68LcIICEsH2B3ZG_S3nQYobma1D4B9IYfUxp-ZHB7SoHsMJUrODH9OEb9JpD16P1",
      qTitle: "Bundle: Window Hardware Pack",
      qDesc: "Friction Stays + Multi-point locks + EPDM",
    },
    {
      scope: "04",
      scopeName: "Interior Architecture",
      title: "Frameless Glass & Partitions",
      desc: "Patch fittings, 150kg rated floor springs, spider fittings, and acoustic glazing channels for commercial cabins.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBTUJ5K3njK4aemrDJtN52KCuHT52L94nyTrBxgxjr4MOWYYTgc_YIc78RDrGrfLvw5Ku0Wg7LY49LH6RmXAA75PT3L1bhSjKQuL42ZkhTeQUcRMU0JaG41OBLUAWVlele7HgqKZ-U9SeZjWCL-maZ8bWX2njmIL7m4mNzq3bqcsBxYZtDblMdmQFzA5Fl3KBru4LQevoAJkO6R6Wes9kQhqs82pCTM0_J_dDy_4f74jYqusnVPTjUu",
      qTitle: "Bundle: Glass Partition Pack",
      qDesc: "Patch Fittings + Hydraulic Floor Springs",
    },
    {
      scope: "05",
      scopeName: "Industrial Sheds",
      title: "Industrial & Polycarbonate Roofing",
      desc: "Corrosion-resistant self-drilling fasteners, EPDM bonded vulcanized washers, and high-expansion weatherseals.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7jX2FhsdfptOUlDS2ZBNzF-Um24uliVScBNhgbpojWNhYm6W7IaHI-OaXOGUQ9OoDf3f4_6pxu0C4fqAwmv-QVPvSeE0aKQ0pBzdnMbU3vqV7TZM8vT4HUumiqan8wpEPH076H4TAgAwzxU98kjORNfbhK1Xnr_rImH8TNKW74Hegw_5KUQIp9eTutTdpGR5wmlHySo2uo8Ooi7WDQYZ4BVJslK9XlY_Az6SWGh58KMFLPsS66BbS",
      qTitle: "Bundle: Industrial Roofing Fasteners",
      qDesc: "Self-drilling screws + EPDM bonded washers",
    },
  ];

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={sectionVariants}
      className="w-full bg-slate-100/20 backdrop-blur-xl border-b border-black/5 py-24 relative overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#aec6ff_1px,transparent_1px),linear-gradient(to_bottom,#aec6ff_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
      <div className="max-w-[1440px] mx-auto px-margin relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-3">
              <span>Project-Centric Logistics</span>
            </div>
            <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
              Start with the Job, <br className="hidden sm:inline" />
              <span className="text-secondary">Not the Catalogue.</span>
            </h2>
          </div>
          <p className="font-body-md text-body-md text-slate-600 max-w-md">
            Curated job-site packs engineered to match complete trade
            specifications. Pick your installation scope and stage all
            compatible components instantly.
          </p>
        </div>

        <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter">
          {/* Tile 1: Scope 01 */}
          <motion.div
            variants={cardVariants}
            className="lg:col-span-7 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 lg:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all"
          >
            <div className="flex flex-col space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                  Scope: 01
                </span>
                <span className="font-label-spec text-label-spec text-slate-500 uppercase tracking-wider">
                  IS 2553 Compliant Bundle
                </span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold">
                Structural Glazing Assemblies
              </h3>
              <p className="font-body-md text-body-md text-slate-600 max-w-lg">
                Engineered high-movement bonding for unitized curtain walls,
                structural silicone sealant bites, and glass fins.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "DOWSIL™ 995 Structural Sealant",
                  "3M™ VHB™ Glazing Tape",
                  "EPDM Structural Spacers",
                  "Neoprene Setting Blocks",
                  "Aluminium Cleats & Brackets",
                ].map((chip) => (
                  <span
                    key={chip}
                    className="px-3 py-1.5 rounded-full bg-slate-100/60 border border-black/5 font-label-md text-label-md text-slate-900"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-6 pt-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-7 rounded-[14px] overflow-hidden aspect-[16/9] relative">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  alt="Unitized Glazing Line"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBdmU1vk2-5J9pNrAXimi37i9Xmumt4J-qPAxOQh96o_tT9_SnEzLPIqQZE2xopcHswFCWgcLaYJDA5iuNDodbN_Yae5dEDGiFIPpdQjeE35zP52EetPSEyJvwGVowVagCtm8Yu5F_2iJwp9ykxiL7Vtgl3SLWuu1grLJvArORJKacUg0V9a0haFWMR5TuKN1aiNkSzxIAuoaIG7do9NRbj90yOVKOg4zrwGPoIkQ4RFcI7vHoEGSt0"
                />
              </div>
              <div className="sm:col-span-5 flex flex-col justify-end gap-3">
                <div className="text-xs text-slate-600 font-label-spec">
                  EST. DISPATCH TIME: <span className="text-secondary font-bold">TODAY 4:00 PM</span>
                </div>
                <button
                  className="w-full py-3 px-5 rounded-full bg-secondary hover:bg-secondary-fixed text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  onClick={() => addToQuote("Bundle: Structural Glazing Pack", "DOWSIL 995 + 3M VHB + Spacers")}
                >
                  <span className="material-symbols-outlined text-[18px]">playlist_add</span>
                  <span>Add Set to Quote</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Tile 2: Scope 02 */}
          <motion.div
            variants={cardVariants}
            className="lg:col-span-5 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 lg:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                  Scope: 02
                </span>
                <span className="font-label-spec text-label-spec text-slate-500 uppercase">
                  Fire-Retardant FR-Grade
                </span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold">
                ACP Cladding Systems
              </h3>
              <p className="font-body-sm text-body-sm text-slate-600">
                Full installation package for external ventilated facades,
                soffits, and architectural canopies.
              </p>
              <div className="rounded-[14px] overflow-hidden aspect-[2/1] relative">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  alt="Subframe Cladding"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA0Ndk1nd5uHCUqLdzbJ7r7BSV0DlmcLWyNQgTugs__rzzlFwOk4qPznnIwPbeNh_veHlaQRUpS2R8xtBEsgHJ3x_zDJ-hp9-MAh7jhIbTFqtFrCwJBita80zsrb3QhWGn6XEOYKyFYqOuOsdJsj-FIfq7kqO0_0KkHGC-k48C-U5am2jQaN2xMZnFgSwRPphgu8iBThfWTGctl3zb8JaXGpU7mpsJvhmorjhthnEqi8vaBd8KbpRZc"
                />
              </div>
              <div className="text-xs text-slate-600">
                Includes: Alstrong/Timex FR Sheets, SS Rivets, Non-Staining Weatherseal, Concrete Anchors.
              </div>
            </div>
            <div className="mt-6 pt-4">
              <button
                className="w-full py-3 px-5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg font-semibold transition-all flex items-center justify-center gap-2"
                onClick={() => addToQuote("Bundle: ACP Cladding System", "Sheets + SS Rivets + Neutral Weatherseal")}
              >
                <span className="material-symbols-outlined text-secondary text-[18px]">add_circle</span>
                <span>Add Set to Quote</span>
              </button>
            </div>
          </motion.div>

          {/* Additional Scopes: 03, 04, 05 */}
          {additionalScopes.map((item, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              className="lg:col-span-4 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 flex flex-col justify-between shadow-xl group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                    Scope: {item.scope}
                  </span>
                  <span className="font-label-spec text-label-spec text-slate-500 uppercase">
                    {item.scopeName}
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                  {item.title}
                </h3>
                <p className="font-body-sm text-body-sm text-slate-600">
                  {item.desc}
                </p>
                <div className="rounded-[14px] overflow-hidden aspect-[16/9] relative">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={item.title}
                    src={item.img}
                  />
                </div>
              </div>
              <div className="mt-6">
                <button
                  className="w-full py-3 px-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center justify-center gap-2"
                  onClick={() => addToQuote(item.qTitle, item.qDesc)}
                >
                  <span className="material-symbols-outlined text-secondary text-[18px]">add_circle</span>
                  <span>Add Set to Quote</span>
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
