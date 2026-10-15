"use client";

import React from "react";
import Link from "next/link";
import { routes, waLink } from "@/lib/site";
import type { ProjectCardDTO } from "@/lib/types";

interface Props {
  project: ProjectCardDTO;
}

export default function ProjectDetailClient({ project }: Props) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-label-spec uppercase tracking-wider text-slate-500">
        <Link href={routes.projects} className="hover:text-secondary">
          Projects
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-900 truncate">{project.title}</span>
      </nav>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-black/10 p-8 sm:p-12 shadow-sm max-w-4xl">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-secondary uppercase mb-3">
          <span className="material-symbols-outlined text-[18px]">location_on</span>
          <span>{project.location}</span>
        </div>

        <h1 className="font-headline-xl text-[32px] sm:text-[46px] font-bold uppercase tracking-tight text-slate-900 leading-tight">
          {project.title}
        </h1>

        <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-200">
          <h2 className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold mb-2">
            Scope of Supply &amp; Engineering Materials
          </h2>
          <p className="font-headline-sm text-lg font-semibold text-slate-900">
            {project.scope}
          </p>
        </div>

        <div className="mt-8 prose text-sm text-slate-600 leading-relaxed">
          <p>
            Beacon Trade provided complete material batches with authorized manufacturer batch test certificates (MTC). All structural silicones and high-performance weatherproofing adhesives met rigorous windload deflection and movement criteria.
          </p>
        </div>

        <div className="mt-10 pt-6 border-t border-black/10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={routes.projects}
            className="inline-flex items-center gap-1.5 font-label-spec text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Back to All Projects</span>
          </Link>

          <a
            href={waLink(`Hi Beacon Trade, I want similar materials as supplied for ${project.title}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-secondary px-6 py-2.5 font-label-spec text-xs font-bold uppercase tracking-wider text-slate-900 shadow hover:bg-amber-400 transition-all"
          >
            Inquire for Similar Project
          </a>
        </div>
      </div>
    </div>
  );
}
