import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import CategoryClient from "./_components/CategoryClient";
import { fetchCategoryProducts, fetchProductsPageData } from "@/lib/api";

export async function generateStaticParams() {
  const data = await fetchProductsPageData();
  if (!data?.categories || data.categories.length === 0) {
    return [
      { category: "tapes" },
      { category: "fasteners" },
      { category: "silicone-and-pu-sealants" },
    ];
  }
  return data.categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: catSlug } = await params;
  const data = await fetchCategoryProducts(catSlug);
  if (!data?.category) return { title: "Category Not Found | Beacon Trade" };

  return {
    title: `${data.category.name} | Genuine Stock & Specifications | Beacon Trade`,
    description:
      data.category.intro ||
      `Explore genuine ${data.category.name} available at Beacon Trade Navi Mumbai trade counter.`,
  };
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: catSlug } = await params;
  const data = await fetchCategoryProducts(catSlug);
  if (!data?.category) notFound();

  const { category, products } = data;
  return <CategoryClient category={category} products={products} />;
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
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
                Loading Category Catalog...
              </span>
            </div>
          }
        >
          <CategoryContent params={params} />
        </Suspense>
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
