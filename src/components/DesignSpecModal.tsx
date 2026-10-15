"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sectionVariants } from "./animations";

export default function DesignSpecModal() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleModal = () => setIsOpen(!isOpen);

  const animationFeatures = [
    "1. Framer Motion Scroll Reveal: Staggered smooth fade & slide-ups on every bento grid and text section.",
    "2. Glassmorphism Architecture: Backdrop-blur combined with translucent borders and animated background gradient blobs.",
    "3. Button Shine Sweep: Diagonal translucent glint passing through the primary amber CTA on hover.",
    "4. Continuous Brand Logo Marquee: Infinite smooth hardware distributor track.",
    "5. Bento Spotlight Glow: Interactive cards activating warm amber rim glows on hover.",
    "6. Instant Quote Counter Increment: Dynamic notification simulation updating the global header counter pill with a pop animation.",
    "7. Interactive 3-Step Sealant Specifier: Real-time state-switching engine with framer-motion layout animations.",
    "8. Real-time Quick-Spec Filter: Instant client-side filtering for fast SKU discovery with exit/enter animations.",
    "9. Custom Logo Integration: Local logo rendering with ambient glow and perfect glassmorphism contrast mapping.",
  ];

  return (
    <>
      {/* SECTION 10: INTERACTIVE DESIGN ANNOTATION BADGE */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
        className="max-w-[1440px] mx-auto px-margin w-full pb-12"
      >
        <div className="p-6 rounded-[18px] bg-slate-50/60 backdrop-blur-2xl border border-black/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-full bg-secondary/15 text-secondary material-symbols-outlined text-xl">
              auto_awesome
            </span>
            <div>
              <h4 className="font-headline-sm text-headline-sm uppercase text-slate-900 font-bold">
                Design Specifications &amp; Animation Manifest
              </h4>
              <p className="font-body-sm text-body-sm text-slate-600">
                Review the 9 architectural micro-animations and engineering interactions built into this homepage.
              </p>
            </div>
          </div>
          <button
            className="px-5 py-2.5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-secondary font-label-lg text-label-lg font-bold transition-all flex items-center gap-2 shrink-0"
            onClick={toggleModal}
          >
            <span className="material-symbols-outlined text-lg">menu_book</span>
            <span>View 9 Interactive Features</span>
          </button>
        </div>
      </motion.div>

      {/* MODAL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xl flex items-center justify-center p-4 transition-all duration-300"
            id="animation-spec-modal"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-50/80 backdrop-blur-2xl border border-black/10 max-w-2xl w-full rounded-[22px] p-6 lg:p-8 shadow-2xl space-y-6 max-h-[870px] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-secondary"></span>
                  <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                    Beacon Trade • 9 Animation Systems
                  </h3>
                </div>
                <button
                  className="h-8 w-8 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 flex items-center justify-center"
                  onClick={toggleModal}
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>

              <div className="space-y-3 font-body-sm text-body-sm text-slate-600">
                {animationFeatures.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-100/60 border border-black/5">
                    <span className="font-bold text-slate-900">{item.split(":")[0]}:</span>
                    {item.split(":")[1]}
                  </div>
                ))}
              </div>

              <div className="pt-2 text-right">
                <button
                  className="px-6 py-2.5 rounded-full bg-secondary/90 hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold"
                  onClick={toggleModal}
                >
                  Close Specification Docket
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
