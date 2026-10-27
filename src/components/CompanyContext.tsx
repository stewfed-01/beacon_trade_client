"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
  ReactNode,
  Suspense,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes, COMPANY_CONTACTS, CompanyContactInfo, waLink } from "@/lib/site";

export type CompanySide = "trade" | "india";

export interface CompanyContextType {
  side: CompanySide;
  companyName: string;
  companySubtitle: string;
  homeHref: string;
  isIndia: boolean;
  isTrade: boolean;
  phone: { display: string; tel: string; raw: string };
  whatsapp: string;
  whatsappDisplay: string;
  otherCompany: CompanyContactInfo & { side: CompanySide; homeHref: string };
  getWaLink: (text: string) => string;
  setCompany: (side: CompanySide) => void;
  switchCompany: () => void;
}

const COOKIE_NAME = "beacon-side";

function readStoredSide(): CompanySide | null {
  if (typeof document === "undefined") return null;
  const cookieVal = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${COOKIE_NAME}=`))
    ?.split("=")[1];
  if (cookieVal === "trade" || cookieVal === "india") return cookieVal;

  try {
    const ls = localStorage.getItem(COOKIE_NAME);
    if (ls === "trade" || ls === "india") return ls;
  } catch {
    // ignore
  }
  return null;
}

function persistSide(side: CompanySide) {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE_NAME}=${side}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem(COOKIE_NAME, side);
  } catch {
    // ignore
  }
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

function PathWatcher({ onPath }: { onPath: (p: string | null) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onPath(pathname);
  }, [pathname, onPath]);
  return null;
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [side, setSideState] = useState<CompanySide>("trade");
  const [hydrated, setHydrated] = useState(false);

  // Sync with storage on mount
  useEffect(() => {
    const stored = readStoredSide();
    if (stored) {
      setSideState(stored);
    }
    setHydrated(true);
  }, []);

  const handlePathChange = useCallback(
    (pathname: string | null) => {
      if (!pathname) return;

      if (
        pathname.startsWith("/beacon-trade-india") ||
        pathname.startsWith("/india") ||
        pathname.startsWith("/solutions") ||
        pathname.startsWith("/repairs")
      ) {
        setSideState("india");
        persistSide("india");
      } else if (
        pathname.startsWith("/beacon-trade") ||
        pathname.startsWith("/trade")
      ) {
        setSideState("trade");
        persistSide("trade");
      }
      // On common pages (/quote, /products, /about, /contact, /projects, /brands), we intentionally PRESERVE `side`!
    },
    []
  );

  const setCompany = useCallback((newSide: CompanySide) => {
    setSideState(newSide);
    persistSide(newSide);
  }, []);

  const switchCompany = useCallback(() => {
    const nextSide: CompanySide = side === "india" ? "trade" : "india";
    setCompany(nextSide);
    const targetHome = nextSide === "india" ? routes.india : routes.trade;
    router.push(targetHome);
  }, [side, setCompany, router]);

  const isIndia = side === "india";
  const isTrade = side === "trade";
  const companyName = isIndia ? "Beacon Trade India" : "Beacon Trade";
  const companySubtitle = isIndia ? "Corporate & Projects Hub" : "Everyday Buyers & Trade Depot";
  const homeHref = isIndia ? routes.india : routes.trade;

  const contact = COMPANY_CONTACTS[side] || COMPANY_CONTACTS.trade;
  const otherSide: CompanySide = isIndia ? "trade" : "india";
  const otherContactInfo = COMPANY_CONTACTS[otherSide] || COMPANY_CONTACTS.india;

  const otherCompany = useMemo(() => ({
    ...otherContactInfo,
    side: otherSide,
    homeHref: otherSide === "india" ? routes.india : routes.trade,
  }), [otherSide, otherContactInfo]);

  const getWaLink = useCallback((text: string) => {
    return waLink(text, contact.whatsapp);
  }, [contact.whatsapp]);

  const value = useMemo<CompanyContextType>(
    () => ({
      side,
      companyName,
      companySubtitle,
      homeHref,
      isIndia,
      isTrade,
      phone: contact.phone,
      whatsapp: contact.whatsapp,
      whatsappDisplay: contact.whatsappDisplay,
      otherCompany,
      getWaLink,
      setCompany,
      switchCompany,
    }),
    [
      side,
      companyName,
      companySubtitle,
      homeHref,
      isIndia,
      isTrade,
      contact,
      otherCompany,
      getWaLink,
      setCompany,
      switchCompany,
    ]
  );

  return (
    <CompanyContext.Provider value={value}>
      <Suspense fallback={null}>
        <PathWatcher onPath={handlePathChange} />
      </Suspense>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error("useCompany must be used within a CompanyProvider");
  }
  return context;
}
