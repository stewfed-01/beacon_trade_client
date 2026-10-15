import type { StockStatus } from "./types";

/** Labels for the sealant helper. Keys match SEALANT_* enums in the models. */
export const SURFACE_LABELS: Record<string, string> = {
  glass: "Glass", aluminium: "Aluminium", concrete_masonry: "Concrete / masonry", stone_marble: "Stone / marble",
  acp: "ACP panel", steel: "Steel", wood: "Wood", plastic_pvc: "Plastic / PVC",
};
export const LOCATION_LABELS: Record<string, string> = {
  exterior: "Outdoors", interior: "Indoors", wet_area: "Wet area", high_rise_facade: "High-rise facade",
};
export const USE_LABELS: Record<string, string> = {
  structural_bonding: "Structural bonding", weatherproofing: "Weatherproofing", expansion_joint: "Expansion joint",
  general_sealing: "General sealing", fire_rated: "Fire-rated gap", mirror_mounting: "Mirror mounting",
};

export const STOCK_META: Record<StockStatus, { label: string; dot: string; text: string; bg: string }> = {
  in_stock: { label: "In stock", dot: "bg-emerald-500", text: "text-emerald-800", bg: "bg-emerald-100/90" },
  low_stock: { label: "Low stock", dot: "bg-amber-500", text: "text-amber-900", bg: "bg-amber-100/95" },
  out_of_stock: { label: "Out of stock", dot: "bg-red-500", text: "text-red-800", bg: "bg-red-100/90" },
  on_request: { label: "On request", dot: "bg-slate-400", text: "text-slate-700", bg: "bg-slate-200/90" },
};
