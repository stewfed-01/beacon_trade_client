import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import IndiaHomeClient from "./_components/IndiaHomeClient";

export const metadata: Metadata = {
  title: "Beacon Trade India | Bulk Supply, Job Sets & Façade Repairs for Projects",
  description:
    "Complete material sets for structural glazing, ACP cladding and roofing jobs, bulk supply to infrastructure companies, and building repair and restoration across Western India.",
};

export default function BeaconTradeIndiaPage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <IndiaHomeClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
