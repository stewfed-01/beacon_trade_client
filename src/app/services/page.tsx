import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ServicesClient from "./_components/ServicesClient";

export const metadata: Metadata = {
  title: "Services — Interior & Exterior Applications | Beacon Trade India",
  description:
    "Explore Beacon Trade India's comprehensive Interior Applications (ceilings, partitions, flooring, acoustic systems) and Exterior Applications (thermal insulation, PU stone cladding, ACP, roofing shingles, solar).",
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <ServicesClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
