"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useQuote } from "./QuoteContext";
import { ProductImage, StockBadge } from "./ui";
import { LOCATION_LABELS, SURFACE_LABELS, USE_LABELS } from "../lib/options";
import { routes, waLink } from "../lib/site";
import type { SealantRuleDTO, ProductDTO } from "../lib/types";
import Link from "next/link";

type TabMode = "sealant" | "tape" | "hardware" | "sheets" | "tools" | "faqs";

interface Props {
  rules: SealantRuleDTO[];
  allProducts?: ProductDTO[];
}

const TABS: { id: TabMode; label: string; icon: string; kicker: string }[] = [
  { id: "sealant", label: "Silicones & Sealants", icon: "water_drop", kicker: "Joints & Glazing" },
  { id: "tape", label: "Tapes & Bonding", icon: "layers", kicker: "ACP & Structural" },
  { id: "hardware", label: "Window & Stay Calc", icon: "window", kicker: "Friction Stays & Weight" },
  { id: "sheets", label: "ACP & Polycarbonate", icon: "grid_view", kicker: "Roofing & Facades" },
  { id: "tools", label: "Tools & Lifters", icon: "build", kicker: "Guns & Glass Lifters" },
  { id: "faqs", label: "Trade Call FAQs", icon: "help_outline", kicker: "Common Questions" },
];

