import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import QuoteClient from "./_components/QuoteClient";

export const metadata: Metadata = {
  title: "Quote List & Direct Request | Beacon Trade & Beacon Trade India",
  description:
    "Review your materials list, adjust quantities, and request live rates and dispatch schedules from Beacon Trade & Beacon Trade India.",
};

export default function QuotePage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <QuoteClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
