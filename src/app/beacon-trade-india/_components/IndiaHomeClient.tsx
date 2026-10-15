"use client";

import React from "react";
import Hero from "@/components/Hero";
import BrandMarquee from "@/components/BrandMarquee";
import ApplicationBento from "@/components/ApplicationBento";
import ProductCatalog from "@/components/ProductCatalog";
import SealantSpecifier from "@/components/SealantSpecifier";
import WhyBeacon from "@/components/WhyBeacon";
import RepairsAndProjects from "@/components/RepairsAndProjects";
import CallToAction from "@/components/CallToAction";
import DesignSpecModal from "@/components/DesignSpecModal";

export default function IndiaHomeClient() {
  return (
    <div className="flex flex-col w-full text-slate-900">
      {/* Section 1: Infrastructure & Project Hero */}
      <Hero />

      {/* Section 2: Continuous Brand Marquee & IS Certifications */}
      <div id="brands">
        <BrandMarquee />
      </div>

      {/* Section 3: Application Bento Grid (Glazing, ACP, Curtain Walls) */}
      <div id="applications">
        <ApplicationBento />
      </div>

      {/* Section 4: Repairs and Restoration & Projects Gallery */}
      <div id="repairs">
        <RepairsAndProjects />
      </div>

      {/* Section 5: Stock Lookup & Spec Catalog */}
      <div id="catalog">
        <ProductCatalog />
      </div>

      {/* Section 6: Interactive Sealant Specifier */}
      <SealantSpecifier />

      {/* Section 7: Why Beacon Infrastructure */}
      <WhyBeacon />

      {/* Section 8: 2-Hour Estimation Call To Action (BOQ Upload) */}
      <div id="quick-spec-section">
        <CallToAction />
      </div>

      {/* Section 9: Design Specification Annotation & Modal */}
      <DesignSpecModal />
    </div>
  );
}
