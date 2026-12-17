export type ServiceCategory = "interior" | "exterior";

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  title: string;
  description: string;
  highlightsTitle: string;
  highlights: string[];
  images: string[];
  icon: string;
  tag: string;
}

export const INTERIOR_HERO_IMAGES = [
  { src: "/services/interior/gypsum-false-ceiling.png", label: "Gypsum False Ceiling & Partitions" },
  { src: "/services/interior/baffle-ceiling.png", label: "Acoustic Baffle Ceilings" },
  { src: "/services/interior/raised-access-flooring.png", label: "Raised Access Flooring" },
  { src: "/services/interior/glass-partition.png", label: "Modular Glass Partitions" },
  { src: "/services/interior/stretch-ceiling.png", label: "Stretch Ceiling Systems" },
  { src: "/services/interior/metal-ceilings.png", label: "Architectural Metal Ceilings" },
];

export const EXTERIOR_HERO_IMAGES = [
  { src: "/services/exterior/aluminium-composite-panel.png", label: "Aluminium Composite Panel (ACP)" },
  { src: "/services/exterior/pu-stone-cladding.png", label: "PU Stone Cladding" },
  { src: "/services/exterior/neo-thermal-insulation.png", label: "Neo Thermal Insulation" },
  { src: "/services/exterior/roofing-shingles.png", label: "Architectural Roofing Shingles" },
  { src: "/services/exterior/vox-infratop-soffit.png", label: "Vox Infratop Soffit & Ceiling" },
  { src: "/services/exterior/solar-system.png", label: "Solar System Integration" },
];

