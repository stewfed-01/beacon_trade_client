import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ProductDetailClient from "./_components/ProductDetailClient";
import { fetchProductByIdentifier, fetchAllProducts } from "@/lib/api";

export async function generateStaticParams() {
  const products = await fetchAllProducts();
  if (!products || products.length === 0) {
    return [
      { category: "tapes", slug: "tapesun-vhb-cwt-acrylic-foam-tape" },
      { category: "fasteners", slug: "hardthread-self-drilling-screw-ss304" },
    ];
  }
  return products.map((p) => ({ category: p.categorySlug, slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const product = await fetchProductByIdentifier(slug);
  if (!product) return { title: "Product Not Found | Beacon Trade" };

  return {
    title: `${product.name} (${product.code}) | ${product.brandName} | Beacon Trade`,
    description:
      product.shortDescription ||
      product.mainUse ||
      `Buy genuine ${product.name} from Beacon Trade Navi Mumbai. Full technical specifications and quote request.`,
  };
}

async function ProductDetails({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const product = await fetchProductByIdentifier(slug);
  if (!product) notFound();

  return <ProductDetailClient product={product} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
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
                Loading Product Details...
              </span>
            </div>
          }
        >
          <ProductDetails params={params} />
        </Suspense>
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
