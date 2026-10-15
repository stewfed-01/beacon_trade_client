"use client";

import React from "react";
import ProductsView from "@/components/products/ProductsView";
import type { ProductsPageData } from "@/lib/types";

export default function ProductsClient({ data }: { data: ProductsPageData }) {
  return <ProductsView data={data} />;
}