export const INTERIOR_SERVICES: ServiceItem[] = [
  {
    id: "fiber-cement-board",
    category: "interior",
    title: "Fiber Cement Board — Ceiling & Partition",
    tag: "Dry Construction",
    icon: "view_module",
    images: [
      "/services/interior/fiber-cement-board.png",
      "/services/interior/gypsum-false-ceiling.png",
      "/services/interior/acoustic-soundproofing.png",
      "/services/interior/metal-ceilings.png",
    ],
    description:
      "A versatile building board made from cement, sand, and cellulose fibers, pressed and cured under high pressure. Ideal for dry construction in both wet and dry areas, offering fire resistance, moisture protection, and durability.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Non-combustible",
      "Excellent acoustic & thermal insulation",
      "High dimensional stability",
      "Suitable for interior & exterior use",
      "Termite and moisture resistant",
    ],
  },
  {
    id: "raised-access-flooring",
    category: "interior",
    title: "Raised Access Flooring System",
    tag: "Infrastructure",
    icon: "grid_on",
    images: [
      "/services/interior/raised-access-flooring.png",
      "/services/interior/spc-flooring.png",
      "/services/interior/glass-partition.png",
      "/services/interior/metal-ceilings.png",
    ],
    description:
      "A modular floor system of removable panels supported on adjustable pedestals, creating a concealed space beneath for electrical cabling, HVAC ducts, and data networks. Ideal for environments requiring flexibility, service accessibility, and modern infrastructure integration.",
    highlightsTitle: "Available Panel Types",
    highlights: [
      "Cement Infilled Steel: Strong, fire-resistant (most common)",
      "Calcium Sulphate Core: Eco-friendly, better acoustics & fire rating",
      "Woodcore: Lightweight & economical for offices",
      "Aluminum Panels: Corrosion-resistant, ideal for clean rooms & labs",
      "Perforated Panels: 20–60% open area for airflow in data centers",
    ],
  },
  {
    id: "metal-ceilings",
    category: "interior",
    title: "Metal Ceilings",
    tag: "Commercial & Transit",
    icon: "roofing",
    images: [
      "/services/interior/metal-ceilings.png",
      "/services/interior/baffle-ceiling.png",
      "/services/interior/stretch-ceiling.png",
      "/services/interior/gypsum-false-ceiling.png",
    ],
    description:
      "Aluminium or galvanized steel panels installed in suspended grid systems to create durable, clean, and professional ceiling solutions. Widely used in airports, metros, hospitals, malls, and commercial spaces for both function and aesthetics.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Highly durable & corrosion-resistant",
      "Moisture and bacteria-resistant — ideal for healthcare spaces",
      "Easy to clean and maintain",
      "Allows quick access to concealed ceiling services",
      "Modern, industrial, and premium appearance",
      "Low maintenance & long service life",
    ],
  },
  {
    id: "spc-flooring",
    category: "interior",
    title: "(SPC) Stone Plastic Composite Flooring",
    tag: "Rigid Core Flooring",
    icon: "layers",
    images: [
      "/services/interior/spc-flooring.png",
      "/services/interior/raised-access-flooring.png",
      "/services/interior/glass-partition.png",
      "/services/interior/acoustic-soundproofing.png",
    ],
    description:
      "A next-generation rigid core flooring made from a stone-polymer composite of limestone, PVC, and stabilizers. Offers the look of natural wood or stone with enhanced durability, water resistance, and low maintenance.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "100% waterproof",
      "Scratch & stain-resistant",
      "Quick, glue-free installation",
      "Comfortable underfoot with sound absorption",
      "Stable under temperature changes",
      "Realistic natural wood/stone look",
    ],
  },
  {
    id: "gypsum-false-ceiling",
    category: "interior",
    title: "Gypsum False Ceiling & Partition Systems",
    tag: "Drywall & Ceilings",
    icon: "architecture",
    images: [
      "/services/interior/gypsum-false-ceiling.png",
      "/services/interior/stretch-ceiling.png",
      "/services/interior/baffle-ceiling.png",
      "/services/interior/fiber-cement-board.png",
    ],
    description:
      "Lightweight construction using gypsum boards (plasterboard/drywall) made from calcium sulfate panels with paper facing. Used for smooth, fire-rated, soundproof, and thermally insulated ceilings and partitions in modern interiors.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Quick, clean, and efficient installation",
      "Lightweight but strong",
      "Ideal for layered and recessed lighting designs",
      "Easy to repair or modify",
      "Fire, sound, and thermal insulation available",
    ],
  },
  {
    id: "baffle-ceiling",
    category: "interior",
    title: "Baffle Ceiling & Acoustic Baffle Ceiling",
    tag: "Architectural Acoustics",
    icon: "graphic_eq",
    images: [
      "/services/interior/baffle-ceiling.png",
      "/services/interior/acoustic-soundproofing.png",
      "/services/interior/metal-ceilings.png",
      "/services/interior/stretch-ceiling.png",
    ],
    description:
      "Vertically suspended linear panels in an open-cell arrangement for acoustic control and modern aesthetics. Made from aluminium, uPVC-coated MDF, or steel, these ceilings combine sound absorption, design flexibility, and durability. Perfect for lobbies, airports, and commercial spaces.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Excellent acoustic performance with premium look",
      "Modular design for quick, easy installation",
      "Conceals MEP services while allowing airflow",
      "Fire-rated and moisture-resistant options available",
    ],
  },
  {
    id: "knauf-armstrong-ceilings",
    category: "interior",
    title: "Knauf / Armstrong False Ceiling Systems",
    tag: "Modular Grid Systems",
    icon: "dashboard",
    images: [
      "/services/interior/metal-ceilings.png",
      "/services/interior/gypsum-false-ceiling.png",
      "/services/interior/baffle-ceiling.png",
      "/services/interior/acoustic-soundproofing.png",
    ],
    description:
      "Premium modular ceiling solutions from leading brands. Consist of pre-fabricated ceiling tiles supported on a metal grid framework. Widely used in commercial, institutional, and public spaces for improved aesthetics, acoustics, and service accessibility.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Quick, modular installation",
      "Easy access to overhead utilities",
      "Wide range of textures, patterns & finishes",
      "Acoustic & fire-rated options",
      "Environmentally friendly material options available",
    ],
  },
  {
    id: "hilux-shera-boards",
    category: "interior",
    title: "Hilux Calcium Silicate & Shera Fiber Cement Board",
    tag: "High-Performance Boards",
    icon: "shield",
    images: [
      "/services/interior/fiber-cement-board.png",
      "/services/interior/gypsum-false-ceiling.png",
      "/services/interior/raised-access-flooring.png",
      "/services/interior/glass-partition.png",
    ],
    description:
      "High-performance cement-reinforced boards designed for partitions, ceilings, wall cladding, and exteriors. Hilux Board is made from calcium silicate (lightweight with high fire resistance), while Shera Board is a strong, durable fiber cement board for interior & exterior use.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Highly fire-resistant",
      "Moisture, rot, and insect resistant",
      "Excellent sound insulation properties",
      "Can be painted, tiled, or finished in multiple ways",
      "Suitable for both interior & exterior applications",
    ],
  },
  {
    id: "stretch-ceiling",
    category: "interior",
    title: "Stretch Ceiling",
    tag: "Bespoke Lighting & Finish",
    icon: "light_mode",
    images: [
      "/services/interior/stretch-ceiling.png",
      "/services/interior/gypsum-false-ceiling.png",
      "/services/interior/baffle-ceiling.png",
      "/services/interior/glass-partition.png",
    ],
    description:
      "Tensioned membrane ceiling systems engineered for modern, customizable interior aesthetics, seamless integration with backlit and architectural lighting, and rapid installation without dust or heavy disruption.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Modern & customizable look with flexible shapes & designs",
      "Quick & clean installation; conceals wires & imperfections",
      "Water & moisture resistant, durable & low maintenance",
      "Compatible with all lighting & improves acoustics",
      "Fire-retardant & safe",
    ],
  },
  {
    id: "glass-partition",
    category: "interior",
    title: "Glass Partition Systems",
    tag: "Workspace Solutions",
    icon: "door_sliding",
    images: [
      "/services/interior/glass-partition.png",
      "/services/interior/acoustic-soundproofing.png",
      "/services/interior/raised-access-flooring.png",
      "/services/interior/spc-flooring.png",
    ],
    description:
      "Architectural glass partition systems that create clean acoustic separation for offices, boardrooms, and commercial interiors while preserving natural daylight and open spatial flow.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Allow natural light, reducing energy use",
      "Modern and professional appearance",
      "Create separation without making spaces feel closed",
      "Offer sound insulation (with acoustic glass)",
      "Customizable (frosted, tinted, branded) & reusable for flexible layouts",
    ],
  },
  {
    id: "acoustic-soundproofing",
    category: "interior",
    title: "Acoustic & Soundproofing Solutions",
    tag: "Noise Control",
    icon: "hearing",
    images: [
      "/services/interior/acoustic-soundproofing.png",
      "/services/interior/baffle-ceiling.png",
      "/services/interior/glass-partition.png",
      "/services/interior/fiber-cement-board.png",
    ],
    description:
      "Targeted acoustic treatment and soundproofing assemblies engineered to control echo, reverberation, and cross-room noise transfer across residential, commercial, educational, and hospitality environments.",
    highlightsTitle: "Ideal Environments",
    highlights: [
      "Homes: Peace & privacy",
      "Offices: Focus & productivity",
      "Studios / Theaters: Clear sound & echo control",
      "Schools: Better learning environment",
      "Restaurants & Hospitals: Comfortable ambiance, calm & quiet",
    ],
  },
];

