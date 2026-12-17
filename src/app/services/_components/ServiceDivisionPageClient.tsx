"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  INTERIOR_SERVICES,
  EXTERIOR_SERVICES,
  INTERIOR_HERO_IMAGES,
  EXTERIOR_HERO_IMAGES,
  type ServiceCategory,
} from "@/lib/servicesData";
import {
  ServiceMarqueeStrip,
  ServiceShowcaseSection,
  ImageLightboxModal,
  type LightboxState,
} from "./ServiceShowcase";
import { routes, site, waLink } from "@/lib/site";

export default function ServiceDivisionPageClient({
  division,
}: {
  division: ServiceCategory;
}) {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const isInterior = division === "interior";
  const services = isInterior ? INTERIOR_SERVICES : EXTERIOR_SERVICES;
  const heroImages = isInterior ? INTERIOR_HERO_IMAGES : EXTERIOR_HERO_IMAGES;
  const otherHref = isInterior ? routes.servicesExterior : routes.servicesInterior;
  const otherLabel = isInterior ? "Exterior Applications" : "Interior Applications";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumb & Division Switcher */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mb-10 border-b border-black/10 pb-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 font-label-spec text-xs font-bold uppercase tracking-widest text-slate-500">
            <Link href={routes.india} className="hover:text-secondary transition-colors">
              Beacon Trade India
            </Link>
            <span>/</span>
            <Link href={routes.services} className="hover:text-secondary transition-colors">
              Services
            </Link>
            <span>/</span>
            <span className={isInterior ? "text-sky-600" : "text-amber-700"}>
              {isInterior ? "Interior Applications" : "Exterior Applications"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={routes.services}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 hover:border-secondary/60 hover:text-slate-900 transition"
            >
              <span className="material-symbols-outlined text-[16px]">grid_view</span>
              <span>All Services</span>
            </Link>
            <Link
              href={otherHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition"
            >
              <span>Switch to {otherLabel}</span>
              <span className="material-symbols-outlined text-[16px] text-secondary">
                swap_horiz
              </span>
            </Link>
          </div>
        </div>

        <h1 className="font-headline-xl text-[36px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          {isInterior ? "Interior" : "Exterior"}{" "}
          <span className="text-secondary">Applications</span>
        </h1>
        <p className="mt-3 max-w-3xl font-body-lg text-slate-600 leading-relaxed">
          {isInterior
            ? "Comprehensive false ceiling, roofing, flooring, partition, and interior solutions designed to enhance the functionality, comfort, and aesthetics of your space."
            : "Weather-resistant building envelope systems including Neo Thermal Insulation, PU Stone Cladding, Aluminium Composite Panels (ACP), Roofing Shingles, Vox Infratop Soffits, Acoustic GRG Ceilings, and Solar Systems."}
        </p>
      </motion.div>

      {/* Auto-Moving Showcase Marquee */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-12"
      >
        <ServiceMarqueeStrip
          items={heroImages}
          reverse={!isInterior}
          onSelect={(item) =>
            setLightbox({
              images: heroImages.map((i) => i.src),
              index: heroImages.findIndex((i) => i.src === item.src),
              title: item.label,
            })
          }
        />
      </motion.div>

      {/* Large Alternating Service Sections */}
      <div className="space-y-10">
        {services.map((service, idx) => (
          <ServiceShowcaseSection
            key={service.id}
            service={service}
            index={idx}
            onOpenLightbox={setLightbox}
          />
        ))}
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
              Planning an {isInterior ? "Interior" : "Exterior"} Project?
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
                `Hello Beacon Trade India, I would like to inquire about ${
                  isInterior ? "Interior" : "Exterior"
                } application services.`,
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
