import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import TradeHomeClient from "./_components/TradeHomeClient";

export const metadata: Metadata = {
  title: "Beacon Trade | Everyday Buyers, Fabricators & Trade Depot",
  description:
    "Buy genuine silicone sealants, glazing tapes, fasteners, window and glass door hardware. See prices, add what you need to your Quote List, and pick up from Turbhe MIDC or get fast MMR delivery.",
};

export default function BeaconTradePage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <TradeHomeClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
