import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ServiceDivisionPageClient from "../_components/ServiceDivisionPageClient";

export const metadata: Metadata = {
  title: "Exterior Applications | Services — Beacon Trade India",
  description:
    "High-performance Neo thermal insulation, PU stone cladding, aluminium composite panels (ACP), roofing shingles, Vox Infratop soffits, acoustic GRG ceilings, and solar services.",
};

export default function ExteriorServicesPage() {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <ServiceDivisionPageClient division="exterior" />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
