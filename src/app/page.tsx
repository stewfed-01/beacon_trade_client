import type { Metadata } from "next";
import Gateway from "@/components/gateway/Gateway";
import { routes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Beacon Trade | Glazing, Cladding & Sealing Materials, Navi Mumbai",
  description:
    "Genuine sealants, tapes, fasteners and hardware for buyers, and bulk supply, job sets and repairs for companies. Choose Beacon Trade or Beacon Trade India.",
};

export default function Home() {
  return <Gateway tradeHref={routes.trade} indiaHref={routes.india} />;
}
