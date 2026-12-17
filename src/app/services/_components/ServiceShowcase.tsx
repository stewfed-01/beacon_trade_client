"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { sectionVariants } from "@/components/animations";
import { routes, site, waLink } from "@/lib/site";
import type { ServiceItem } from "@/lib/servicesData";

export interface LightboxState {
  images: string[];
  index: number;
  title: string;
}

export function AutoImageCarousel({
  images,
  alt,
  tag,
  isInterior,
  intervalMs = 3400,
  initialDelayMs = 0,
  onOpenLightbox,
  className = "aspect-[16/11] sm:aspect-[16/10]",
}: {
  images: string[];
  alt: string;
  tag?: string;
  isInterior?: boolean;
  intervalMs?: number;
  initialDelayMs?: number;
  onOpenLightbox?: (index: number) => void;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (images.length <= 1 || paused) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const starter = setTimeout(() => {
      timer = setInterval(() => {
        setIndex((prev) => (prev + 1) % images.length);
      }, intervalMs);
    }, initialDelayMs);

    return () => {
      clearTimeout(starter);
      if (timer) clearInterval(timer);
    };
  }, [images.length, intervalMs, initialDelayMs, paused]);

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => onOpenLightbox?.(index)}
      className={`group relative w-full overflow-hidden rounded-2xl bg-slate-900 select-none ${
        onOpenLightbox ? "cursor-pointer" : ""
      } ${className}`}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={`${images[index]}-${index}`}
          src={images[index]}
          alt={`${alt} — view ${index + 1}`}
          initial={{ opacity: 0.35, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.35 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Subtle gradient overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-slate-950/25" />

      {/* Top badge */}
      {tag && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 font-label-spec text-[11px] font-bold uppercase tracking-wider shadow-md backdrop-blur-md ${
              isInterior
                ? "bg-sky-600/90 text-white"
                : "bg-secondary/95 text-slate-900"
            }`}
          >
            {tag}
          </span>
        </div>
      )}

      {/* Slide counter + zoom hint */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-mono text-white backdrop-blur-md">
        <span>
          {index + 1}/{images.length}
        </span>
        {onOpenLightbox && (
          <span className="material-symbols-outlined text-[15px] text-secondary">
            zoom_in
          </span>
        )}
      </div>

      {/* Prev / Next arrows on hover */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-all hover:bg-secondary hover:text-slate-900 group-hover:opacity-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-all hover:bg-secondary hover:text-slate-900 group-hover:opacity-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </>
      )}

      {/* Bottom dot indicators */}
      {images.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur-md"
        >
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index
                  ? "w-6 bg-secondary"
                  : "w-1.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ServiceMarqueeStrip({
  items,
  reverse = false,
  onSelect,
}: {
  items: { src: string; label: string }[];
  reverse?: boolean;
  onSelect?: (item: { src: string; label: string }) => void;
}) {
  const doubled = [...items, ...items];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-black/10 bg-white/60 py-3 backdrop-blur-md">
      <motion.div
        className="flex gap-4 w-max"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 32,
            ease: "linear",
          },
        }}
      >
        {doubled.map((item, idx) => (
          <button
            key={`${item.src}-${idx}`}
            type="button"
            onClick={() => onSelect?.(item)}
            className="group relative h-36 w-56 sm:h-44 sm:w-68 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-slate-900 text-left shadow-sm cursor-pointer"
          >
            <img
              src={item.src}
              alt={item.label}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 right-3 font-label-spec text-[11px] font-bold uppercase tracking-wide text-white line-clamp-1">
              {item.label}
            </span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}

export function ServiceShowcaseSection({
  service,
  index,
  onOpenLightbox,
}: {
  service: ServiceItem;
  index: number;
  onOpenLightbox: (lightbox: LightboxState) => void;
}) {
  const isInterior = service.category === "interior";
  const reverseLayout = index % 2 === 1;
  const numLabel = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={sectionVariants}
      className="rounded-[28px] border border-black/10 bg-white/90 p-5 sm:p-8 lg:p-10 shadow-xl backdrop-blur-xl transition-colors hover:border-secondary/50"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Large Auto-Moving Image Carousel */}
        <div className={`lg:col-span-6 ${reverseLayout ? "lg:order-2" : "lg:order-1"}`}>
          <AutoImageCarousel
            images={service.images}
            alt={service.title}
            tag={service.tag}
            isInterior={isInterior}
            intervalMs={3500}
            initialDelayMs={(index % 4) * 700}
            className="aspect-[16/11] sm:aspect-[16/10] shadow-lg"
            onOpenLightbox={(imgIdx) =>
              onOpenLightbox({
                images: service.images,
                index: imgIdx,
                title: service.title,
              })
            }
          />

          {/* Mini thumbnail selector strip */}
          <div className="mt-3 grid grid-cols-4 gap-2.5">
            {service.images.slice(0, 4).map((src, i) => (
              <button
                key={`${service.id}-thumb-${i}`}
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    images: service.images,
                    index: i,
                    title: service.title,
                  })
                }
                className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-black/10 bg-slate-100 cursor-pointer"
                title={`View ${service.title} photo ${i + 1}`}
              >
                <img
                  src={src}
                  alt={`${service.title} thumbnail ${i + 1}`}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Service Details & Specifications */}
        <div className={`lg:col-span-6 flex flex-col justify-between ${reverseLayout ? "lg:order-1" : "lg:order-2"}`}>
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    isInterior ? "bg-sky-50 text-sky-600" : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <span className="material-symbols-outlined text-[26px]">{service.icon}</span>
                </div>
                <span className="font-label-spec text-xs font-bold uppercase tracking-widest text-slate-400">
                  {isInterior ? "Interior System" : "Exterior System"} • {numLabel}
                </span>
              </div>
              <span className="hidden sm:inline-block font-headline-lg text-3xl font-bold text-slate-200 select-none">
                {numLabel}
              </span>
            </div>

            <h3 className="font-headline-lg text-2xl sm:text-3xl font-bold uppercase tracking-tight text-slate-900 leading-tight">
              {service.title}
            </h3>

            <p className="mt-4 font-body-md text-base leading-relaxed text-slate-600">
              {service.description}
            </p>

            <div className="mt-6 rounded-2xl border border-black/5 bg-slate-50/80 p-5">
              <div className="font-label-spec text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {service.highlightsTitle}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {service.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={routes.quote}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-6 font-label-lg text-sm font-bold text-slate-900 shadow-md transition hover:shadow-[0_8px_24px_rgba(245,158,11,0.4)]"
            >
              <span>Request Project Quote</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
            <a
              href={waLink(
                `Hello Beacon Trade India, I would like technical details & pricing for ${service.title}.`,
                site.whatsappIndia
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-5 font-label-lg text-sm font-semibold text-slate-800 transition hover:border-emerald-500/40 hover:bg-emerald-50/50 hover:text-emerald-700"
            >
              <span className="material-symbols-outlined text-[18px] text-emerald-600">chat</span>
              <span>WhatsApp Spec</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ImageLightboxModal({
  lightbox,
  onClose,
  onChangeIndex,
}: {
  lightbox: LightboxState | null;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}) {
  return (
    <AnimatePresence>
      {lightbox && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl cursor-default"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-white">
              <div className="flex items-center gap-3">
                <span className="font-headline-sm text-sm sm:text-base font-bold uppercase tracking-wide">
                  {lightbox.title}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-mono text-white/80">
                  {lightbox.index + 1} / {lightbox.images.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white transition cursor-pointer"
                aria-label="Close preview"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>

            <div className="relative max-h-[75vh] min-h-[300px] overflow-hidden bg-slate-950 flex items-center justify-center">
              <img
                src={lightbox.images[lightbox.index]}
                alt={lightbox.title}
                className="max-h-[75vh] w-auto object-contain"
              />
              {lightbox.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex(
                        (lightbox.index - 1 + lightbox.images.length) % lightbox.images.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-secondary hover:text-slate-900 transition cursor-pointer"
                    aria-label="Previous"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex((lightbox.index + 1) % lightbox.images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-secondary hover:text-slate-900 transition cursor-pointer"
                    aria-label="Next"
                  >
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
