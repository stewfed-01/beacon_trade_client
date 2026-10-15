import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ProductsClient from "./_components/ProductsClient";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { getProductsPageData } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Products | Sealants, Tapes, Fasteners, Hardware, ACP | Beacon Trade",
  description: "Browse genuine silicone sealants, glazing tapes, fasteners, window and glass door hardware, ACP and sheets from Beacon Trade, Navi Mumbai.",
};

export default async function ProductsPage() {
  const data = await getProductsPageData();
  return (
    <>
      <Navbar />
      <main className="w-full min-h-screen relative">
        <ProductsClient data={data} />
      </main>
      <FloatingWhatsApp />
      <Footer categories={data.categories.map((c) => ({ name: c.name, slug: c.slug }))} />
    </>
  );
}