export const EXTERIOR_SERVICES: ServiceItem[] = [
  {
    id: "neo-thermal-insulation",
    category: "exterior",
    title: "Neo Thermal Insulation",
    tag: "Radiant Heat Barrier",
    icon: "thermostat",
    images: [
      "/services/exterior/neo-thermal-insulation.png",
      "/services/exterior/roofing-shingles.png",
      "/services/exterior/aluminium-composite-panel.png",
      "/services/exterior/solar-system.png",
    ],
    description:
      "A reflective insulation material made from single or double-layer polyethylene air bubbles sandwiched between aluminum foil sheets. It reduces heat transfer by reflecting up to 97% radiant heat and acts as an excellent vapor barrier.",
    highlightsTitle: "Suitable For",
    highlights: [
      "Industrial & Commercial Buildings",
      "Residential Projects",
      "Pre-Engineered Buildings (PEB)",
      "Reflects up to 97% radiant heat & acts as a vapor barrier",
    ],
  },
  {
    id: "pu-stone-cladding",
    category: "exterior",
    title: "PU (Polyurethane) Stone Cladding",
    tag: "Architectural Facades",
    icon: "foundation",
    images: [
      "/services/exterior/pu-stone-cladding.png",
      "/services/exterior/aluminium-composite-panel.png",
      "/services/exterior/vox-infratop-soffit.png",
      "/services/exterior/roofing-shingles.png",
    ],
    description:
      "Lightweight, pre-molded panels replicating natural stone, brick, slate, wood, and more. Made from high-density PU foam with a durable, weather-resistant outer coat. Suitable for both indoor & outdoor applications where aesthetics, insulation, and quick installation are key.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Ultra-lightweight & easy to transport",
      "Installation up to 70% faster than natural stone",
      "Built-in thermal insulation for energy savings",
      "No grouting/sealing required in most systems",
      "Long-lasting color, weather, mold & mildew resistance",
    ],
  },
  {
    id: "aluminium-composite-panel",
    category: "exterior",
    title: "Aluminium Composite Panel (ACP)",
    tag: "Exterior Cladding",
    icon: "apartment",
    images: [
      "/services/exterior/aluminium-composite-panel.png",
      "/services/exterior/pu-stone-cladding.png",
      "/services/exterior/vox-infratop-soffit.png",
      "/services/exterior/neo-thermal-insulation.png",
    ],
    description:
      "A cladding material made of two thin aluminium sheets bonded to a polyethylene (PE) or FR-rated mineral core. Used for facades, signage, and interiors, ACP combines lightweight construction with structural stability and a premium finish.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Smooth, high-quality finish",
      "Wide design variety — metallic, solid, marble, wood, mirror",
      "Lightweight & easy to install",
      "Resistant to weather, UV rays, and corrosion",
      "Cost-effective & low maintenance",
    ],
  },
  {
    id: "roofing-shingles",
    category: "exterior",
    title: "Roofing Shingles",
    tag: "Sloped Roofing",
    icon: "home",
    images: [
      "/services/exterior/roofing-shingles.png",
      "/services/exterior/neo-thermal-insulation.png",
      "/services/exterior/vox-infratop-soffit.png",
      "/services/exterior/solar-system.png",
    ],
    description:
      "Overlapping flat roof coverings made from asphalt, fiberglass, or bitumen. Designed for water resistance and a decorative finish on sloped roofs. Commonly used for villas, resorts, and residential homes.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Wide variety of colors & textures",
      "Durable & long-lasting performance",
      "UV-resistant & fully waterproof",
      "Noise-reducing in rain",
      "Lightweight & easy to install",
    ],
  },
  {
    id: "vox-infratop-soffit",
    category: "exterior",
    title: "Vox Infratop — Premium Soffit & Ceiling System",
    tag: "Soffits & Eaves",
    icon: "balcony",
    images: [
      "/services/exterior/vox-infratop-soffit.png",
      "/services/exterior/pu-stone-cladding.png",
      "/services/exterior/acoustic-grg-ceiling.png",
      "/services/exterior/roofing-shingles.png",
    ],
    description:
      "A high-grade PVC panel system designed for both indoor and outdoor ceilings, eaves, balconies, terraces, and patios. Combines aesthetic appeal with durability and low maintenance for modern architectural spaces.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Durable & fully weatherproof",
      "Resistant to rot, insects, & mold",
      "Lightweight & easy to install",
      "Realistic natural wood-look options available",
      "No repainting or heavy maintenance required",
    ],
  },
  {
    id: "acoustic-grg-ceiling",
    category: "exterior",
    title: "Acoustic GRG False Ceiling",
    tag: "Custom Molded Ceilings",
    icon: "waves",
    images: [
      "/services/exterior/acoustic-grg-ceiling.png",
      "/services/exterior/vox-infratop-soffit.png",
      "/services/exterior/aluminium-composite-panel.png",
      "/services/exterior/pu-stone-cladding.png",
    ],
    description:
      "A suspended ceiling system made from Glass Reinforced Gypsum (GRG) panels designed for sound absorption and acoustic control. GRG combines high-strength gypsum plaster with glass fiber reinforcement, making it lightweight, durable, and easy to mold into custom shapes.",
    highlightsTitle: "Key Advantages",
    highlights: [
      "Excellent sound absorption",
      "Fire-resistant & moisture-resistant",
      "Custom design possibilities (curves, domes, patterns)",
      "Easy to install & maintain",
    ],
  },
  {
    id: "solar-system",
    category: "exterior",
    title: "Solar System Services",
    tag: "Clean Energy",
    icon: "solar_power",
    images: [
      "/services/exterior/solar-system.png",
      "/services/exterior/neo-thermal-insulation.png",
      "/services/exterior/roofing-shingles.png",
      "/services/exterior/aluminium-composite-panel.png",
    ],
    description:
      "End-to-end commercial, industrial, and residential solar power integration—from engineering design and consultation to installation, monitoring, and long-term maintenance.",
    highlightsTitle: "Service Scope",
    highlights: [
      "Design & Consultation",
      "Installation, Maintenance & Repairs",
      "Monitoring & Optimization",
      "Hybrid & Off-Grid Solutions",
    ],
  },
];
