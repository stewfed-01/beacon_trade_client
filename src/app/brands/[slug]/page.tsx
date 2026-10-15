import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import BrandDetailClient from "./_components/BrandDetailClient";
import { brands, products } from "@/lib/sample-data";

export function generateStaticParams() {
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) return { title: "Brand Not Found | Beacon Trade" };

  return {
    title: `${brand.displayName} Authorized Distributor & Products | Beacon Trade`,
    description: `Browse authentic ${brand.displayName} sealants and architectural hardware available at Beacon Trade Navi Mumbai.`,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) notFound();

  const brandProducts = products.filter(
    (p) =>
      p.brandName.toLowerCase().includes(brand.displayName.toLowerCase()) ||
      brand.displayName.toLowerCase().includes(p.brandName.toLowerCase())
  );

  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <BrandDetailClient brand={brand} products={brandProducts} />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
