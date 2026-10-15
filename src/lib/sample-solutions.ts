import { categories, products, rules } from "./sample-data";
import type { ApplicationDTO, ApplicationItemDTO, ProjectCardDTO, SolutionsPageData } from "./types";

/**
 * Builds applications dynamically so there is ZERO module evaluation order dependency.
 * Uses real brochure models: EFS 3080, FH 100, FH 943, EPF 701, EPF 702, EPF 712, EPF 1706.
 */
function buildApplications(): ApplicationDTO[] {
  const allProducts = Array.isArray(products) ? products : [];
  const allCategories = Array.isArray(categories) ? categories : [];

  const P = (code: string) => allProducts.find((p) => p.code === code);
  const C = (name: string) => {
    const c = allCategories.find((x) => x.name === name);
    return c ? { name: c.name, slug: c.slug, icon: c.icon, productCount: c.productCount } : undefined;
  };

  const it = (id: string, label: string, x: Partial<ApplicationItemDTO>): ApplicationItemDTO => ({
    id,
    label,
    quantity: 1,
    unit: "pcs",
    optional: false,
    ...x,
  });

  return [
    {
      id: "structural-glazing",
      slug: "structural-glazing",
      name: "Structural Glazing",
      showSealantHelper: true,
      summary: "Bond glass to aluminium frames for curtain walls and façades.",
      description:
        "A structural glazing joint depends on four things working together: the structural sealant, the glazing tape that holds the glass while it cures, the spacer that sets the joint, and the backer rod that controls sealant depth.",
      items: [
        it("sg1", "Structural sealant", {
          product: P("DOW-995"),
          quantity: 10,
          unit: "sausage",
          note: "Check the joint size before ordering. IS / ASTM C1184 compliant.",
        }),
        it("sg2", "Structural glazing tape", {
          product: P("3M-VHB-G23F"),
          quantity: 4,
          unit: "roll",
          note: "Genuine 3M VHB double-sided structural spacer tape.",
        }),
        it("sg3", "Spacer tape", {
          product: P("TS-SPC-01"),
          quantity: 4,
          unit: "roll",
        }),
        it("sg4", "Backer rod", {
          product: P("BR-PE-25"),
          quantity: 2,
          unit: "roll",
        }),
        it("sg5", "Applicator gun", {
          product: P("GUN-HVY-600"),
          optional: true,
          note: "Skip if your site fabrication team already has applicator guns.",
        }),
      ],
    },
    {
      id: "acp-cladding",
      slug: "acp-cladding",
      name: "ACP Cladding",
      showSealantHelper: true,
      summary: "Aluminium composite panel cladding, from sheet to final seal.",
      description:
        "Everything for fixing and sealing ACP façades: the sheets, the curtain wall tape behind them, a weather sealant for joints, backer rod and fasteners.",
      items: [
        it("ac1", "ACP sheets", {
          product: P("TB-ACP-4"),
          quantity: 20,
          unit: "sheet",
          note: "Sizes, thicknesses and colours to be confirmed upon order.",
        }),
        it("ac2", "ACP curtain wall tape", {
          category: C("Tapes"),
          quantity: 4,
          unit: "roll",
        }),
        it("ac3", "Weather sealant", {
          product: P("DOW-789"),
          quantity: 12,
          unit: "cartridge",
        }),
        it("ac4", "Backer rod", {
          product: P("BR-PE-25"),
          quantity: 2,
          unit: "roll",
        }),
        it("ac5", "Fasteners", {
          product: P("HT-SDS-304"),
          quantity: 2,
          unit: "box",
        }),
      ],
    },
    {
      id: "windows-and-doors",
      slug: "windows-and-doors",
      name: "Windows and Doors",
      showSealantHelper: true,
      summary: "Hardware, fixings and sealing for aluminium windows and doors.",
      description:
        "A complete fabrication pack for aluminium windows: friction stays and handles, fasteners, a neutral sealant for the frame joints and a gun to apply it.",
      items: [
        it("wd1", "Window friction stay", {
          product: P("FH 943") ?? P("MCY-THUNDER"),
          quantity: 10,
          unit: "set",
          note: "Enox FH 943 heavy-duty SS304 friction stay (or McCoy Thunder).",
        }),
        it("wd2", "Fasteners", {
          product: P("HT-SDS-304"),
          quantity: 1,
          unit: "box",
        }),
        it("wd3", "Weatherproofing sealant", {
          product: P("DOW-789"),
          quantity: 6,
          unit: "cartridge",
        }),
        it("wd4", "Applicator gun", {
          product: P("GUN-HVY-600"),
          optional: true,
        }),
      ],
    },
    {
      id: "glass-doors",
      slug: "glass-doors",
      name: "Glass Doors",
      showSealantHelper: false,
      summary: "Fittings and fixing for frameless glass doors and partitions.",
      description:
        "Genuine Enox architectural hardware set: EFS 3080 hydraulic floor spring, EPF 701 & 702 patch fittings, EPF 712 corner patch lock, and EPF 1706 overpanel connector.",
      items: [
        it("gd1", "Enox Floor Spring", {
          product: P("EFS 3080") ?? P("FH 100"),
          quantity: 2,
          unit: "set",
          note: "Enox EFS 3080 hydraulic floor spring tested to 500,000 cycles.",
        }),
        it("gd2", "Enox Top Patch Fitting", {
          product: P("EPF 701"),
          quantity: 2,
          unit: "set",
          note: "Enox EPF 701 top patch fitting with pivot.",
        }),
        it("gd3", "Enox Bottom Patch Fitting", {
          product: P("EPF 702"),
          quantity: 2,
          unit: "set",
          note: "Enox EPF 702 bottom patch fitting for floor spring spindle.",
        }),
        it("gd4", "Enox Corner Patch Lock", {
          product: P("EPF 712"),
          quantity: 2,
          unit: "set",
          optional: true,
          note: "Enox EPF 712 security corner patch lock with cylinder.",
        }),
        it("gd5", "Enox Overpanel Connector", {
          product: P("EPF 1706"),
          quantity: 2,
          unit: "set",
          optional: true,
          note: "Enox EPF 1706 overpanel & side panel connector with pivot pin.",
        }),
        it("gd6", "Perimeter silicone sealant", {
          product: P("DOW-789"),
          quantity: 4,
          unit: "cartridge",
        }),
        it("gd7", "Vacuum glass holders", {
          category: C("Accessories"),
          optional: true,
          note: "Suction lifters for safe frameless glass panel installation.",
        }),
      ],
    },
    {
      id: "roofing",
      slug: "roofing",
      name: "Roofing",
      showSealantHelper: true,
      summary: "Polycarbonate and sheet roofing with fasteners and sealant.",
      description:
        "Sheets, corrosion-resistant fasteners and a flexible polyurethane sealant for the laps and edges.",
      items: [
        it("rf1", "Polycarbonate sheets", {
          category: C("ACP & Sheets"),
          quantity: 10,
          unit: "sheet",
          note: "Thickness and size to be confirmed.",
        }),
        it("rf2", "Fasteners", {
          product: P("HT-SDS-304"),
          quantity: 2,
          unit: "box",
        }),
        it("rf3", "Sealant", {
          product: P("BOSS-PU50"),
          quantity: 8,
          unit: "cartridge",
        }),
      ],
    },
  ];
}

