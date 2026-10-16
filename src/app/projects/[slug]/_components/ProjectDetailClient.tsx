"use client";

import React from "react";
import Link from "next/link";
import { routes, waLink } from "@/lib/site";
import type { ProjectDTO } from "@/lib/types";

interface Props {
  project: ProjectDTO;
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
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold mb-3">
          {project.location && (
            <span className="flex items-center gap-1 text-secondary uppercase">
              <span className="material-symbols-outlined text-[18px]">location_on</span>
              <span>{project.location}</span>
            </span>
          )}
          {project.year && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 font-bold">
              Year {project.year}
            </span>
          )}
          <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 uppercase">
            {project.kind === "repair" ? "Restoration & Repair" : "Certified Supply"}
          </span>
        </div>

        <h1 className="font-headline-xl text-[32px] sm:text-[46px] font-bold uppercase tracking-tight text-slate-900 leading-tight">
          {project.title}
        </h1>

        {project.scope && (
          <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-200">
            <h2 className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold mb-2">
              Scope of Supply &amp; Engineering Materials
            </h2>
            <p className="font-headline-sm text-lg font-semibold text-slate-900">
              {project.scope}
            </p>
          </div>
        )}

        {/* Project Description */}
        <div className="mt-8 text-sm text-slate-600 leading-relaxed">
          {project.description ? (
            <p className="whitespace-pre-line">{project.description}</p>
          ) : (
            <p>
              Beacon Trade provided complete material batches with authorized manufacturer batch test certificates (MTC). All structural silicones and high-performance weatherproofing adhesives met rigorous windload deflection and movement criteria.
            </p>
          )}
        </div>

        {/* Products Supplied Grid */}
        {project.productsUsed && project.productsUsed.length > 0 && (
          <div className="mt-10 pt-8 border-t border-black/10">
            <h2 className="text-sm font-label-spec uppercase tracking-wider text-slate-900 font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">inventory_2</span>
              <span>Engineering Materials Supplied ({project.productsUsed.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.productsUsed.map((prod) => (
                <Link
                  key={prod.id}
                  href={routes.product(prod.categorySlug || "products", prod.slug)}
                  className="group flex items-center gap-4 p-4 bg-slate-50 hover:bg-amber-50/40 rounded-2xl border border-slate-200/80 hover:border-secondary transition-all"
                >
                  <div className="h-14 w-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                    {prod.images?.[0]?.url ? (
                      <img
                        src={prod.images[0].url}
                        alt={prod.name}
                        className="max-h-12 w-auto object-contain"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-slate-400 text-[24px]">inventory_2</span>
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-secondary font-bold uppercase">{prod.brandName}</div>
                    <div className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                      {prod.name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">{prod.code}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Project Photos Gallery */}
        {project.photos && project.photos.length > 0 && (
          <div className="mt-10 pt-8 border-t border-black/10">
            <h2 className="text-sm font-label-spec uppercase tracking-wider text-slate-900 font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">photo_library</span>
              <span>Project Documentation Photos</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.photos.map((ph, idx) => (
                <div key={idx} className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={ph.url} alt={ph.alt || project.title} className="w-full h-48 object-cover" />
                  {ph.caption && (
                    <div className="p-2.5 text-xs text-slate-600 bg-white font-medium">{ph.caption}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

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
