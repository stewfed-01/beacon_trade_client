import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import ContactClient from "./_components/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | Turbhe MIDC Depot & Offices | Beacon Trade",
  description:
    "Get in touch with Beacon Trade & Beacon Trade India. Visit our central trade counter in Turbhe MIDC, Navi Mumbai, or request live quotes.",
};

export default function ContactPage() {
  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <ContactClient />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
