import React from "react";
import type { Metadata } from "next";
import AdminClient from "./_components/AdminClient";

export const metadata: Metadata = {
  title: "Admin Portal | Beacon Trade & Beacon Trade India",
  description: "Internal staff portal for lead tracking, quote management, and product catalog administration.",
  robots: "noindex, nofollow",
};

export default function AdminPage() {
  return <AdminClient />;
}