/** Reference projects */
export const projects: ProjectCardDTO[] = [
  {
    id: "pr1",
    slug: "sample-curtain-wall",
    title: "Commercial Curtain Wall Glazing",
    location: "Turbhe MIDC, Navi Mumbai",
    scope: "DOWSIL™ 995 Structural sealant & 3M VHB glazing tape supplied",
    applicationIds: ["structural-glazing"],
  },
  {
    id: "pr2",
    slug: "sample-acp-facade",
    title: "Corporate Tower ACP Façade",
    location: "Thane - Belapur Corridor",
    scope: "Timex Bond ACP sheets, tape and DOWSIL™ 789 sealant supplied",
    applicationIds: ["acp-cladding"],
  },
  {
    id: "pr3",
    slug: "sample-glass-entrance",
    title: "Corporate Lobby Frameless Glass Entrance",
    location: "Vashi, Navi Mumbai",
    scope: "Enox EFS 3080 floor springs & EPF patch fittings supplied",
    applicationIds: ["glass-doors"],
  },
];

export async function getSolutionsPageData(): Promise<SolutionsPageData> {
  const applications = buildApplications();
  const allCategories = Array.isArray(categories) ? categories : [];
  const allRules = Array.isArray(rules) ? rules : [];

  return {
    applications,
    rules: allRules,
    projects,
    categories: allCategories.map((c) => ({ name: c.name, slug: c.slug })),
  };
}
