import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ServiceDivisionPageClient from "../_components/ServiceDivisionPageClient";

export const metadata: Metadata = {
  title: "Interior Applications | Services — Beacon Trade India",
  description:
    "Comprehensive false ceiling, gypsum partition, raised access flooring, SPC flooring, metal & baffle ceilings, glass partitions, and acoustic solutions by Beacon Trade India.",
};

export default function InteriorServicesPage() {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <ServiceDivisionPageClient division="interior" />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
