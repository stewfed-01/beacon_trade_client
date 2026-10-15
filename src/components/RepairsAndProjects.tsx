"use client";

import React from "react";
import { motion } from "framer-motion";
import { sectionVariants, staggerContainer, cardVariants } from "./animations";
import { useQuote } from "./QuoteContext";

export default function RepairsAndProjects() {
  const { simulateToast } = useQuote();

  const landmarks = [
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4JHbdFTCOEDatxpxVTPaJEP_Q-Q4xnl7f2Fj542n5kbF1S5m_56vDyGIUS39oiIGz7FMDtUIBHEhXLWpzqZLdAiS4-lLy-sA0xG8r0AFcr1fGMRgpvBsX49gqwuvvLf1Qu7cSA8vghRAS0ua7AlIOf8H4zlVAXZ90tjcmVAAteu6q6hUF-YYoTEAvk-Mymic0co8KStnJYCMKhcrbUjmK3nNhqZCVZPrzMkDv2ixeDGtdSVs6Gwoa",
      title: "BKC FinTech Tower",
      sub: "18,000 sq m Unitized Glazing",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAYo5gEjqpNzaq-DVzrCuIqWzm6U7ggiA1uiRGF1Ak-uK05hpLcrNAPeY9qqu5WsdqBKQKofywPg7b1pEkGT4dALtrPzvnmFe7wOpz1NU-ip7dPf1CX0a-n2CtxH2A0-_CJLonXLWd6rhqeAHGxofuE8tXbgZN0sLln1xRyxWzgMjcLN7fygcfvOG_mm4xWcEaF-1uTk9i-J6NDqgpAowDS8ETWdyjCYxG5bGdW0A7SRZfXf3BCSLMN",
      title: "Airoli IT Park Phase II",
      sub: "ACP Cladding & 3M VHB Tape",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBRfr9RbnXo-zFmn-pdYn0qJseJnk9G3QEJ8h4rEDujEzWW22Ezi3WGEd7T6UE-QAcz9cjyAGJlCC1bJJk9btBlSOjVSy9gQhtgrU_npTFqiTYrgJYfDs41N5Wu_Rt1mC4RYSlv0rTXF7_R_gq2mdfR7o-nWV6HRPNCbF6PP-QkZvnTE7lVT-FAJogR0cZWfHes4Rl6juD83cKhicQAXt5MFABfAjpfv9wiTYapl4IB-6r2Ks08zVru",
      title: "Worli Commercial Hub",
      sub: "Point-Fixed Spider Glazing",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB1wbKcl802PlKNceltcmKLzQF1HqrorCD9oyCFCB20LB9Joyq2SbfhqId2hrASWJEzj8IO6r9_zk8axVgj8XXMfavwuGGEdF0UwIZqB3_ucZQboqtnwcWGGeElu6iPLu8cSSGNxLR4QgqLCBOd9F76htRHvt-F94DqthQDjK2_JVuiN1sC_zj23I_9LBSlSgAU5ipauVboJoRF7eKY-jzF9GHrhkHF3jNPKR9KfnSnS3Enipo08omv",
      title: "JNPT Corridor Port Hub",
      sub: "Industrial Roof & Heavy Fasteners",
    },
  ];

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={sectionVariants}
      className="w-full bg-slate-50/30 backdrop-blur-md py-24 relative"
    >
      <div className="max-w-[1440px] mx-auto px-margin">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          {/* Left Block: Restoration & Remedial */}
          <motion.div
            variants={cardVariants}
            className="lg:col-span-6 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[22px] p-6 lg:p-10 shadow-2xl flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-3">
                <span>Façade Maintenance &amp; Remedial</span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold tracking-tight mb-3">
                Façade Restoration &amp; Joint Waterproofing
              </h3>
              <p className="font-body-md text-body-md text-slate-600 mb-6">
                Aging curtain walls, water ingress issues, or deteriorated silicone? Beacon supplies remedial contractors with precision cut-out tools and industrial neutral-cure silicone resealing kits.
              </p>

              <div className="rounded-[18px] overflow-hidden bg-slate-50/50 border border-black/5 p-2 shadow-inner mb-6">
                <div className="grid grid-cols-2 gap-2 relative">
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <img
                      className="w-full h-full object-cover"
                      alt="Old / Degraded Joint"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI1QHHuJhsrEHXqzEWza4KnBMYb46kSigS0Htpwj3l2Oi-D-SccBs76RCNHasjeKSdcMmYWxYB5VodQwvfb8_fG_tWzoPZWhpRrBtzfte-7CaVZvlVPVn12Zk40QCY0m-Id1Qb33YWtp34HLZ7Ufp1NENnwPXBWI51HLxXHPoUHRVkjei4FssF1YM54A8usRzyDp_5k3OlGDqWl_M9a2m4y_Kg7Xhwdkmt0I4w4RVHqKqq0ylpYST6"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-error-container/80 backdrop-blur-md text-on-error font-label-spec text-[10px] uppercase font-bold">
                      Old / Degraded Joint
                    </span>
                  </div>
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <img
                      className="w-full h-full object-cover"
                      alt="Resealed with DOWSIL™"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtr3e0M_hp2uypd3S_u5KjNDgQ-yfbXIEdbF8vtj1p6KFob7ZVm_e2aLhkZWY5WDpx1P2aUS8iMYyYcVw7B8NNPvS6vBDQa4to-PUCV5XdPn-F10V5k7KG4jYt6Vuswqe5hYLLXCpvTlx1hGI1yKFb67tJqJZ74c2a14pdJulAHwOEuHqbFE_goz-59GPS2F0reMRtbP4aFDOwaGYP_zbz3uQK8p2jAghMp8SIBPgtJ5PwHi_HGBA6"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-secondary/80 backdrop-blur-md text-on-secondary font-label-spec text-[10px] uppercase font-bold">
                      Resealed with DOWSIL™
                    </span>
                  </div>
                </div>
                <p className="text-[11px] font-label-spec text-slate-600 text-center pt-2">
                  Documented site case: 14-year commercial tower refurbished in Navi Mumbai with 10-year warranty seal.
                </p>
              </div>

              <div className="space-y-2 text-xs font-body-sm text-slate-600 mb-6">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span>
                  <span>Complete old seal removal and chemical degreasing cleaners</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span>
                  <span>Open-cell backer rods and non-gassing polyethylene joints</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span>
                  <span>On-site adhesion pull-testing reports provided</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                className="px-6 py-3 rounded-full bg-secondary/90 hover:bg-secondary border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all"
                onClick={() => simulateToast("Remedial Audit Requested", "Our technical team will arrange a site audit schedule.")}
              >
                Book Site Remedial Audit
              </button>
              <a
                className="px-5 py-3 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2"
                href="tel:+912227784090"
              >
                <span className="material-symbols-outlined text-secondary text-[18px]">call</span>
                <span>Speak to Remedial Desk</span>
              </a>
            </div>
          </motion.div>

          {/* Right Block: Landmarks Gallery */}
          <motion.div variants={staggerContainer} className="lg:col-span-6 space-y-6">
            <motion.div variants={cardVariants} className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-primary">
                <span>Installed Provenance</span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold tracking-tight">
                Supplied Landmarks Across Mumbai
              </h3>
              <p className="font-body-md text-body-md text-slate-600">
                Trusted by leading facade fabricators and facade contractors for iconic headquarters, IT parks, and transit hubs across Maharashtra.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              {landmarks.map((landmark, idx) => (
                <motion.div
                  key={idx}
                  variants={cardVariants}
                  className="rounded-[18px] overflow-hidden bg-slate-50/40 border border-black/5 shadow-xl group"
                >
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                      alt={landmark.title}
                      src={landmark.img}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="font-headline-sm text-headline-sm uppercase font-bold text-slate-900">
                        {landmark.title}
                      </div>
                      <div className="text-[11px] font-label-spec text-secondary">{landmark.sub}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
