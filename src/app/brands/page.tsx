import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BrandsClient from "./_components/BrandsClient";
import { fetchBrands } from "@/lib/api";

export const metadata: Metadata = {
  title: "Brands & Systems | Beacon Trade",
  description:
    "Explore genuine architectural brands, proprietary product lines, and certified hardware catalogued by Beacon Trade Navi Mumbai.",
};

export default async function BrandsPage() {
  const brands = await fetchBrands();

  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <BrandsClient brands={brands} />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
