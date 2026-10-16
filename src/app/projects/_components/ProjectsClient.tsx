"use client";

import React from "react";
import Link from "next/link";
import { routes, site, waLink } from "@/lib/site";
import type { ProjectCardDTO } from "@/lib/types";

interface Props {
  projects: ProjectCardDTO[];
}

export default function ProjectsClient({ projects }: Props) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-12 border-b border-black/10 pb-8 text-center max-w-3xl mx-auto">
        <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          Track Record &amp; Proof of Execution
        </span>
        <h1 className="mt-3 font-headline-xl text-[38px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Projects <span className="text-secondary">Supplied &amp; Repaired</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed">
          Over 20 years supplying certified structural sealants, VHB tapes, ACP sheets, and specialized architectural hardware to marquee commercial and residential landmarks across Western India.
        </p>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-16 text-center bg-white/70 mb-16">
          <span className="material-symbols-outlined text-[54px] text-slate-300 mb-2">apartment</span>
          <h2 className="font-headline-sm text-xl font-bold uppercase text-slate-800">No Showcase Projects Found</h2>
          <p className="mt-1 text-sm text-slate-500">There are currently no showcase landmark projects catalogued in the database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {projects.map((pr) => (
            <div
              key={pr.id}
              className="group flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-7 shadow-sm hover:shadow-lg transition-all overflow-hidden"
            >
              <div>
                {pr.coverUrl && (
                  <div className="h-44 -mx-7 -mt-7 mb-5 overflow-hidden rounded-t-3xl bg-slate-100">
                    <img
                      src={pr.coverUrl}
                      alt={pr.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  {pr.location && (
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500 uppercase">
                      <span className="material-symbols-outlined text-secondary text-[16px]">location_on</span>
                      <span className="line-clamp-1">{pr.location}</span>
                    </div>
                  )}
                  {pr.year && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-600">
                      {pr.year}
                    </span>
                  )}
                </div>
                <h3 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight group-hover:text-secondary transition-colors">
                  {pr.title}
                </h3>
                {pr.scope && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-3">{pr.scope}</p>
                )}
              </div>

              <div className="mt-8 pt-5 border-t border-black/5 flex items-center justify-between">
                <Link
                  href={routes.project(pr.slug)}
                  className="inline-flex items-center gap-1.5 font-label-spec text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-secondary transition-colors"
                >
                  <span>View Project Case</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Corporate Callout */}
      <div className="rounded-3xl bg-[#0b1a36] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div>
          <span className="font-label-spec text-xs uppercase tracking-widest text-secondary font-bold">
            Supplying Your Next Project
          </span>
          <h2 className="font-headline-sm text-2xl sm:text-3xl font-bold uppercase mt-2">
            Have a Bill of Quantities (BOQ)?
          </h2>
          <p className="mt-2 text-sm text-white/70 max-w-xl">
            Upload your architectural schedule or hardware requirements. Our project estimation team provides itemized quotes within 2 hours.
          </p>
        </div>
        <a
          href={waLink("Hello Beacon Trade India, I have a project BOQ / enquiry to share.")}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-secondary px-8 py-3.5 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all shrink-0"
        >
          Share Project BOQ
        </a>
      </div>
    </div>
  );
}
