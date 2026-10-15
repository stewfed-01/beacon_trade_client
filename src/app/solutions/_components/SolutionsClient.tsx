"use client";

import React from "react";
import SolutionsView from "@/components/solutions/SolutionsView";
import type { SolutionsPageData } from "@/lib/types";

export default function SolutionsClient({ data }: { data: SolutionsPageData }) {
  return <SolutionsView data={data} />;
}
