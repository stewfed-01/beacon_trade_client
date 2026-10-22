import React, { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import AllProductsClient from "./_components/AllProductsClient";
import { fetchProductsPageData, fetchAllProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "All Products Directory | Search & Filter Catalog | Beacon Trade",
  description:
    "Search and filter all genuine silicone sealants, structural glazing tapes, fasteners, architectural hardware, ACP and tools. Compare trade retail and corporate wholesale pricing.",
};

function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-margin text-center">
      <div className="h-10 w-10 mx-auto rounded-full border-3 border-secondary border-t-transparent animate-spin mb-4" />
      <p className="text-sm font-mono uppercase tracking-widest text-slate-500">
        Loading Complete Product Directory...
      </p>
    </div>
  );
}

export default async function AllProductsPage() {
  const [pageData, allProducts] = await Promise.all([
    fetchProductsPageData(),
    fetchAllProducts().catch(() => []),
  ]);

  // Combine products list: prioritize full list or pageData.searchIndex
  const products = allProducts && allProducts.length > 0 ? allProducts : pageData.searchIndex || [];

  return (
    <>
      <Navbar />
      <main className="w-full min-h-screen relative pt-36 sm:pt-40 lg:pt-44">
        <Suspense fallback={<CatalogSkeleton />}>
          <AllProductsClient
            initialProducts={products}
            categories={pageData.categories || []}
            brands={pageData.brands || []}
          />
        </Suspense>
      </main>
      <FloatingWhatsApp />
      <Footer categories={pageData.categories.map((c) => ({ name: c.name, slug: c.slug }))} />
    </>
  );
}
