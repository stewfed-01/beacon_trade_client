import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ProjectDetailClient from "./_components/ProjectDetailClient";
import { fetchProjectBySlug, fetchProjects } from "@/lib/api";

export async function generateStaticParams() {
  const projects = await fetchProjects();
  if (!projects || projects.length === 0) {
    return [
      { slug: "commercial-it-tower-curtain-wall-glazing" },
      { slug: "corporate-headquarters-acp-cladding-and-weathersealing" },
    ];
  }
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchProjectBySlug(slug);
  if (!project) return { title: "Project Not Found | Beacon Trade" };

  return {
    title: `${project.title} | Beacon Trade Projects`,
    description: `Scope and materials supplied for ${project.title} in ${project.location || "Navi Mumbai & Western India"}.`,
  };
}

async function ProjectDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await fetchProjectBySlug(slug);
  if (!project) notFound();

  return <ProjectDetailClient project={project} />;
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-4 py-16 md:px-margin text-center">
              <div className="h-8 w-8 mx-auto rounded-full border-2 border-secondary border-t-transparent animate-spin mb-3" />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Loading Case Study...
              </span>
            </div>
          }
        >
          <ProjectDetails params={params} />
        </Suspense>
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
