import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import GlobalBackground from "@/components/GlobalBackground";
import CategoryClient from "./_components/CategoryClient";
import { categories, products } from "@/lib/sample-data";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: catSlug } = await params;
  const category = categories.find((c) => c.slug === catSlug);
  if (!category) return { title: "Category Not Found | Beacon Trade" };

  return {
    title: `${category.name} | Genuine Stock & Specifications | Beacon Trade`,
    description:
      category.intro ||
      `Explore genuine ${category.name} available at Beacon Trade Navi Mumbai trade counter.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: catSlug } = await params;
  const category = categories.find((c) => c.slug === catSlug);
  if (!category) notFound();

  const categoryProducts = products.filter((p) => p.categorySlug === catSlug);

  return (
    <>
      <GlobalBackground />
      <Navbar />
      <main className="w-full pt-32 min-h-screen relative">
        <CategoryClient category={category} products={categoryProducts} />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </>
  );
}
