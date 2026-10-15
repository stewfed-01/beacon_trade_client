import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SolutionsClient from "./_components/SolutionsClient";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { getSolutionsPageData } from "@/lib/sample-solutions";

export const metadata: Metadata = {
  title: "Solutions by Application | Glazing, ACP, Windows, Glass Doors, Roofing | Beacon Trade India",
  description: "Complete material sets for structural glazing, ACP cladding, windows and doors, glass doors and roofing. Add the whole set to your quote in one tap.",
};

export default async function SolutionsPage() {
  const data = await getSolutionsPageData();
  return (
    <>
      <Navbar />
      <main className="w-full min-h-screen relative">
        <SolutionsClient data={data} />
      </main>
      <FloatingWhatsApp />
      <Footer categories={data.categories} />
    </>
  );
}
