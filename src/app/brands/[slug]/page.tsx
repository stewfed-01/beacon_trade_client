import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BrandDetailClient from "./_components/BrandDetailClient";
import { fetchBrandBySlug, fetchBrands } from "@/lib/api";

export async function generateStaticParams() {
  const backendBrands = await fetchBrands();
  if (!backendBrands || backendBrands.length === 0) {
    return [{ slug: "tapesun" }, { slug: "hardthread" }, { slug: "dow" }];
  }
  return backendBrands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchBrandBySlug(slug);
  if (!result?.brand) return { title: "Brand Not Found | Beacon Trade" };

  return {
    title: `${result.brand.displayName || result.brand.name} Products | Beacon Trade`,
    description: `Browse authentic ${result.brand.displayName || result.brand.name} products available at Beacon Trade Navi Mumbai.`,
  };
}

async function BrandDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await fetchBrandBySlug(slug);
  if (!result?.brand) notFound();

  return <BrandDetailClient brand={result.brand} products={result.products} />;
}

export default function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-4 py-16 md:px-margin text-center">
              <div className="h-8 w-8 mx-auto rounded-full border-2 border-secondary border-t-transparent animate-spin mb-3" />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Loading Brand Products...
              </span>
            </div>
          }
        >
          <BrandDetails params={params} />
        </Suspense>
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
