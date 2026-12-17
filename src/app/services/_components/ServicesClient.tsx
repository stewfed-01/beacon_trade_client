"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { sectionVariants } from "@/components/animations";
import {
  INTERIOR_SERVICES,
  EXTERIOR_SERVICES,
  INTERIOR_HERO_IMAGES,
  EXTERIOR_HERO_IMAGES,
} from "@/lib/servicesData";
import {
  AutoImageCarousel,
  ServiceMarqueeStrip,
  ImageLightboxModal,
  type LightboxState,
} from "./ServiceShowcase";
import { routes, site, waLink } from "@/lib/site";

export default function ServicesClient() {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mb-12 border-b border-black/10 pb-8"
      >
        <div className="flex items-center gap-2 font-label-spec text-label-spec font-bold uppercase tracking-widest text-sky-600">
          <span>Beacon Trade India</span>
          <span>•</span>
          <span>Architectural Application Divisions</span>
        </div>

        <div className="mt-2 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <h1 className="font-headline-xl text-[36px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
              Interior &amp; Exterior <span className="text-secondary">Services</span>
            </h1>
            <p className="mt-3 max-w-3xl font-body-lg text-slate-600 leading-relaxed">
              Explore our two specialized architectural divisions—engineered interior ceiling, partition, flooring &amp; acoustic systems, and weatherproof exterior cladding, thermal insulation, roofing &amp; solar solutions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={routes.servicesInterior}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-5 font-label-lg text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-800 transition hover:bg-sky-600 hover:text-white"
            >
              <span>Interior Page</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
            <Link
              href={routes.servicesExterior}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-300/70 bg-amber-50 px-5 font-label-lg text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-900 transition hover:bg-secondary hover:text-slate-900"
            >
              <span>Exterior Page</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Auto-Moving Dual Gallery Strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mb-14 space-y-4"
      >
        <ServiceMarqueeStrip
          items={INTERIOR_HERO_IMAGES}
          onSelect={(item) =>
            setLightbox({
              images: INTERIOR_HERO_IMAGES.map((i) => i.src),
              index: INTERIOR_HERO_IMAGES.findIndex((i) => i.src === item.src),
              title: item.label,
            })
          }
        />
      </motion.div>

      {/* ========================================================= */}
      {/* BIG DIVISION CARD 1: INTERIOR APPLICATIONS                */}
      {/* ========================================================= */}
      <div className="space-y-12">
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={sectionVariants}
          className="rounded-[28px] border border-black/10 bg-white/90 p-6 sm:p-10 lg:p-12 shadow-2xl backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <AutoImageCarousel
                images={INTERIOR_HERO_IMAGES.map((i) => i.src)}
                alt="Interior Applications"
                tag={`${INTERIOR_SERVICES.length} Interior Systems`}
                isInterior
                intervalMs={3200}
                className="aspect-[16/11] sm:aspect-[16/10] shadow-xl"
                onOpenLightbox={(idx) =>
                  setLightbox({
                    images: INTERIOR_HERO_IMAGES.map((i) => i.src),
                    index: idx,
                    title: INTERIOR_HERO_IMAGES[idx]?.label || "Interior Applications",
                  })
                }
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200/70 font-label-spec text-xs font-bold uppercase tracking-widest text-sky-700">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                <span>Division 01 • Interior Applications</span>
              </div>

              <h2 className="font-headline-xl text-3xl sm:text-4xl font-bold uppercase tracking-tight text-slate-900 leading-tight">
                Interior <span className="text-secondary">Applications</span>
              </h2>

              <p className="font-body-lg text-slate-600 leading-relaxed">
                Comprehensive false ceiling, roofing, flooring, partition, and interior solutions designed to enhance the functionality, comfort, and aesthetics of your space.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {INTERIOR_SERVICES.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-2 rounded-xl border border-black/5 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    <span className="material-symbols-outlined text-[16px] text-sky-600 shrink-0">
                      {s.icon}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  href={routes.servicesInterior}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-secondary px-7 font-label-lg text-sm font-bold text-slate-900 shadow-lg transition hover:shadow-[0_8px_28px_rgba(245,158,11,0.45)]"
                >
                  <span>Explore All {INTERIOR_SERVICES.length} Interior Services</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ========================================================= */}
        {/* BIG DIVISION CARD 2: EXTERIOR APPLICATIONS                */}
        {/* ========================================================= */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={sectionVariants}
          className="rounded-[28px] border border-black/10 bg-white/90 p-6 sm:p-10 lg:p-12 shadow-2xl backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 lg:order-2">
              <AutoImageCarousel
                images={EXTERIOR_HERO_IMAGES.map((i) => i.src)}
                alt="Exterior Applications"
                tag={`${EXTERIOR_SERVICES.length} Exterior Systems`}
                isInterior={false}
                intervalMs={3500}
                initialDelayMs={800}
                className="aspect-[16/11] sm:aspect-[16/10] shadow-xl"
                onOpenLightbox={(idx) =>
                  setLightbox({
                    images: EXTERIOR_HERO_IMAGES.map((i) => i.src),
                    index: idx,
                    title: EXTERIOR_HERO_IMAGES[idx]?.label || "Exterior Applications",
                  })
                }
              />
            </div>

            <div className="lg:col-span-6 lg:order-1 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 font-label-spec text-xs font-bold uppercase tracking-widest text-amber-800">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                <span>Division 02 • Exterior Applications</span>
              </div>

              <h2 className="font-headline-xl text-3xl sm:text-4xl font-bold uppercase tracking-tight text-slate-900 leading-tight">
                Exterior <span className="text-secondary">Applications</span>
              </h2>

              <p className="font-body-lg text-slate-600 leading-relaxed">
                Weather-resistant building envelope systems including Neo Thermal Insulation, PU Stone Cladding, Aluminium Composite Panels (ACP), Roofing Shingles, Vox Infratop Soffits, Acoustic GRG Ceilings, and Solar Systems.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {EXTERIOR_SERVICES.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-2 rounded-xl border border-black/5 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    <span className="material-symbols-outlined text-[16px] text-amber-600 shrink-0">
                      {s.icon}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  href={routes.servicesExterior}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-slate-900 px-7 font-label-lg text-sm font-bold text-white shadow-lg transition hover:bg-slate-800"
                >
                  <span>Explore All {EXTERIOR_SERVICES.length} Exterior Services</span>
                  <span className="material-symbols-outlined text-[20px] text-secondary">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Reverse Auto-Moving Exterior Strip */}
      <div className="mt-12">
        <ServiceMarqueeStrip
          items={EXTERIOR_HERO_IMAGES}
          reverse
          onSelect={(item) =>
            setLightbox({
              images: EXTERIOR_HERO_IMAGES.map((i) => i.src),
              index: EXTERIOR_HERO_IMAGES.findIndex((i) => i.src === item.src),
              title: item.label,
            })
          }
        />
      </div>

      {/* Bottom Consultation CTA Banner */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mt-16 rounded-[24px] bg-[#0b1a36] text-white p-8 sm:p-12 relative overflow-hidden shadow-2xl"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/25 blur-[90px]"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-label-spec text-xs font-bold uppercase tracking-widest text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              Project &amp; BOQ Desk
            </span>
            <h2 className="mt-3 font-headline-lg text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              Need Material Supply or Turnkey Execution?
            </h2>
            <p className="mt-2 font-body-md text-white/75 leading-relaxed">
              Share your architectural drawings or BOQ with Beacon Trade India for technical specifications, sample boards, and competitive project pricing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={routes.quote}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-secondary px-7 font-label-lg text-sm font-bold text-slate-900 shadow-lg transition hover:shadow-[0_8px_28px_rgba(245,158,11,0.45)]"
            >
              <span>Submit BOQ / Quote</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
            <a
              href={waLink(
                "Hello Beacon Trade India, I would like to inquire about your Interior & Exterior application services.",
                site.whatsappIndia
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 font-label-lg text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-[18px] text-emerald-400">chat</span>
              <span>WhatsApp India Desk</span>
            </a>
          </div>
        </div>
      </motion.div>

      <ImageLightboxModal
        lightbox={lightbox}
        onClose={() => setLightbox(null)}
        onChangeIndex={(idx) => setLightbox((prev) => (prev ? { ...prev, index: idx } : null))}
      />
    </div>
  );
}
