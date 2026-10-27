import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { sectionVariants, staggerContainer, cardVariants } from "./animations";
import { useQuote } from "./QuoteContext";
import { fetchProjects } from "@/lib/api";
import { routes, site } from "@/lib/site";
import type { ProjectCardDTO } from "@/lib/types";

export default function RepairsAndProjects() {
  const { simulateToast } = useQuote();
  const [projects, setProjects] = useState<ProjectCardDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      try {
        const data = await fetchProjects();
        if (isMounted) setProjects(data.slice(0, 4));
      } catch (err) {
        console.error("Failed to load projects for showcase:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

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
                href={`tel:${site.phoneIndia.tel}`}
                title={`Call Remedial Desk: ${site.phoneIndia.display}`}
              >
                <span className="material-symbols-outlined text-secondary text-[18px]">call</span>
                <span>Speak to Remedial Desk ({site.phoneIndia.display})</span>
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

            {isLoading ? (
              <div className="py-12 text-center text-xs font-mono text-slate-400 uppercase">
                Loading showcase installations...
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/10 bg-white/50 p-8 text-center">
                <span className="material-symbols-outlined text-[36px] text-slate-300 mb-1">apartment</span>
                <p className="text-xs text-slate-500 font-medium">
                  No showcase projects currently found in the database.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {projects.map((pr) => (
                  <Link
                    key={pr.id}
                    href={routes.project(pr.slug)}
                    className="block group"
                  >
                    <motion.div
                      variants={cardVariants}
                      className="rounded-[18px] overflow-hidden bg-slate-50/40 border border-black/5 shadow-xl group-hover:border-secondary/40 transition-all"
                    >
                      <div className="aspect-square relative overflow-hidden">
                        <img
                          className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                          alt={pr.title}
                          src={pr.coverUrl || "/Beacon_Logo.png"}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="font-headline-sm text-headline-sm uppercase font-bold text-slate-900 group-hover:text-secondary transition-colors line-clamp-1">
                            {pr.title}
                          </div>
                          <div className="text-[11px] font-label-spec text-secondary line-clamp-1">
                            {pr.location || pr.scope || "Architectural Supply"}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
