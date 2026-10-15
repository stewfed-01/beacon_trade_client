import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import RepairsClient from "./_components/RepairsClient";

export const metadata: Metadata = {
  title: "Façade Repairs & Restoration | Beacon Trade India",
  description:
    "Curtain wall water leakage sealing, structural silicone bite-depth safety audits, and ACP panel replacement across Mumbai, Navi Mumbai and Western India.",
};

export default function RepairsPage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <RepairsClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
