"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { sectionVariants, staggerContainer, cardVariants } from "./animations";
import { useQuote } from "./QuoteContext";

const SPEC_DATABASE = {
  "Glass-to-Aluminium": {
    title: "DOWSIL™ 995 Structural Silicone",
    desc: "High-modulus architectural silicone elastomer specifically designed for structural glass bonding to bare or anodized aluminium facade sections under high wind pressures.",
    std: "ASTM C1184 / IS 2553 Class 1",
    primer: "Dow 1200 OS primer (for unanodized metal)",
    stock: "4,200 sausages available in Turbhe MIDC",
  },
  "Glass-to-Glass": {
    title: "DOWSIL™ 888 Silicone / Glass Fin Seal",
    desc: "Crystal optical clarity silicone or high-modulus neutral cure adhesive ideal for point-fixed glass fin butt joints and total vision system (TVS) portals.",
    std: "ASTM C920 Class 50",
    primer: "None required on polished glass edges",
    stock: "1,850 tubes in stock",
  },
  "ACP-to-Masonry": {
    title: "DOWSIL™ 789 Weatherproofing Sealant",
    desc: "One-part neutral cure silicone sealant delivering unyielding adhesion to porous masonry, precast concrete, and polyester/PVDF coated composite panels.",
    std: "ASTM C920 Type S / Grade NS / Class 50",
    primer: "Optional Dow Primer P for porous concrete",
    stock: "6,400 sausages in stock",
  },
  "Stone-Marble": {
    title: "DOWSIL™ 791 / 991 Non-Staining Sealant",
    desc: "Formulated with zero plasticizer bleeding to eliminate fluid streaks and aesthetic discoloration on Italian marble, travertine, and granite facade claddings.",
    std: "ASTM C1248 Non-Staining Certified",
    primer: "Porosity dependent test recommended",
    stock: "2,900 sausages in stock",
  },
  "Expansion-Joints": {
    title: "Soudal Soudaflex 40 FC / DOWSIL 790",
    desc: "Ultra-low modulus silicone sealant accommodating extreme structural movement (+100% / -50%) without cohesive failure or substrate tear.",
    std: "ISO 11600 Class 25LM",
    primer: "Closed-cell PE backer rod required",
    stock: "3,100 units in stock",
  },
  "Fire-Compartment": {
    title: "Hilti CP 606 / BOSS® 350 Firestop",
    desc: "Intumescent fire-rated acrylic and neutral silicone sealant tested up to 4 hours fire barrier protection for floor slab edge perimeter gaps.",
    std: "UL 2079 / BS 476 Part 20",
    primer: "Mineral wool insulation backer required",
    stock: "980 cartridges in stock",
  },
};

