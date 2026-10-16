import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import ProjectsClient from "./_components/ProjectsClient";
import { fetchProjects } from "@/lib/api";

export const metadata: Metadata = {
  title: "Projects Supplied & Repaired | Beacon Trade & Beacon Trade India",
  description:
    "Explore major architectural glazing, curtain wall and ACP façade projects supplied and restored across Western India.",
};

export default async function ProjectsPage() {
  const projects = await fetchProjects();

  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <ProjectsClient projects={projects} />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