export default function SealantHelper({ rules, allProducts = [] }: Props) {
  const { addItem, getQty } = useQuote();
  const [tab, setTab] = useState<TabMode>("sealant");

  /* ------------------------------------------------------------------ */
  /* TAB 1: SILICONE SEALANTS (Step-by-step rules finder)                */
  /* ------------------------------------------------------------------ */
  type SealantSel = { surface?: string; location?: string; use?: string };
  const [sealantSel, setSealantSel] = useState<SealantSel>({});

  const surfaces = useMemo(() => Array.from(new Set(rules.map((r) => r.surface))), [rules]);
  const locations = useMemo(
    () => Array.from(new Set(rules.filter((r) => r.surface === sealantSel.surface).map((r) => r.location))),
    [rules, sealantSel.surface]
  );
  const uses = useMemo(
    () =>
      Array.from(
        new Set(
          rules
            .filter((r) => r.surface === sealantSel.surface && r.location === sealantSel.location)
            .map((r) => r.use)
        )
      ),
    [rules, sealantSel.surface, sealantSel.location]
  );

  const sealantMatch = rules.find(
    (r) =>
      r.surface === sealantSel.surface &&
      r.location === sealantSel.location &&
      r.use === sealantSel.use
  );

  const sealantStep = !sealantSel.surface ? 1 : !sealantSel.location ? 2 : !sealantSel.use ? 3 : 4;

  const pickSealant = (key: keyof SealantSel, value: string) => {
    setSealantSel((p) => {
      if (key === "surface") return p.surface === value ? {} : { surface: value };
      if (key === "location")
        return { surface: p.surface, location: p.location === value ? undefined : value };
      return { ...p, use: p.use === value ? undefined : value };
    });
  };

  /* ------------------------------------------------------------------ */
  /* TAB 2: TAPES & BONDING                                             */
  /* ------------------------------------------------------------------ */
  const TAPE_OPTIONS = [
    {
      id: "acp_cladding",
      title: "ACP Cladding (Composite Panels)",
      desc: "For bonding exterior & interior ACP panels to sub-frames without visible rivets.",
      spec: "3M VHB CWT Tape (12mm, 18mm or 24mm × 1.1mm)",
      features: ["High shear strength", "Absorbs thermal expansion", "Weatherproof seal"],
      accessories: [
        "Primer 94 (for enhanced surface bond)",
        "IPA surface cleaning wipes",
        "Weatherproofing Silicone (DOW 789 / Neutral Plus)",
        "Closed-cell PE Backer Rod",
      ],
      searchQuery: "VHB",
    },
    {
      id: "structural_glazing",
      title: "Structural Glazing (Glass to Frame)",
      desc: "High-spec structural bond tape and thermal break for curtain walls.",
      spec: "3M VHB SGT Tape & Norton Thermal Spacer Tape",
      features: ["Certified for structural facade loads", "Maintains exact joint bite dimension", "UV & ozone immune"],
      accessories: [
        "DOWSIL 995 Structural Silicone Sealant",
        "Silicon Applicator Gun (600ml Sausage/Pneumatic)",
        "Glass Vacuum Lifter (2-Cup or 3-Cup)",
        "Masking Tape for clean sightlines",
      ],
      searchQuery: "Spacer",
    },
    {
      id: "mirror_mounting",
      title: "Mirror Mounting (Interior / Bathrooms)",
      desc: "Heavy-duty double-sided foam tape designed for mirrors on tiles and walls.",
      spec: "3M Mirror Mounting Tape (Heavy-duty crosslinked PE)",
      features: ["Moisture resistant", "Solvent-free adhesive won't damage mirror backing", "Instant tack"],
      accessories: [
        "Neutral Mirror-Safe Silicone Adhesive",
        "Surface alcohol degreaser",
        "Glass vacuum holder for positioning",
      ],
      searchQuery: "Mirror",
    },
    {
      id: "masking",
      title: "Masking & Joint Protection",
      desc: "For clean silicone lines, painting borders, and scratch protection on metal frames.",
      spec: "Abro / Tapesun Heavy-Duty Masking Tape",
      features: ["Crisp paint/sealant edges", "Removes cleanly with zero adhesive residue", "Tear-resistant"],
      accessories: [
        "Silicone Smoothing Spatula / Tool",
        "Utility cutter knife",
        "Silicone Sealant Cartridges",
      ],
      searchQuery: "Masking",
    },
  ];

  const [selectedTape, setSelectedTape] = useState(TAPE_OPTIONS[0]);

  /* ------------------------------------------------------------------ */
  /* TAB 3: WINDOW HARDWARE & FRICTION STAY CALC                        */
  /* ------------------------------------------------------------------ */
  const [hardwareSubTab, setHardwareSubTab] = useState<"stay_calc" | "handles">("stay_calc");
  const [windowWidth, setWindowWidth] = useState<number>(1.0); // meters
  const [windowHeight, setWindowHeight] = useState<number>(1.2); // meters
  const [glassThickness, setGlassThickness] = useState<number>(6); // mm

  // Formula: Width (m) * Length (m) * Thickness (mm) * 2.5 = Weight (kg)
  const calculatedWeight = useMemo(() => {
    const w = Math.max(0.1, Number(windowWidth) || 1);
    const h = Math.max(0.1, Number(windowHeight) || 1);
    const t = Math.max(1, Number(glassThickness) || 6);
    return Math.round(w * h * t * 2.5 * 10) / 10;
  }, [windowWidth, windowHeight, glassThickness]);

  const recommendedStay = useMemo(() => {
    if (calculatedWeight < 14) {
      return {
        size: '8" to 10" Standard Friction Stay',
        capacity: "Up to 15 kg window sash",
        desc: "Suitable for small openable toilet/bathroom ventilators and compact aluminium windows.",
        code: "FS-SS304-10",
      };
    }
    if (calculatedWeight < 24) {
      return {
        size: '12" to 14" Heavy Duty Friction Stay',
        capacity: "Up to 25 kg window sash",
        desc: "Standard residential and commercial bedroom/office windows. SS304 anti-rust construction.",
        code: "FS-SS304-12HD",
      };
    }
    if (calculatedWeight < 38) {
      return {
        size: '16" to 20" High-Load Top Hung Stay',
        capacity: "Up to 40 kg window sash",
        desc: "Engineered for tall facade windows and double-glazed (DGU) sashes requiring smooth friction control.",
        code: "FS-SS304-16HL",
      };
    }
    return {
      size: '22" to 24" Structural Extra-Heavy Friction Stay',
      capacity: "Over 40 kg window sash",
      desc: "For oversized architectural windows and heavy acoustic/security glass. Multi-point reinforced rivets.",
      code: "FS-SS304-24XHD",
    };
  }, [calculatedWeight]);

  const HARDWARE_ITEMS = [
    {
      title: "Z-Handle (Cockspur)",
      use: "Side-hung & top-hung openable aluminium windows",
      spec: "Ergonomic powder-coated zinc alloy with brass bushing",
      advice: "Available in Black, White, and Silver finishes with multi-key locking options.",
    },
    {
      title: "Single Point Locking Handle",
      use: "Minimalist modern casement and sliding windows",
      spec: "Heavy-duty flush spring action locking mechanism",
      advice: "Engineered for high-cycle opening and closing with weather gasket compression.",
    },
    {
      title: "PU Expanding Foam",
      use: "Gap filling between window frame & masonry wall",
      spec: "750ml Straw & Gun grade aerosol cans",
      advice: "Provides thermal insulation, acoustic barrier, and seals draft before silicone finish.",
    },
    {
      title: "Anchor Fasteners (GI / SS304)",
      use: "Heavy sub-frame anchor to concrete / MS structure",
      spec: "M8, M10, M12 sleeve and pin anchors",
      advice: "Ensures vibration-resistant structural hold for window & curtain wall brackets.",
    },
  ];

  /* ------------------------------------------------------------------ */
  /* TAB 4: ACP & POLYCARBONATE SHEETS                                  */
  /* ------------------------------------------------------------------ */
  const SHEET_GUIDES = [
    {
      id: "poly_solid",
      category: "Polycarbonate",
      title: "Compact / Solid Polycarbonate (Glass Look)",
      appearance: "Crystal-clear transparent, look and clarity like glass",
      uses: "Interior office partitions, security glazing, machine guards, canopy covers, acoustic highway barriers.",
      thicknesses: "1mm, 2mm, 3mm, 4mm, 5mm, 6mm, 8mm, 10mm, 12mm",
      colors: "Clear, Bronze/Brown, Opal White",
      sizes: "1220 × 2440 mm, 2050 × 3050 mm",
      accessories: [
        "Aluminum Top & Bottom H-Profiles",
        "EPDM Rubber Gaskets (cushions thermal expansion)",
        "Self-Drilling Screws with EPDM bonded washers",
        "Neutral cure non-corrosive silicone sealant",
      ],
    },
    {
      id: "poly_multi",
      category: "Polycarbonate",
      title: "Multiwall Hollow Polycarbonate (Honeycomb / Fluted)",
      appearance: "Fluted rectangular & round hollow chambers (diffused soft light)",
      uses: "Terrace roofing, balcony covers, skylights, factory walkways, pergolas, dome partitions.",
      thicknesses: "4.5mm, 6mm, 8mm, 10mm, 12mm, 16mm",
      colors: "Clear, Bronze, Opal White, Metallic Grey, Lake Blue, Green",
      sizes: "1.22m × 11.8m, 2.10m × 11.8m / 5.9m rolls and sheets",
      accessories: [
        "Aluminum Profile Top & Bottom bars",
        "Breather Tape (Anti-dust vent tape for hollow ends)",
        "Self-Drilling Roofing Screws with neoprene caps",
        "Neutral weather silicone for end seals",
      ],
    },
    {
      id: "acp_ext",
      category: "ACP Sheet",
      title: "ACP Exterior Facade Panels (PVDF Coated)",
      appearance: "High-spec architectural grade with 0.25mm or 0.50mm aluminum skin",
      uses: "Exterior building facades, curtain wall spandrels, signages, commercial cladding.",
      thicknesses: "3mm (0.25 PVDF) or 4mm (0.25 / 0.50 PVDF)",
      colors: "Solid, Metallic, Sparkling, Marble and Corten Steel finishes",
      sizes: "1220 × 2440 mm, 1220 × 3050 mm, 1220 × 3660 mm",
      accessories: [
        "3M VHB CWT Double-Sided Bonding Tape",
        "DOWSIL 789 Architectural Weatherproof Silicone",
        "Closed-cell PE Backer Rod for joint depth",
        "Zinc-coated self-tapping screws for cleats",
      ],
    },
    {
      id: "acp_int",
      category: "ACP Sheet",
      title: "ACP Interior & Partition Panels (Polyester Coated)",
      appearance: "Decorative aesthetic panels with 0.20mm skin & designer textures",
      uses: "Interior wall paneling, modular kitchen cabinets, ceiling tiles, partitions, column wrapping.",
      thicknesses: "3mm (0.20 Polyester) or 4.5mm Premium Decorative",
      colors: "Wooden grains, Marble/Granite, Mirror silver/gold, Butler brushed finish",
      sizes: "1220 × 2440 mm standard sheets",
      accessories: [
        "Fast-grab high-tack adhesive / silicone",
        "Masking tape for protection during cutting",
        "Anchor fasteners for sub-framework",
      ],
    },
  ];

  const [selectedSheet, setSelectedSheet] = useState(SHEET_GUIDES[0]);

  /* ------------------------------------------------------------------ */
  /* TAB 5: TOOLS & LIFTERS                                             */
  /* ------------------------------------------------------------------ */
  const TOOL_GUIDES = [
    {
      id: "gun_red",
      category: "Applicator Gun",
      title: "Heavy Duty Red Applicator Gun (300ml)",
      bestFor: "Contractors dispensing medium-to-high viscosity silicones daily.",
      details: "High mechanical advantage thrust ratio (18:1). Reinforced steel cradle prevents flex and reduces hand fatigue on long joints.",
      specs: "Fits all standard 280ml - 310ml cartridges (DOW, Boss, McCoy).",
    },
    {
      id: "gun_sausage",
      category: "Applicator Gun",
      title: "Aluminum Barrel Sausage Gun (300ml / 600ml)",
      bestFor: "Commercial facade contractors using cost-effective foil sausage packs.",
      details: "Enclosed aluminum barrel with interchangeable nozzles. Can also be converted to cartridge use in seconds.",
      specs: "Accommodates 300ml cartridges and 600ml foil sausages.",
    },
    {
      id: "gun_pneumatic",
      category: "Applicator Gun",
      title: "Pneumatic Air Compressor Gun (600ml)",
      bestFor: "Factory glazing shops & structural curtain wall assembly lines.",
      details: "Air-powered smooth continuous extrusion. Instant pressure dump valve prevents sealant run-on and ensures uniform bead thickness.",
      specs: "Requires 6-8 bar workshop air line. 600ml sausage capacity.",
    },
    {
      id: "vacuum_1",
      category: "Glass Lifter",
      title: "Single Cup Glass Vacuum Lifter",
      bestFor: "Small window panes, mirrors, smooth stone tiles, and automotive glass.",
      details: "Durable aluminum alloy handle with quick-release suction lever. Safe horizontal lifting up to 35 kg.",
      specs: "Cup diameter: 120mm · Load rating: 30-35 kg.",
    },
    {
      id: "vacuum_2",
      category: "Glass Lifter",
      title: "Double Cup Glass Vacuum Lifter",
      bestFor: "Standard architectural window sashes, shower cubicles, and shopfront panes.",
      details: "Dual high-grip natural rubber suction pads. Ergonomic central carrying grip for balanced two-handed control.",
      specs: "Dual 120mm cups · Safe working load: 60-70 kg.",
    },
    {
      id: "vacuum_3",
      category: "Glass Lifter",
      title: "Triple Cup Heavy Glazing Lifter",
      bestFor: "Curtain wall glass panels, heavy DGU units, and thick laminated glass moving.",
      details: "Triangular heavy-duty chassis distributing load across three suction points. Rated for critical site maneuvering.",
      specs: "Triple 120mm cups · Safe working load: 100-110 kg.",
    },
  ];

  const [selectedTool, setSelectedTool] = useState(TOOL_GUIDES[0]);

  /* ------------------------------------------------------------------ */
  /* TAB 6: TRADE INQUIRY FAQS                                          */
  /* ------------------------------------------------------------------ */
  const CALL_FAQS = [
    {
      q: "What payment terms and methods does Beacon Trade accept?",
      a: "As per company standard trade policy, orders are processed against advance payment via Cheque, Cash, NEFT, or RTGS. Tax invoices and dispatch challans are issued upon payment confirmation.",
    },
    {
      q: "Can I collect materials directly from the depot or get site delivery?",
      a: "Both options are available. You can pick up materials directly from our central trade depot in Turbhe MIDC, Navi Mumbai. Alternatively, we dispatch to any site address across Mumbai, Navi Mumbai, and Thane (MMR). Transportation charges apply based on our standard MMR logistics distance chart.",
    },
    {
      q: "How do I calculate the weight of a window to select the right friction stay?",
      a: "Use our trade formula: Width (m) × Length (m) × Glass Thickness (mm) × 2.5 = Window Weight in kg. For example, a 1.2m × 1.5m window with 6mm glass weighs: 1.2 × 1.5 × 6 × 2.5 = 27 kg. A 16\" or 20\" heavy-duty SS304 friction stay is recommended.",
    },
    {
      q: "What is the difference between VHB CWT and VHB SGT tapes?",
      a: "VHB CWT is specifically engineered for ACP (Aluminum Composite Panel) cladding bonding onto metal sub-structures. VHB SGT is structural glazing tape designed to bond glass to structural aluminum frames in curtain wall systems, typically paired with Norton Thermal Spacer tape.",
    },
    {
      q: "When should I choose Compact Solid vs Multiwall Polycarbonate?",
      a: "Choose Compact / Solid Polycarbonate when you need crystal clarity like glass (machine guards, transparent partitions, sound barriers). Choose Multiwall (fluted honeycomb) for exterior roofing, balcony canopies, and terrace skylights where structural rigidity, light diffusion, and heat deflection are paramount.",
    },
    {
      q: "What essential accessories do I need when ordering ACP sheets?",
      a: "A complete job set requires: 3M VHB CWT tape, weatherproofing silicone sealant (DOW 789 or Neutral Plus), closed-cell backer rod for joint backing, self-drilling screws for sub-frame cleats, and masking tape for clean silicone joints.",
    },
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      {/* ----------------- Top Domain Navigator ----------------- */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:overflow-visible">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`group flex min-h-[58px] shrink-0 items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer active:scale-[0.98] sm:min-w-0 sm:flex-col sm:items-start sm:gap-1.5 sm:p-3.5 ${
                active
                  ? "border-secondary bg-secondary/15 text-white shadow-[0_0_20px_rgba(245,158,11,0.22)] ring-1 ring-secondary/40"
                  : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/35 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2 w-full justify-between">
                <span
                  className={`material-symbols-outlined text-[22px] transition-transform duration-200 group-hover:scale-110 ${
                    active ? "text-secondary" : "text-white/70"
                  }`}
                >
                  {t.icon}
                </span>
                <span
                  className={`hidden text-[11px] font-semibold uppercase tracking-wider sm:inline-block ${
                    active ? "text-amber-300" : "text-slate-300"
                  }`}
                >
                  {t.kicker}
                </span>
              </div>
              <span className="font-sans text-xs sm:text-sm font-semibold text-white tracking-normal leading-snug whitespace-nowrap sm:whitespace-normal">
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ----------------- Tab Content Panels ----------------- */}
      <AnimatePresence mode="wait">
        {/* ============================================================== */}
        {/* TAB 1: SILICONES & SEALANTS                                    */}
        {/* ============================================================== */}
        {tab === "sealant" && (
          <motion.div
            key="sealant"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-7">
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-xl">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                  Step-by-Step Joint Specifier
                </span>
                <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Select your substrate and joint location to identify the certified structural or weatherproofing sealant.
                </p>
              </div>

              {/* Step 1: Surface */}
              <div
                className={`rounded-lg border p-4 sm:p-5 transition-opacity ${
                  sealantStep < 1 ? "border-white/10 opacity-45" : "border-white/20 bg-white/[0.06]"
                }`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      sealantSel.surface ? "bg-secondary text-slate-900" : "bg-white/20 text-white"
                    }`}
                  >
                    {sealantSel.surface ? (
                      <span className="material-symbols-outlined text-[17px]">check</span>
                    ) : (
                      "1"
                    )}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-white tracking-normal">
                    What substrate are you sealing or bonding?
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {surfaces.map((s) => (
                    <button
                      key={s}
                      onClick={() => pickSealant("surface", s)}
                      className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-all cursor-pointer active:scale-95 ${
                        sealantSel.surface === s
                          ? "border-secondary bg-secondary font-semibold text-slate-900 shadow-md shadow-secondary/20"
                          : "border-white/25 bg-white/[0.04] text-white hover:border-secondary/70 hover:bg-white/10"
                      }`}
                    >
                      {SURFACE_LABELS[s] ?? s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Location */}
              <div
                className={`rounded-lg border p-4 sm:p-5 transition-opacity ${
                  sealantStep < 2 ? "border-white/10 opacity-45" : "border-white/20 bg-white/[0.06]"
                }`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      sealantSel.location ? "bg-secondary text-slate-900" : "bg-white/20 text-white"
                    }`}
                  >
                    {sealantSel.location ? (
                      <span className="material-symbols-outlined text-[17px]">check</span>
                    ) : (
                      "2"
                    )}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-white tracking-normal">
                    Where is the joint located?
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(sealantStep < 2 ? [] : locations).map((l) => (
                    <button
                      key={l}
                      onClick={() => pickSealant("location", l)}
                      className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-all cursor-pointer active:scale-95 ${
                        sealantSel.location === l
                          ? "border-secondary bg-secondary font-semibold text-slate-900 shadow-md shadow-secondary/20"
                          : "border-white/25 bg-white/[0.04] text-white hover:border-secondary/70 hover:bg-white/10"
                      }`}
                    >
                      {LOCATION_LABELS[l] ?? l}
                    </button>
                  ))}
                  {sealantStep < 2 && (
                    <span className="py-2 text-xs sm:text-sm text-slate-300 font-medium">
                      Answer Question 1 first to reveal compatible locations
                    </span>
                  )}
                </div>
              </div>

              {/* Step 3: Use */}
              <div
                className={`rounded-lg border p-4 sm:p-5 transition-opacity ${
                  sealantStep < 3 ? "border-white/10 opacity-45" : "border-white/20 bg-white/[0.06]"
                }`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      sealantSel.use ? "bg-secondary text-slate-900" : "bg-white/20 text-white"
                    }`}
                  >
                    {sealantSel.use ? (
                      <span className="material-symbols-outlined text-[17px]">check</span>
                    ) : (
                      "3"
                    )}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-white tracking-normal">
                    What performance level is required?
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(sealantStep < 3 ? [] : uses).map((u) => (
                    <button
                      key={u}
                      onClick={() => pickSealant("use", u)}
                      className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-all cursor-pointer active:scale-95 ${
                        sealantSel.use === u
                          ? "border-secondary bg-secondary font-semibold text-slate-900 shadow-md shadow-secondary/20"
                          : "border-white/25 bg-white/[0.04] text-white hover:border-secondary/70 hover:bg-white/10"
                      }`}
                    >
                      {USE_LABELS[u] ?? u}
                    </button>
                  ))}
                  {sealantStep < 3 && (
                    <span className="py-2 text-xs sm:text-sm text-slate-300 font-medium">
                      Answer the questions above first
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Recommendation Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 overflow-hidden rounded-xl border border-white/25 bg-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-2xl">
                <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                    Recommended Spec
                  </span>
                  {sealantSel.surface && (
                    <button
                      onClick={() => setSealantSel({})}
                      className="text-xs sm:text-sm text-slate-300 underline-offset-2 hover:text-white hover:underline cursor-pointer"
                    >
                      Reset Selection
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {sealantMatch ? (
                    <motion.div
                      key={sealantMatch.product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                    >
                      <div className="flex gap-4">
                        <ProductImage
                          src={sealantMatch.product.images[0]?.url}
                          alt={sealantMatch.product.name}
                          code={sealantMatch.product.code}
                          className="h-20 w-20 shrink-0 rounded-lg sm:h-24 sm:w-24 border border-white/15 bg-white/5"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold uppercase tracking-wider text-secondary">
                            {sealantMatch.product.brandName}
                          </div>
                          <h4 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                            {sealantMatch.product.name}
                          </h4>
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="rounded border border-dashed border-white/40 px-2.5 py-0.5 font-mono text-xs text-slate-200">
                              {sealantMatch.product.code}
                            </span>
                            <StockBadge status={sealantMatch.product.stock.status} />
                          </div>
                        </div>
                      </div>

                      {sealantMatch.advice && (
                        <p className="mt-4 flex gap-2.5 rounded-lg bg-secondary/15 p-3.5 text-sm leading-relaxed text-slate-100 border border-secondary/30">
                          <span className="material-symbols-outlined shrink-0 text-[20px] text-secondary">
                            lightbulb
                          </span>
                          <span>{sealantMatch.advice}</span>
                        </p>
                      )}

                      {/* Required Fitting Accessories Checklist */}
                      <div className="mt-4 rounded-lg border border-white/20 bg-white/[0.05] p-4">
                        <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">checklist</span>
                          Essential Accessories Checklist
                        </span>
                        <ul className="mt-2.5 space-y-2 text-sm text-slate-200 leading-relaxed">
                          <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                            Silicone Applicator Gun (Red Heavy-Duty 300ml or Sausage 600ml)
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                            Closed-Cell PE Backer Rod (joint depth controller)
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                            Masking Tape (prevents smearing on frame/glass)
                          </li>
                        </ul>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <button
                          onClick={() =>
                            addItem({
                              productId: sealantMatch.product.id,
                              name: sealantMatch.product.name,
                              code: sealantMatch.product.code,
                              brandName: sealantMatch.product.brandName,
                              unit: sealantMatch.product.quoteUnit,
                              href: routes.product(sealantMatch.product),
                              image: sealantMatch.product.images[0]?.url,
                            })
                          }
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm sm:text-base font-bold text-slate-900 transition hover:bg-amber-400 active:scale-[0.98] cursor-pointer shadow-lg shadow-secondary/20"
                        >
                          <span className="material-symbols-outlined text-[19px]">
                            {getQty(sealantMatch.product.id) ? "check_circle" : "add_circle"}
                          </span>
                          {getQty(sealantMatch.product.id)
                            ? `In Quote List · ${getQty(sealantMatch.product.id)}`
                            : "Add to Quote List"}
                        </button>
                        <div className="grid grid-cols-2 gap-2.5">
                          <Link
                            href={routes.product(sealantMatch.product)}
                            className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                          >
                            <span className="material-symbols-outlined text-[17px]">description</span>
                            Full Specs
                          </Link>
                          <a
                            href={waLink(
                              `Hello Beacon Trade, I need availability & pricing for ${sealantMatch.product.name} (${sealantMatch.product.code}) for ${
                                SURFACE_LABELS[sealantMatch.surface] ?? sealantMatch.surface
                              }, ${LOCATION_LABELS[sealantMatch.location] ?? sealantMatch.location}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                          >
                            <span className="material-symbols-outlined text-[17px]">chat</span>
                            Ask on WhatsApp
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-10 text-center"
                    >
                      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/10 text-secondary mb-3.5">
                        <span className="material-symbols-outlined text-[32px]">
                          touch_app
                        </span>
                      </div>
                      <p className="mx-auto max-w-[34ch] text-sm sm:text-base text-slate-200 leading-relaxed">
                        Answer the three questions on the left to get your certified sealant match and accessories checklist.
                      </p>
                      <a
                        href={waLink("Hello Beacon Trade, I need assistance choosing the right silicone sealant.")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        <span className="material-symbols-outlined text-[18px]">chat</span>
                        WhatsApp An Engineer
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: TAPES & BONDING                                         */}
        {/* ============================================================== */}
        {tab === "tape" && (
          <motion.div
            key="tape"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-7">
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-xl">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                  Specialized Bonding &amp; Masking Tapes
                </span>
                <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Select your application to find out the exact tape specification (VHB CWT, SGT, Spacer or Mirror Mounting).
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {TAPE_OPTIONS.map((t) => {
                  const active = selectedTape.id === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTape(t)}
                      className={`rounded-lg border p-4 text-left transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "border-secondary bg-secondary/15 text-white shadow-md shadow-secondary/10 ring-1 ring-secondary/40"
                          : "border-white/15 bg-white/[0.05] text-white/80 hover:border-white/30 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm sm:text-base font-semibold text-white tracking-normal">
                          {t.title}
                        </span>
                        {active && (
                          <span className="material-symbols-outlined text-[19px] text-secondary">
                            check_circle
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                        {t.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Tape specifications summary box */}
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-base sm:text-lg font-bold text-white tracking-normal">
                    {selectedTape.title} Details
                  </h4>
                  <span className="rounded bg-secondary/20 px-2.5 py-1 text-xs font-bold text-secondary">
                    Standard Spec
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{selectedTape.desc}</p>
                <div className="space-y-2 pt-2.5 border-t border-white/10">
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-300">
                    Key Performance Highlights:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {selectedTape.features.map((f, i) => (
                      <div key={i} className="rounded-md bg-black/30 p-2.5 text-xs sm:text-sm text-slate-100 flex items-center gap-2 border border-white/10">
                        <span className="material-symbols-outlined text-[16px] text-secondary shrink-0">check</span>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Tape Spec Card & Accessories */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 overflow-hidden rounded-xl border border-white/25 bg-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-2xl space-y-4">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary block">
                  Recommended Tape Specification
                </span>

                <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-300">Selected Grade</span>
                  <h4 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                    {selectedTape.spec}
                  </h4>
                </div>

                <div className="rounded-lg border border-white/20 bg-white/[0.05] p-4">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5 mb-2.5">
                    <span className="material-symbols-outlined text-[16px]">build_circle</span>
                    Required Fitting Accessories
                  </span>
                  <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                    {selectedTape.accessories.map((a, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={routes.search(selectedTape.searchQuery)}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm sm:text-base font-bold text-slate-900 transition hover:bg-amber-400 shadow-md shadow-secondary/20"
                  >
                    <span className="material-symbols-outlined text-[19px]">inventory_2</span>
                    Browse {selectedTape.searchQuery} Range in Catalog
                  </Link>
                  <a
                    href={waLink(
                      `Hello Beacon Trade, I need pricing & availability for: ${selectedTape.spec} for ${selectedTape.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    <span className="material-symbols-outlined text-[17px]">chat</span>
                    Ask Rates on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: WINDOW HARDWARE & FRICTION STAY CALC                    */}
        {/* ============================================================== */}
        {tab === "hardware" && (
          <motion.div
            key="hardware"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-7">
              {/* Sub-tab toggle */}
              <div className="flex gap-1.5 p-1 rounded-lg bg-white/[0.08] border border-white/20 w-fit">
                <button
                  onClick={() => setHardwareSubTab("stay_calc")}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold uppercase tracking-wide transition-all cursor-pointer ${
                    hardwareSubTab === "stay_calc"
                      ? "bg-secondary text-slate-900 shadow-md"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  Friction Stay &amp; Weight Calculator
                </button>
                <button
                  onClick={() => setHardwareSubTab("handles")}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold uppercase tracking-wide transition-all cursor-pointer ${
                    hardwareSubTab === "handles"
                      ? "bg-secondary text-slate-900 shadow-md"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  Handles &amp; Frame Hardware
                </button>
              </div>

              {hardwareSubTab === "stay_calc" ? (
                <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-6 space-y-5">
                  <div className="border-b border-white/15 pb-3">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                      Window Load &amp; Sizing Calculator
                    </span>
                    <h4 className="text-lg sm:text-xl font-bold text-white mt-1 tracking-normal">
                      Calculate Window Weight &amp; Friction Stay Size
                    </h4>
                    <p className="mt-1.5 text-sm sm:text-base text-slate-200">
                      Standard trade formula: <span className="font-mono text-secondary font-semibold">Width (m) × Length (m) × Thickness (mm) × 2.5 = Weight (kg)</span>
                    </p>
                  </div>

                  {/* Inputs */}
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium uppercase tracking-wider text-slate-200 mb-1.5">
                        Window Width (meters)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.2"
                        max="3.5"
                        value={windowWidth}
                        onChange={(e) => setWindowWidth(parseFloat(e.target.value) || 0)}
                        className="w-full rounded-lg border border-white/30 bg-black/40 px-3.5 py-2.5 font-mono text-sm sm:text-base text-white focus:border-secondary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium uppercase tracking-wider text-slate-200 mb-1.5">
                        Window Height / Length (m)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.2"
                        max="3.5"
                        value={windowHeight}
                        onChange={(e) => setWindowHeight(parseFloat(e.target.value) || 0)}
                        className="w-full rounded-lg border border-white/30 bg-black/40 px-3.5 py-2.5 font-mono text-sm sm:text-base text-white focus:border-secondary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium uppercase tracking-wider text-slate-200 mb-1.5">
                        Glass Thickness (mm)
                      </label>
                      <select
                        value={glassThickness}
                        onChange={(e) => setGlassThickness(parseInt(e.target.value))}
                        className="w-full rounded-lg border border-white/30 bg-black/50 px-3.5 py-2.5 font-mono text-sm sm:text-base text-white focus:border-secondary focus:outline-none"
                      >
                        <option value={4} className="bg-slate-900">4 mm Single Glass</option>
                        <option value={5} className="bg-slate-900">5 mm Single Glass</option>
                        <option value={6} className="bg-slate-900">6 mm Toughened Glass</option>
                        <option value={8} className="bg-slate-900">8 mm Toughened Glass</option>
                        <option value={10} className="bg-slate-900">10 mm Commercial Glass</option>
                        <option value={12} className="bg-slate-900">12 mm Heavy Glass / DGU</option>
                        <option value={18} className="bg-slate-900">18 mm Double Glazed Unit</option>
                      </select>
                    </div>
                  </div>

                  {/* Calculated Stats Banner */}
                  <div className="rounded-lg bg-gradient-to-r from-secondary/25 via-secondary/10 to-transparent p-4 border border-secondary/40 flex items-center justify-between">
                    <div>
                      <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-secondary">
                        Calculated Sash Glass Weight
                      </span>
                      <div className="text-3xl sm:text-4xl font-bold text-white mt-1">
                        {calculatedWeight} <span className="text-lg text-secondary">kg</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-300 uppercase tracking-wider">Recommended Stay</span>
                      <div className="text-base sm:text-lg font-bold text-secondary mt-1">
                        {recommendedStay.size.split(" ")[0]} Stay
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {HARDWARE_ITEMS.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-white/20 bg-white/[0.06] p-4 text-left space-y-2"
                    >
                      <span className="rounded bg-secondary/20 px-2.5 py-1 text-xs font-bold uppercase text-secondary">
                        {h.use}
                      </span>
                      <h4 className="text-base font-semibold text-white tracking-normal">
                        {h.title}
                      </h4>
                      <p className="text-sm text-slate-200 leading-relaxed">{h.spec}</p>
                      <p className="text-xs sm:text-sm text-slate-300 pt-1.5 border-t border-white/10">
                        {h.advice}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Stay Match & Hardware Action Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 overflow-hidden rounded-xl border border-white/25 bg-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-2xl space-y-4">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary block">
                  Hardware Recommendation
                </span>

                <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                  <span className="text-xs font-mono uppercase tracking-wider text-secondary">
                    Stay Specification
                  </span>
                  <h4 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                    {recommendedStay.size}
                  </h4>
                  <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">{recommendedStay.desc}</p>
                  <div className="mt-2.5 text-sm font-mono text-secondary font-semibold">
                    Rated Load: {recommendedStay.capacity}
                  </div>
                </div>

                <div className="rounded-lg border border-white/20 bg-white/[0.05] p-4">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5 mb-2.5">
                    <span className="material-symbols-outlined text-[16px]">checklist</span>
                    Recommended Window Assembly Set
                  </span>
                  <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                      <span>{recommendedStay.size} (SS304 Rust-Proof)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                      <span>Single Point Cockspur or Z-Handle</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                      <span>PU Expanding Foam (frame gap insulation)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                      <span>SS Self-Tapping Fastening Screws</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={routes.search("Friction Stay")}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm sm:text-base font-bold text-slate-900 transition hover:bg-amber-400 shadow-md shadow-secondary/20"
                  >
                    <span className="material-symbols-outlined text-[19px]">inventory_2</span>
                    Browse Hinges &amp; Handles Range
                  </Link>
                  <a
                    href={waLink(
                      `Hello Beacon Trade, I need ${recommendedStay.size} for window dimensions ${windowWidth}m x ${windowHeight}m (${calculatedWeight} kg). Please share quote & stock.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    <span className="material-symbols-outlined text-[17px]">chat</span>
                    Verify Stay with Engineer on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: ACP & POLYCARBONATE SHEETS                              */}
        {/* ============================================================== */}
        {tab === "sheets" && (
          <motion.div
            key="sheets"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-7">
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-xl">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                  Architectural Sheets Specifier
                </span>
                <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Select between Polycarbonate (Solid Glass-look vs Multiwall Roofing) and ACP Cladding (Exterior PVDF vs Interior).
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {SHEET_GUIDES.map((s) => {
                  const active = selectedSheet.id === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSheet(s)}
                      className={`rounded-lg border p-4 text-left transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "border-secondary bg-secondary/15 text-white shadow-md shadow-secondary/10 ring-1 ring-secondary/40"
                          : "border-white/15 bg-white/[0.05] text-white/80 hover:border-white/30 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="rounded bg-secondary/20 px-2.5 py-0.5 text-xs font-bold uppercase text-secondary">
                          {s.category}
                        </span>
                        {active && (
                          <span className="material-symbols-outlined text-[19px] text-secondary">
                            check_circle
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm sm:text-base font-semibold text-white tracking-normal">
                        {s.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                        {s.appearance}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Selected Sheet technical card */}
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 space-y-3">
                <h4 className="text-base sm:text-lg font-bold text-white tracking-normal">
                  {selectedSheet.title} Applications
                </h4>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{selectedSheet.uses}</p>
                <div className="grid gap-3 pt-2.5 border-t border-white/10 sm:grid-cols-2 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-1">
                      Available Thicknesses
                    </span>
                    <span className="font-mono text-slate-100">{selectedSheet.thicknesses}</span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-1">
                      Colors &amp; Sizes
                    </span>
                    <span className="text-slate-100">{selectedSheet.colors}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Sheet Accessories Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 overflow-hidden rounded-xl border border-white/25 bg-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-2xl space-y-4">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary block">
                  Sheet &amp; Installation Spec
                </span>

                <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                  <span className="text-xs font-mono uppercase tracking-wider text-secondary">
                    {selectedSheet.category}
                  </span>
                  <h4 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                    {selectedSheet.title}
                  </h4>
                  <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">{selectedSheet.appearance}</p>
                </div>

                <div className="rounded-lg border border-white/20 bg-white/[0.05] p-4">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5 mb-2.5">
                    <span className="material-symbols-outlined text-[16px]">hardware</span>
                    Mandatory Installation Accessories
                  </span>
                  <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                    {selectedSheet.accessories.map((a, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={routes.search(selectedSheet.category)}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm sm:text-base font-bold text-slate-900 transition hover:bg-amber-400 shadow-md shadow-secondary/20"
                  >
                    <span className="material-symbols-outlined text-[19px]">grid_view</span>
                    Browse {selectedSheet.category} in Catalog
                  </Link>
                  <a
                    href={waLink(
                      `Hello Beacon Trade, I need pricing and sheet availability for: ${selectedSheet.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    <span className="material-symbols-outlined text-[17px]">chat</span>
                    Ask Sheet Rates on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: TOOLS & LIFTERS                                         */}
        {/* ============================================================== */}
        {tab === "tools" && (
          <motion.div
            key="tools"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-7">
              <div className="rounded-lg border border-white/20 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-xl">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                  Applicator Guns &amp; Glass Suction Lifters
                </span>
                <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Select the appropriate silicone dispensing tool or glass vacuum holder based on project volume and glass panel weight.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {TOOL_GUIDES.map((tool) => {
                  const active = selectedTool.id === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool)}
                      className={`rounded-lg border p-4 text-left transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "border-secondary bg-secondary/15 text-white shadow-md shadow-secondary/10 ring-1 ring-secondary/40"
                          : "border-white/15 bg-white/[0.05] text-white/80 hover:border-white/30 hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="rounded bg-secondary/20 px-2.5 py-0.5 text-xs font-bold uppercase text-secondary">
                        {tool.category}
                      </span>
                      <h4 className="text-sm sm:text-base font-semibold text-white mt-1.5 tracking-normal">
                        {tool.title}
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                        {tool.bestFor}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Tool details */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 overflow-hidden rounded-xl border border-white/25 bg-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-2xl space-y-4">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary block">
                  Equipment Specification
                </span>

                <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                  <span className="text-xs font-mono uppercase tracking-wider text-secondary">
                    {selectedTool.category}
                  </span>
                  <h4 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                    {selectedTool.title}
                  </h4>
                  <p className="mt-2 text-sm text-slate-200 leading-relaxed">{selectedTool.details}</p>
                </div>

                <div className="rounded-lg border border-white/20 bg-white/[0.05] p-4 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-secondary block mb-1">
                    Technical Capacity
                  </span>
                  <span className="font-mono text-slate-100">{selectedTool.specs}</span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={routes.search(selectedTool.category.includes("Gun") ? "Gun" : "Vacuum")}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm sm:text-base font-bold text-slate-900 transition hover:bg-amber-400 shadow-md shadow-secondary/20"
                  >
                    <span className="material-symbols-outlined text-[19px]">build</span>
                    Browse Tools in Catalog
                  </Link>
                  <a
                    href={waLink(`Hello Beacon Trade, I need pricing for: ${selectedTool.title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    <span className="material-symbols-outlined text-[17px]">chat</span>
                    Ask Rates on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* TAB 6: TRADE INQUIRY FAQS                                      */}
        {/* ============================================================== */}
        {tab === "faqs" && (
          <motion.div
            key="faqs"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 max-w-4xl mx-auto"
          >
            <div className="rounded-lg border border-white/20 bg-white/[0.06] p-5 sm:p-6 backdrop-blur-xl text-center">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-secondary">
                Customer &amp; Contractor Checklist
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5 tracking-normal">
                Frequently Answered Trade Questions
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
                Direct answers to standard questions on payments, depot collection, site dispatch across MMR, and material formulas.
              </p>
            </div>

            <div className="space-y-3">
              {CALL_FAQS.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className="rounded-lg border border-white/20 bg-white/[0.06] overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-white text-sm sm:text-base font-semibold tracking-normal transition hover:text-secondary cursor-pointer gap-3"
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary/20 text-secondary text-xs font-mono font-bold shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{faq.q}</span>
                      </span>
                      <span
                        className="material-symbols-outlined text-[20px] text-secondary shrink-0 transition-transform duration-200"
                        style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}
                      >
                        expand_more
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 text-sm sm:text-base text-slate-200 leading-relaxed border-t border-white/10">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-4">
              <a
                href={waLink("Hello Beacon Trade, I have a technical question regarding materials and dispatch.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-secondary px-6 text-sm sm:text-base font-bold text-slate-900 shadow-lg shadow-secondary/20 hover:bg-amber-400 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]">chat</span>
                Have a Different Question? WhatsApp Our Desk
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
