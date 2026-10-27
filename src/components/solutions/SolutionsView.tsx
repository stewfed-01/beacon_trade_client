"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import SetBuilder from "./SetBuilder";
import SealantHelper from "../SealantHelper";
import { ProductImage, Reveal, Ruler, SectionHeading } from "../ui";
import { useCompany } from "../CompanyContext";
import { routes, site, waLink } from "../../lib/site";
import type { SolutionsPageData } from "../../lib/types";

const ICONS: Record<string, string> = {
  "structural-glazing": "window", "acp-cladding": "domain", "windows-and-doors": "sensor_window", "glass-doors": "sensor_door", roofing: "roofing",
};

export default function SolutionsView({ data }: { data: SolutionsPageData }) {
  const { homeHref } = useCompany();
  const { applications: apps, projects, rules } = data;
  const [slug, setSlug] = useState(apps[0]?.slug);

  // open the application named in the link, e.g. /solutions#roofing
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (h && apps.some((a) => a.slug === h)) setSlug(h);
  }, [apps]);

  const select = (s: string) => {
    setSlug(s);
    window.history.replaceState(null, "", `#${s}`);
    document.getElementById("set")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const app = apps.find((a) => a.slug === slug) ?? apps[0];
  if (!app || apps.length === 0) {
    return (
      <>
        <section className="relative overflow-hidden pb-14 pt-36 sm:pb-16 lg:pt-44 min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-8 rounded-3xl bg-white/70 border border-black/10 backdrop-blur-xl">
            <span className="material-symbols-outlined text-[54px] text-slate-300 mb-3 block">domain_disabled</span>
            <h2 className="font-headline-md text-2xl font-bold uppercase text-slate-900 mb-2">No Solutions Found</h2>
            <p className="text-sm text-slate-600 mb-6">There are currently no application solutions configured in the database.</p>
            <Link href={routes.home} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white font-label-spec text-xs uppercase font-bold hover:bg-slate-800 transition-all">
              Return Home
            </Link>
          </div>
        </section>
      </>
    );
  }
  const idx = apps.indexOf(app);
  const used = projects.filter((p) => p.applicationIds.includes(app.id)).slice(0, 3);

  return (
    <>
      {/* Hero + job selector */}
      <section className="relative overflow-hidden pb-14 pt-36 sm:pb-16 lg:pt-44">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,#b4c6f2_1px,transparent_1px),linear-gradient(to_bottom,#b4c6f2_1px,transparent_1px)] [background-size:4.5rem_4.5rem]" />
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/2 left-0 h-[220%] w-[26%] -skew-x-[18deg] bg-gradient-to-r from-transparent via-secondary/15 to-transparent"
          animate={{ x: ["-40%", "430%"] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }} />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-margin">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
            <Link href={homeHref} className="hover:text-primary">Home</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-slate-900">Solutions</span>
          </nav>
          <div className="max-w-4xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/50 px-4 py-1.5 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_8px_#ffba3c]" />
              <span className="font-label-spec text-label-spec uppercase tracking-widest text-secondary">Solutions by application</span>
            </div>
            <h1 className="font-headline-xl text-[44px] font-bold uppercase leading-[46px] tracking-tight text-slate-900 sm:text-[56px] sm:leading-[58px] lg:text-[76px] lg:leading-[78px]">
              Start with the job.{" "}
              <span className="bg-gradient-to-r from-secondary via-secondary-fixed to-primary bg-clip-text text-transparent">We pack the set.</span>
            </h1>
            <p className="mt-5 max-w-2xl font-body-lg text-body-lg leading-relaxed text-slate-600">
              Contractors buy complete sets, not single items. Pick your application, see everything it needs, and add the whole set to your Quote List in one tap.
            </p>
          </div>

          <div role="tablist" aria-label="Applications" className="-mx-4 mt-10 flex snap-x gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {apps.map((a, i) => {
              const active = a.slug === app.slug;
              return (
                <button
                  key={a.id} role="tab" aria-selected={active} onClick={() => select(a.slug)}
                  className={`group relative min-h-[148px] min-w-[190px] snap-start overflow-hidden rounded-[20px] border p-4 text-left transition-all duration-300 md:min-w-0 ${
                    active ? "-translate-y-1 border-secondary bg-gradient-to-br from-primary via-[#102a63] to-[#0b1a36] text-white shadow-[0_14px_40px_rgba(20,40,75,0.35)]" : "border-black/10 bg-white/70 text-slate-900 backdrop-blur-xl hover:-translate-y-1 hover:border-secondary/60 hover:shadow-lg"
                  }`}
                >
                  {a.imageUrl && <img src={a.imageUrl} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${active ? "opacity-25 mix-blend-luminosity" : "opacity-10"}`} />}
                  <span aria-hidden className={`material-symbols-outlined pointer-events-none absolute -bottom-3 -right-2 select-none text-[88px] leading-none transition-transform duration-500 group-hover:-rotate-6 ${active ? "text-white/10" : "text-primary/[0.07]"}`}>{ICONS[a.slug] ?? "category"}</span>
                  <div className="relative flex h-full flex-col justify-between gap-6">
                    <div className="flex items-center justify-between">
                      <span className={`rounded px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-widest ${active ? "bg-secondary text-slate-900" : "bg-primary/10 text-primary"}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className={`font-label-spec text-[11px] font-bold uppercase tracking-wider ${active ? "text-white/70" : "text-slate-500"}`}>{a.items.length} items</span>
                    </div>
                    <h3 className="font-headline-md text-[24px] font-bold uppercase leading-[26px]">{a.name}</h3>
                  </div>
                  {active && <motion.span layoutId="app-bar" className="absolute inset-x-0 bottom-0 h-1 bg-secondary" />}
                </button>
              );
            })}
          </div>
        </div>
        <Ruler className="absolute inset-x-0 bottom-0" />
      </section>

      {/* The set */}
      <section id="set" className="scroll-mt-32 py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index="01" kicker={`Job ${String(idx + 1).padStart(2, "0")} of ${String(apps.length).padStart(2, "0")}`} title={app.name} accent="set">
            {app.summary}
          </SectionHeading>
          <AnimatePresence mode="wait">
            <motion.div key={app.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              {(app.description || app.imageUrl) && (
                <div className="mb-8 grid items-stretch gap-4 rounded-[22px] border border-black/10 bg-white/60 p-5 shadow-lg backdrop-blur-xl sm:p-6 lg:grid-cols-12">
                  <p className="font-body-lg text-body-lg leading-relaxed text-slate-700 lg:col-span-8">{app.description}</p>
                  {app.imageUrl && <ProductImage src={app.imageUrl} alt={app.name} code={app.name} icon={ICONS[app.slug]} className="min-h-[140px] rounded-2xl lg:col-span-4" />}
                </div>
              )}
              <SetBuilder app={app} onFinder={() => document.getElementById("finder")?.scrollIntoView({ behavior: "smooth" })} />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Proof */}
      {used.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
            <SectionHeading index="02" kicker="Proof of work" title="Where this set" accent="went">
              Real buildings supplied with {app.name.toLowerCase()} materials.
            </SectionHeading>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {used.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <Link href={`${routes.projects}/${p.slug}`} className="group block overflow-hidden rounded-[20px] border border-black/10 bg-white/80 shadow-lg backdrop-blur-xl transition hover:-translate-y-1.5 hover:border-secondary/60 hover:shadow-[0_14px_40px_rgba(245,158,11,0.2)]">
                    <ProductImage src={p.coverUrl} alt={p.title} code="Project" icon="apartment" className="aspect-[16/10]" />
                    <div className="p-4 sm:p-5">
                      {p.location && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 font-label-spec text-[11px] font-bold uppercase tracking-wider text-primary"><span className="material-symbols-outlined text-[14px]">location_on</span>{p.location}</span>}
                      <h3 className="mt-2 font-headline-sm text-[22px] font-bold uppercase leading-6 text-slate-900">{p.title}</h3>
                      {p.scope && <p className="mt-1 text-[13px] text-slate-600">{p.scope}</p>}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <Link href={routes.projects} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white/70 px-6 font-label-lg text-label-lg font-semibold text-slate-900 backdrop-blur transition hover:border-secondary/60 hover:bg-secondary/10">
                See all projects <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Sealant finder */}
      <section id="finder" className="relative scroll-mt-24 overflow-hidden bg-[#0b1a36] py-16 text-white sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:3rem_3rem]" />
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/2 left-0 h-[220%] w-[22%] -skew-x-[18deg] bg-gradient-to-r from-transparent via-secondary/20 to-transparent"
          animate={{ x: ["-60%", "520%"] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }} />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-margin">
          <SectionHeading index={used.length > 0 ? "03" : "02"} kicker="Product finder" title="Which sealant" accent="do I need?" light>
            Know the job but not the code? Answer three questions and get a suggestion you can add straight to your set.
          </SectionHeading>
          <SealantHelper rules={rules} />
        </div>
      </section>

      {/* CTA */}
      <section className="pt-16 sm:pt-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-margin">
          <Reveal>
            <div className="relative overflow-hidden rounded-[26px] border border-black/10 bg-white/70 p-6 shadow-2xl backdrop-blur-xl sm:p-10 lg:p-14">
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-secondary/20 blur-[100px]" />
              <div className="relative grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">Different job? Custom list?</span>
                  <h2 className="mt-3 font-headline-xl text-[34px] font-bold uppercase leading-[38px] text-slate-900 sm:text-[44px] sm:leading-[48px] lg:text-[52px] lg:leading-[56px]">
                    Tell us what you are building. <span className="text-secondary">We build the set.</span>
                  </h2>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <Link href={routes.quote} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-7 font-label-lg text-label-lg font-bold text-slate-900 transition hover:shadow-[0_6px_28px_rgba(245,158,11,0.55)]">
                    <span className="material-symbols-outlined text-[20px]">request_quote</span> Request a Quote
                  </Link>
                  <a href={waLink("Hello Beacon Trade India, I need help putting together a materials list.", site.whatsappIndia)} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/15 bg-white/70 px-7 font-label-lg text-label-lg font-semibold text-slate-900 transition hover:bg-white">
                    <span className="material-symbols-outlined text-[20px] text-secondary">chat</span> WhatsApp ({site.whatsappIndiaDisplay})
                  </a>
                  <a href={`tel:${site.phoneIndia.tel}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/15 bg-white/70 px-7 font-label-lg text-label-lg font-semibold text-slate-900 transition hover:bg-white">
                    <span className="material-symbols-outlined text-[20px] text-secondary">call</span> {site.phoneIndia.display}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
