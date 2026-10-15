import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import BrandsClient from "./_components/BrandsClient";
import { brands } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Authorized Brands & Authenticity Certificates | Beacon Trade",
  description:
    "Official authorized distributor for Dow Corning, 3M, McCoy Soudal, Bostik, Fischer, and Enox in Navi Mumbai and MMR.",
};

export default function BrandsPage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <BrandsClient brands={brands} />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
