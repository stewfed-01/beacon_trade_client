import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import AboutClient from "./_components/AboutClient";

export const metadata: Metadata = {
  title: "About Us | Beacon Trade & Beacon Trade India",
  description:
    "Learn about Beacon Trade and Beacon Trade India. 20+ years supplying genuine glazing sealants, hardware, and façade engineering materials in Navi Mumbai.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <AboutClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