export default function SealantSpecifier() {
  const { addToQuote, simulateToast } = useQuote();

  const [specState, setSpecState] = useState({
    step1: "Glass-to-Aluminium",
    step2: "High-Rise-Windload",
    step3: "Fast-Structural",
  });

  const selectSpec = (stepNum: number, key: string) => {
    setSpecState((prev) => ({
      ...prev,
      [`step${stepNum}`]: key,
    }));
  };

  const activeSpec =
    SPEC_DATABASE[specState.step1 as keyof typeof SPEC_DATABASE] ||
    SPEC_DATABASE["Glass-to-Aluminium"];

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={sectionVariants}
      className="w-full py-24 relative overflow-hidden bg-slate-50/30 backdrop-blur-lg border-y border-black/5"
    >
      <div className="absolute inset-0 z-0">
        <img
          className="w-full h-full object-cover opacity-10"
          alt="Geometric atrium skylight"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCpk6LWNiZ1dXIxXS5UfrPYCWcNiEbWVQTAbv8YmPBjSXhAjNTEZK365hY0eBF1VLY7DmsP70BL3XqbmMP_zd1sazVZfD1S6ZrpG__mUIhqtHr2WGvm5ap1GHT2002Ez_qCDD7C7aWFiYwONIb8rVFsyVuH7wx2re0Pfr6rIzGjC_wtK4dhowJIWHQ7voiC49wILe_GU8ZjnaTqcBVUrPZRTLqnW2I8sXy99XZczbleKMblRglZgrqj"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-surface-container-lowest/50 via-background/80 to-surface-container-lowest/50 backdrop-blur-sm"></div>
      </div>

      <div className="max-w-[1440px] mx-auto px-margin relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="px-4 py-1.5 rounded-full bg-slate-100/60 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary inline-block mb-3">
            Interactive Engineering Selector
          </span>
          <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
            Which Sealant Do I Need?
          </h2>
          <p className="font-body-md text-body-md text-slate-600 mt-2">
            Pick your joint conditions in 3 steps to isolate the compliant silicone specification with ASTM and IS cross-certification.
          </p>
        </div>

        <div className="bg-slate-100/40 backdrop-blur-2xl border border-black/10 rounded-[22px] p-6 lg:p-10 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* Step 1 */}
              <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                <div className="flex items-center gap-2 mb-3">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">
                    1
                  </span>
                  <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">
                    Select Substrates &amp; Bonding Faces
                  </h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { key: "Glass-to-Aluminium", label: "Glass to Aluminium", sub: "Unitized or stick curtain wall" },
                    { key: "Glass-to-Glass", label: "Glass to Glass", sub: "Fin glazing & butt joints" },
                    { key: "ACP-to-Masonry", label: "ACP to Masonry", sub: "Perimeter flashing joint" },
                    { key: "Stone-Marble", label: "Stone & Marble", sub: "Non-staining natural granite" },
                    { key: "Expansion-Joints", label: "Expansion Joints", sub: "High movement ±50% exterior" },
                    { key: "Fire-Compartment", label: "Fire-Rated Gap", sub: "Up to 4-hour intumescent" },
                  ].map((opt) => (
                    <motion.button
                      variants={cardVariants}
                      key={opt.key}
                      className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${
                        specState.step1 === opt.key
                          ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]"
                          : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                      }`}
                      onClick={() => selectSpec(1, opt.key)}
                    >
                      <div className={`font-bold text-sm ${specState.step1 === opt.key ? "text-secondary" : ""}`}>
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-slate-600">{opt.sub}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Step 2 */}
              <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                <div className="flex items-center gap-2 mb-3">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">
                    2
                  </span>
                  <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">
                    Location &amp; Exposure Level
                  </h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { key: "High-Rise-Windload", label: "Exterior High Windload", sub: "Zone 3/4 coastal Mumbai gust" },
                    { key: "Interior-Cleanroom", label: "Interior Cleanroom", sub: "Low VOC / pharma grade" },
                    { key: "Wet-Sanitary", label: "Wet & Sanitary Area", sub: "Anti-fungal mildew resistant" },
                  ].map((opt) => (
                    <motion.button
                      variants={cardVariants}
                      key={opt.key}
                      className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${
                        specState.step2 === opt.key
                          ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]"
                          : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                      }`}
                      onClick={() => selectSpec(2, opt.key)}
                    >
                      <div className={`font-bold text-sm ${specState.step2 === opt.key ? "text-secondary" : ""}`}>
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-slate-600">{opt.sub}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Step 3 */}
              <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                <div className="flex items-center gap-2 mb-3">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">
                    3
                  </span>
                  <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">
                    Movement &amp; Cure Requirements
                  </h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { key: "Fast-Structural", label: "High Structural Tensile", sub: "High bite load resistance" },
                    { key: "High-Movement", label: "Extreme Joint Movement", sub: "Low modulus ±50% flexibility" },
                    { key: "Non-Staining", label: "Neutral Non-Staining", sub: "Zero fluid streaking on stone" },
                  ].map((opt) => (
                    <motion.button
                      variants={cardVariants}
                      key={opt.key}
                      className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${
                        specState.step3 === opt.key
                          ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]"
                          : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                      }`}
                      onClick={() => selectSpec(3, opt.key)}
                    >
                      <div className={`font-bold text-sm ${specState.step3 === opt.key ? "text-secondary" : ""}`}>
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-slate-600">{opt.sub}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Spec Match Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={activeSpec.title}
              className="lg:col-span-4 bg-slate-200/60 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3">
                  <span className="font-label-spec text-label-spec text-secondary uppercase tracking-widest font-bold">
                    Engineered Match
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_8px_#ffba3c]"></span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/50 border border-black/5 mb-4">
                  <span className="font-label-spec text-[10px] text-slate-500 uppercase">Match Confidence:</span>
                  <div className="text-sm font-bold text-primary">100% Tested Substrate Compatibility</div>
                </div>
                <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                  {activeSpec.title}
                </h3>
                <p className="font-body-sm text-body-sm text-slate-600 mt-2 mb-4">{activeSpec.desc}</p>
                <div className="space-y-2 text-xs font-body-sm bg-slate-100/40 border border-black/5 p-3 rounded-xl mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Standard:</span>
                    <span className="text-slate-900 font-semibold">{activeSpec.std}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Recommended Primer:</span>
                    <span className="text-slate-900 font-semibold">{activeSpec.primer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Navi Mumbai Stock:</span>
                    <span className="text-secondary font-bold">{activeSpec.stock}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  className="w-full py-3 px-5 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                  onClick={() => addToQuote(activeSpec.title, "Recommended Engineering Spec")}
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>Add Spec to Quote List</span>
                </button>
                <button
                  className="w-full py-2 px-4 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-md text-label-md transition-all"
                  onClick={() => simulateToast("Bite Calculation Requested", "Senior engineer will reach out within 1 hour.")}
                >
                  Request Joint Bite Calculation
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
