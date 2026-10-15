"use client";

import React from "react";
import TradeHero from "@/components/TradeHero";
import BrandMarquee from "@/components/BrandMarquee";
import ProductCatalog from "@/components/ProductCatalog";
import SealantSpecifier from "@/components/SealantSpecifier";
import WhyBeacon from "@/components/WhyBeacon";
import CallToAction from "@/components/CallToAction";
import DesignSpecModal from "@/components/DesignSpecModal";

export default function TradeHomeClient() {
  return (
    <div className="flex flex-col w-full text-slate-900">
      {/* Section 1: Trade Hero for Everyday Buyers */}
      <TradeHero />

      {/* Section 2: Authentic Brand Certificates & Marquee */}
      <BrandMarquee />

      {/* Section 3: Live Product Catalog with Prices & Add to Quote */}
      <div id="trade-catalog">
        <ProductCatalog />
      </div>

      {/* Section 4: Interactive Sealant Specifier */}
      <div id="sealant-specifier">
        <SealantSpecifier />
      </div>

      {/* Section 5: Why Beacon Infrastructure & Stock Guarantee */}
      <WhyBeacon />

      {/* Section 6: Fast Quote Request */}
      <div id="trade-quote">
        <CallToAction />
      </div>

      {/* Section 7: Design Spec Modal */}
      <DesignSpecModal />
    </div>
  );
}
