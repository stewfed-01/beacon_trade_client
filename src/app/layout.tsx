import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";

import { QuoteProvider } from "@/components/QuoteContext";
import { CompanyProvider } from "@/components/CompanyContext";
import GlobalBackground from "@/components/GlobalBackground";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Beacon Trade — Architectural Glazing & Façade Engineering Hub",
  description: "Architectural glazing systems, curtain wall hardware, and facade engineering supplies distributor.",
  icons: {
    icon: [
      { url: "/Beacon_Logo.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/Beacon_Logo.png",
    apple: "/Beacon_Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/Beacon_Logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/Beacon_Logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${inter.variable} ${barlowCondensed.variable} bg-slate-50 font-body-md text-slate-900 antialiased selection:bg-secondary selection:text-on-secondary`}
      >
        <Suspense fallback={null}>
          <CompanyProvider>
            <GlobalBackground />
            <QuoteProvider>
              {children}
            </QuoteProvider>
          </CompanyProvider>
        </Suspense>
      </body>
    </html>
  );
}
