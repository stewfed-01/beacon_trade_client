"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Hero from '../components/Hero';
import BrandMarquee from '../components/BrandMarquee';

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Home() {
  const [quoteCount, setQuoteCount] = useState(0);
  const [toast, setToast] = useState({ visible: false, title: "", desc: "" });
  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [specState, setSpecState] = useState({
    step1: "Glass-to-Aluminium",
    step2: "High-Rise-Windload",
    step3: "Fast-Structural",
  });

  const specDatabase = {
    "Glass-to-Aluminium": {
      title: "DOWSIL™ 995 Structural Silicone",
      desc: "High-modulus architectural silicone elastomer specifically designed for structural glass bonding to bare or anodized aluminium facade sections under high wind pressures.",
      std: "ASTM C1184 / IS 2553 Class 1",
      primer: "Dow 1200 OS primer (for unanodized metal)",
      stock: "4,200 sausages available in Turbhe MIDC",
    },
    "Glass-to-Glass": {
      title: "DOWSIL™ 888 Silicone / Glass Fin Seal",
      desc: "Crystal optical clarity silicone or high-modulus neutral cure adhesive ideal for point-fixed glass fin butt joints and total vision system (TVS) portals.",
      std: "ASTM C920 Class 50",
      primer: "None required on polished glass edges",
      stock: "1,850 tubes in stock",
    },
    "ACP-to-Masonry": {
      title: "DOWSIL™ 789 Weatherproofing Sealant",
      desc: "One-part neutral cure silicone sealant delivering unyielding adhesion to porous masonry, precast concrete, and polyester/PVDF coated composite panels.",
      std: "ASTM C920 Type S / Grade NS / Class 50",
      primer: "Optional Dow Primer P for porous concrete",
      stock: "6,400 sausages in stock",
    },
    "Stone-Marble": {
      title: "DOWSIL™ 791 / 991 Non-Staining Sealant",
      desc: "Formulated with zero plasticizer bleeding to eliminate fluid streaks and aesthetic discoloration on Italian marble, travertine, and granite facade claddings.",
      std: "ASTM C1248 Non-Staining Certified",
      primer: "Porosity dependent test recommended",
      stock: "2,900 sausages in stock",
    },
    "Expansion-Joints": {
      title: "Soudal Soudaflex 40 FC / DOWSIL 790",
      desc: "Ultra-low modulus silicone sealant accommodating extreme structural movement (+100% / -50%) without cohesive failure or substrate tear.",
      std: "ISO 11600 Class 25LM",
      primer: "Closed-cell PE backer rod required",
      stock: "3,100 units in stock",
    },
    "Fire-Compartment": {
      title: "Hilti CP 606 / BOSS® 350 Firestop",
      desc: "Intumescent fire-rated acrylic and neutral silicone sealant tested up to 4 hours fire barrier protection for floor slab edge perimeter gaps.",
      std: "UL 2079 / BS 476 Part 20",
      primer: "Mineral wool insulation backer required",
      stock: "980 cartridges in stock",
    },
  };

  const simulateToast = (title: string, desc: string) => {
    setToast({ visible: true, title, desc });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  };

  const addToQuote = (itemName: string, specDetail: string) => {
    setQuoteCount((prev) => prev + 1);
    simulateToast("Added to RFQ Docket", `${itemName} — ${specDetail}`);
  };

  const toggleSpecModal = () => {
    setSpecModalOpen(!specModalOpen);
  };

  const selectSpec = (stepNum: number, key: string) => {
    setSpecState((prev) => ({
      ...prev,
      [`step${stepNum}`]: key,
    }));
  };

  const activeSpec =
    specDatabase[specState.step1 as keyof typeof specDatabase] ||
    specDatabase["Glass-to-Aluminium"];

  const handleLinkClick = (e: React.MouseEvent, title: string, desc: string) => {
    e.preventDefault();
    simulateToast(title, desc);
  };

  const products = [
    {
      tags: "Structural Silicone Dow DOWSIL 995",
      stock: "4,200 pcs",
      code: "DOW-995-BL",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQTi1Z38d_jQDVgKwxZP9S7-Fa2VZm1VUOFlGWc0jU_qIamg4Z9udxUdpvy7NtOpwlp9x6CIAFv88QUfe38Nwshkm_RyTxubefVRqbOGyl3-KiYHIVx3n3q3mno1mA9OGwL91Hg0F7Q2Gdjuv7wMf1h-wP7D7CM5Kbo8y2M2dff4T0En0nkk0DvevBLt-NJdynCD10yBO_p_Bmg2NhQvfMiwtZmmQQxfLl-wK533cIqsYvk2ob1Gu_",
      badge: "ASTM C1184",
      brand: "Dow Silicones Corporation",
      title: "DOWSIL™ 995 Structural Silicone",
      specs: [
        { label: "Sizes:", value: "600ml Sausage / 310ml" },
        { label: "Colours:", value: "Black, Architectural Grey" },
        { label: "Movement:", value: "±50% Structural Class" },
      ],
      quoteName: "DOWSIL™ 995 Structural Sealant",
      quoteDesc: "600ml Foil - 1 Box (20 units)",
      tdsDesc: "DOWSIL 995 Structural Data File",
    },
    {
      tags: "3M VHB Tape G23F Glazing",
      stock: "380 Rolls",
      code: "3M-VHB-G23F",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZetGNWaVQjHpyRD088wD_Ppv6BrOWStD1un9u-IXUNm2-724t_xAWxA0M_fDoexfxVeS2RtBynoogpdTlTAQDOSMLs2Eeohl35sAzMQCJKHXPpOom5oqCOv_EEMqsiKxHZynvwuF4zdn6PAqYfEVRvlHWmIytgM4myVWAN2_w9fRSdHp59CMT_ouwyangIx1AstLRU42XOaKvphRDjhDPKuSh7_f2n7RrWXkbf-vl_P7wbtxCrr_f",
      badge: "AAMA Verified",
      brand: "3M Commercial Solutions",
      title: "3M™ VHB™ Glazing Tape G23F",
      specs: [
        { label: "Thickness:", value: "2.3mm Closed-Cell Foam" },
        { label: "Roll Widths:", value: "12mm, 19mm, 25mm" },
        { label: "Roll Length:", value: "16.5m Industrial Roll" },
      ],
      quoteName: "3M™ VHB™ Glazing Tape G23F",
      quoteDesc: "19mm x 2.3mm x 16.5m (Ctn of 12)",
      tdsDesc: "3M VHB Technical Brochure",
    },
    {
      tags: "Fischer Anchor Bolts Heavy Duty",
      stock: "8,500 pcs",
      code: "FSC-FH2-15",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4HU-Wly40pfCTCUtj1KMhqG8TimzaIbzXRoxLEgj3hvvRihL0IP4YgWoJz16CS1qbn696gFyS_I_YYjxE7qouzLpgXFB6EXTuQgr9bDuNxuNZI7BvTumsirHupfrQDxJGH17CgBQnpJHfjFp499PCC4puvn0WEQS39hM115fij8bkPubs_1AWycQvMQaaMZINyOObpFk5Y6wMc0cbofB0FGDgSL_kNJ9w-2riX2gW5-OQJqCkxc0z",
      badge: "ETA Option 1",
      brand: "Fischer Fixing Systems",
      title: "Fischer Anchor Bolt FH II High-Perf",
      specs: [
        { label: "Material:", value: "A4 Stainless Steel (316)" },
        { label: "Diameter:", value: "15mm Bore / M10 Thread" },
        { label: "Substrate:", value: "Cracked & Non-Cracked C20" },
      ],
      quoteName: "Fischer High-Performance Anchor FH II",
      quoteDesc: "M10 A4 Stainless - Box of 50",
      tdsDesc: "Fischer ETA Option 1 Calculation",
    },
    {
      tags: "Enox Floor Spring Glass Hardware 150kg",
      stock: "140 Sets",
      code: "ENX-FS-8400",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAigPFqO0sZD0aRdFAD8EMg6RNTnxap8_o6ue5yRhw4N-6c3FbjyKkNhqyoqVFz4jYG3rXKpbDSFLkEOZaN-REws-6ZkKTIT0L2uSiUdXT_RQn6kvf77KsBhFGl7DOfysmqwEa86igTeW13soXXTN2ZGmxVENwiS50U10DAtoO3Qcw5Q2NYeKlRmW79PFbFb-LUpPwilKnkYLm3t4zR0FePlIMdUPOX-feTSNmvQgKZ_LCzuKcmu-1S",
      badge: "EN 1154 Certified",
      brand: "Enox Architectural Hardware",
      title: "Enox Heavy-Duty Floor Spring 150kg",
      specs: [
        { label: "Capacity:", value: "Up to 150kg Glass Panel" },
        { label: "Durability:", value: "500,000 Tested Cycles" },
        { label: "Finish:", value: "SSS Satin Stainless Steel" },
      ],
      quoteName: "Enox Floor Spring FS-8400 (150kg)",
      quoteDesc: "Complete set with SSS plate & pivot",
      tdsDesc: "Enox EN 1154 Spec Sheet",
    },
  ];

  const filteredProducts = products.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.tags.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* Global animated ambient background for Glassmorphism */}
      <div className="fixed inset-0 z-[-1] bg-[#f8fafc] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#ffffff,transparent_80%)]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:32px_32px]"></div>
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/15 blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[150px]"
        />
      </div>

      <header className="fixed top-0 left-0 w-full z-50 flex flex-col">
        <div className="w-full bg-[#1e3a8a] text-white text-[9px] sm:text-[11px] md:text-xs py-1 sm:py-1.5 shadow-md relative z-50">
          <div className="max-w-[1440px] mx-auto px-margin flex flex-row justify-between items-center gap-2">
            <div className="flex items-center gap-3 sm:gap-6 font-label-spec tracking-wider shrink-0">
              <a href="mailto:info@beacontrade.in" className="hidden sm:flex items-center gap-1 sm:gap-1.5 hover:text-secondary transition-colors">
                <span className="material-symbols-outlined text-[12px] sm:text-[14px]">mail</span> info@beacontrade.in
              </a>
              <a href="tel:+912227784090" className="flex items-center gap-1 sm:gap-1.5 hover:text-secondary transition-colors">
                <span className="material-symbols-outlined text-[12px] sm:text-[14px]">call</span> +91 22 2778 4090
              </a>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 font-label-spec tracking-wider opacity-90 truncate justify-end">
              <span className="material-symbols-outlined text-[12px] sm:text-[14px] shrink-0">location_on</span> 
              <span className="truncate"><span className="hidden sm:inline">Turbhe MIDC, </span>Navi Mumbai Hub</span>
            </div>
          </div>
        </div>
        <div className="w-full bg-primary-container/40 backdrop-blur-xl shadow-[0_4px_30px_rgba(5,19,44,0.4)] border-b border-black/5">
          <div className="h-24 max-w-[1440px] mx-auto px-margin flex items-center justify-between gap-space-lg">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-space-md shrink-0"
          >
            <img
              alt="Beacon Trade Brand Logo"
              className="h-16 w-auto object-contain mix-blend-multiply"
              src="/Beacon_Logo.png"
            />
            <div className="flex items-center gap-2">
              <span className="font-headline-sm text-headline-sm tracking-wide uppercase text-slate-900 font-semibold">
                Beacon Trade
              </span>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden xl:flex items-center flex-1 max-w-xs relative"
          >
            <div className="w-full flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-slate-200/40 backdrop-blur-md hover:bg-slate-200/60 transition-all border border-black/5">
              <span className="material-symbols-outlined text-slate-500 text-[18px]">
                search
              </span>
              <input
                className="w-full bg-transparent border-0 outline-none font-body-sm text-body-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                placeholder="Search glass specs, ACP, IS codes..."
                type="text"
              />
            </div>
          </motion.div>
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hidden lg:flex items-center gap-space-xs bg-slate-50est/30 backdrop-blur-md p-1.5 rounded-full border border-black/5"
          >
            <a
              aria-current="page"
              className="px-space-md py-1.5 font-label-lg transition-colors text-secondary bg-slate-200/60 rounded-full"
              href="#"
            >
              Products
            </a>
            {["Solutions", "Brands", "Repairs", "Projects", "About", "Contact"].map((item) => (
              <a
                key={item}
                className="px-space-md py-1.5 font-label-lg text-label-lg text-slate-600 hover:text-slate-900 hover:bg-white/5 transition-colors rounded-full"
                href="#"
              >
                {item}
              </a>
            ))}
          </motion.nav>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-space-sm shrink-0"
          >
            <a
              className="hidden 2xl:flex items-center gap-2 px-space-md py-2 rounded-full bg-slate-200/40 backdrop-blur-md hover:bg-slate-200/60 text-slate-900 font-label-lg text-label-lg transition-all border border-black/5"
              href="tel:+912227784090"
            >
              <span className="material-symbols-outlined text-secondary text-[16px]">
                call
              </span>
              <span>+91 22 2778 4090</span>
            </a>
            <a
              className="group hidden lg:flex items-center gap-2 px-space-lg py-2 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md text-on-secondary shadow-[0_0_20px_rgba(255,186,60,0.35)] transition-all"
              href="#"
            >
              <span className="font-label-lg text-label-lg font-bold">
                Quote List
              </span>
              <motion.span
                key={quoteCount}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center h-5 w-5 rounded-full bg-primary-container text-on-primary text-[11px] font-bold"
              >
                {quoteCount}
              </motion.span>
            </a>
            <div className="hidden lg:flex w-8 h-8 rounded-full bg-primary/20 border border-primary/30 backdrop-blur-md items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-[18px]">
                person
              </span>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 rounded-full bg-slate-200/40 hover:bg-slate-200/80 transition-all border border-black/5 flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-slate-900 text-[24px]">
                {isMobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </motion.div>
        </div>
        
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden w-full bg-slate-50/95 backdrop-blur-3xl border-b border-black/5 overflow-hidden absolute top-full left-0 shadow-[0_20px_40px_rgba(5,19,44,0.1)]"
            >
              <div className="flex flex-col py-4 px-margin gap-4 max-w-[1440px] mx-auto">
                <div className="w-full flex items-center gap-space-xs px-space-md py-2.5 rounded-full bg-slate-200/50 border border-black/5">
                  <span className="material-symbols-outlined text-slate-500 text-[18px]">
                    search
                  </span>
                  <input
                    className="w-full bg-transparent border-0 outline-none font-body-sm text-body-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                    placeholder="Search glass specs, ACP..."
                    type="text"
                  />
                </div>
                
                <a
                  className="flex items-center justify-between px-space-md py-3 rounded-xl bg-secondary/10 hover:bg-secondary/20 border border-secondary/20 text-slate-900 transition-all"
                  href="#"
                >
                  <span className="font-label-lg font-bold">Quote List</span>
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary text-[12px] font-bold shadow-md">
                    {quoteCount}
                  </span>
                </a>

                <nav className="flex flex-col gap-1 mt-2">
                  <a href="#" className="py-3 px-4 font-label-lg font-bold text-secondary bg-primary/5 rounded-xl transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Products</a>
                  {["Solutions", "Brands", "Repairs", "Projects", "About", "Contact"].map((item) => (
                    <a key={item} href="#" className="py-3 px-4 font-label-lg font-semibold text-slate-700 hover:bg-primary/5 hover:text-primary rounded-xl transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                      {item}
                    </a>
                  ))}
                </nav>
                
                <div className="mt-4 pt-4 border-t border-black/10 flex flex-col gap-3 font-label-spec text-slate-600">
                  <a href="mailto:info@beacontrade.in" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">mail</span> info@beacontrade.in
                  </a>
                  <a href="tel:+912227784090" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">call</span> +91 22 2778 4090
                  </a>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">location_on</span> Turbhe MIDC, Navi Mumbai Hub
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </header>

      <main className="w-full pt-32 min-h-screen relative">
        <div className="flex flex-col w-full text-slate-900">

          <AnimatePresence>
            {toast.visible && (
              <motion.div
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="fixed top-32 right-8 z-50 flex items-center gap-space-md bg-slate-300/80 backdrop-blur-xl border border-black/10 px-space-lg py-3 rounded-[18px] shadow-2xl"
              >
                <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-on-secondary shrink-0 shadow-lg">
                  <span className="material-symbols-outlined text-lg">check</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg font-bold text-slate-900">
                    {toast.title}
                  </span>
                  <span className="font-body-sm text-body-sm text-slate-600">
                    {toast.desc}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SECTION 1: HERO SECTION */}
          <Hero />

          {/* SECTION 2: CONTINUOUS BRAND MARQUEE */}
          <BrandMarquee />

          {/* SECTION 3: APPLICATION BENTO GRID */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full bg-slate-100/20 backdrop-blur-xl border-b border-black/5 py-24 relative overflow-hidden"
          >
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#aec6ff_1px,transparent_1px),linear-gradient(to_bottom,#aec6ff_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
            <div className="max-w-[1440px] mx-auto px-margin relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-3">
                    <span>Project-Centric Logistics</span>
                  </div>
                  <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
                    Start with the Job, <br className="hidden sm:inline" />
                    <span className="text-secondary">Not the Catalogue.</span>
                  </h2>
                </div>
                <p className="font-body-md text-body-md text-slate-600 max-w-md">
                  Curated job-site packs engineered to match complete trade
                  specifications. Pick your installation scope and stage all
                  compatible components instantly.
                </p>
              </div>

              <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter">
                {/* Tile 1 */}
                <motion.div variants={cardVariants} className="lg:col-span-7 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 lg:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all">
                  <div className="flex flex-col space-y-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                        Scope: 01
                      </span>
                      <span className="font-label-spec text-label-spec text-slate-500 uppercase tracking-wider">
                        IS 2553 Compliant Bundle
                      </span>
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold">
                      Structural Glazing Assemblies
                    </h3>
                    <p className="font-body-md text-body-md text-slate-600 max-w-lg">
                      Engineered high-movement bonding for unitized curtain walls,
                      structural silicone sealant bites, and glass fins.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {[
                        "DOWSIL™ 995 Structural Sealant",
                        "3M™ VHB™ Glazing Tape",
                        "EPDM Structural Spacers",
                        "Neoprene Setting Blocks",
                        "Aluminium Cleats & Brackets",
                      ].map((chip) => (
                        <span key={chip} className="px-3 py-1.5 rounded-full bg-slate-100/60 border border-black/5 font-label-md text-label-md text-slate-900">
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 pt-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-7 rounded-[14px] overflow-hidden aspect-[16/9] relative">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Unitized Glazing Line" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBdmU1vk2-5J9pNrAXimi37i9Xmumt4J-qPAxOQh96o_tT9_SnEzLPIqQZE2xopcHswFCWgcLaYJDA5iuNDodbN_Yae5dEDGiFIPpdQjeE35zP52EetPSEyJvwGVowVagCtm8Yu5F_2iJwp9ykxiL7Vtgl3SLWuu1grLJvArORJKacUg0V9a0haFWMR5TuKN1aiNkSzxIAuoaIG7do9NRbj90yOVKOg4zrwGPoIkQ4RFcI7vHoEGSt0" />
                    </div>
                    <div className="sm:col-span-5 flex flex-col justify-end gap-3">
                      <div className="text-xs text-slate-600 font-label-spec">
                        EST. DISPATCH TIME: <span className="text-secondary font-bold">TODAY 4:00 PM</span>
                      </div>
                      <button className="w-full py-3 px-5 rounded-full bg-secondary hover:bg-secondary-fixed text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all flex items-center justify-center gap-2" onClick={() => addToQuote("Bundle: Structural Glazing Pack", "DOWSIL 995 + 3M VHB + Spacers")}>
                        <span className="material-symbols-outlined text-[18px]">playlist_add</span>
                        <span>Add Set to Quote</span>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Tile 2 */}
                <motion.div variants={cardVariants} className="lg:col-span-5 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 lg:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                        Scope: 02
                      </span>
                      <span className="font-label-spec text-label-spec text-slate-500 uppercase">
                        Fire-Retardant FR-Grade
                      </span>
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold">
                      ACP Cladding Systems
                    </h3>
                    <p className="font-body-sm text-body-sm text-slate-600">
                      Full installation package for external ventilated facades,
                      soffits, and architectural canopies.
                    </p>
                    <div className="rounded-[14px] overflow-hidden aspect-[2/1] relative">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Subframe Cladding" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA0Ndk1nd5uHCUqLdzbJ7r7BSV0DlmcLWyNQgTugs__rzzlFwOk4qPznnIwPbeNh_veHlaQRUpS2R8xtBEsgHJ3x_zDJ-hp9-MAh7jhIbTFqtFrCwJBita80zsrb3QhWGn6XEOYKyFYqOuOsdJsj-FIfq7kqO0_0KkHGC-k48C-U5am2jQaN2xMZnFgSwRPphgu8iBThfWTGctl3zb8JaXGpU7mpsJvhmorjhthnEqi8vaBd8KbpRZc" />
                    </div>
                    <div className="text-xs text-slate-600">
                      Includes: Alstrong/Timex FR Sheets, SS Rivets, Non-Staining Weatherseal, Concrete Anchors.
                    </div>
                  </div>
                  <div className="mt-6 pt-4">
                    <button className="w-full py-3 px-5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg font-semibold transition-all flex items-center justify-center gap-2" onClick={() => addToQuote("Bundle: ACP Cladding System", "Sheets + SS Rivets + Neutral Weatherseal")}>
                      <span className="material-symbols-outlined text-secondary text-[18px]">add_circle</span>
                      <span>Add Set to Quote</span>
                    </button>
                  </div>
                </motion.div>

                {/* Additional Tiles */}
                {[
                  {
                    scope: "03", scopeName: "Weatherproof", title: "Windows & Doors Hardware",
                    desc: "High-cycle casement friction stays, precision multi-point locking rods, and EPDM gaskets for airtight seal.",
                    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbW7ebz3MwMOc7K62uyv0QjU_0TzUHJynpWLRTJDUQr8t-qTB_uq0Ykw8cthkvFbL_qTIyd25fwqIjfs-eUScWpP9K0b1pz2wfIfmZUlm_ONcwl5yvS2lYM2aFsumP1kgWZLOHRR7B6PJ9D1sLbDWs4AUJF76PRzsZivMsQnh9X0enPoG19KlK68LcIICEsH2B3ZG_S3nQYobma1D4B9IYfUxp-ZHB7SoHsMJUrODH9OEb9JpD16P1",
                    qTitle: "Bundle: Window Hardware Pack", qDesc: "Friction Stays + Multi-point locks + EPDM"
                  },
                  {
                    scope: "04", scopeName: "Interior Architecture", title: "Frameless Glass & Partitions",
                    desc: "Patch fittings, 150kg rated floor springs, spider fittings, and acoustic glazing channels for commercial cabins.",
                    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBTUJ5K3njK4aemrDJtN52KCuHT52L94nyTrBxgxjr4MOWYYTgc_YIc78RDrGrfLvw5Ku0Wg7LY49LH6RmXAA75PT3L1bhSjKQuL42ZkhTeQUcRMU0JaG41OBLUAWVlele7HgqKZ-U9SeZjWCL-maZ8bWX2njmIL7m4mNzq3bqcsBxYZtDblMdmQFzA5Fl3KBru4LQevoAJkO6R6Wes9kQhqs82pCTM0_J_dDy_4f74jYqusnVPTjUu",
                    qTitle: "Bundle: Glass Partition Pack", qDesc: "Patch Fittings + Hydraulic Floor Springs"
                  },
                  {
                    scope: "05", scopeName: "Industrial Sheds", title: "Industrial & Polycarbonate Roofing",
                    desc: "Corrosion-resistant self-drilling fasteners, EPDM bonded vulcanized washers, and high-expansion weatherseals.",
                    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7jX2FhsdfptOUlDS2ZBNzF-Um24uliVScBNhgbpojWNhYm6W7IaHI-OaXOGUQ9OoDf3f4_6pxu0C4fqAwmv-QVPvSeE0aKQ0pBzdnMbU3vqV7TZM8vT4HUumiqan8wpEPH076H4TAgAwzxU98kjORNfbhK1Xnr_rImH8TNKW74Hegw_5KUQIp9eTutTdpGR5wmlHySo2uo8Ooi7WDQYZ4BVJslK9XlY_Az6SWGh58KMFLPsS66BbS",
                    qTitle: "Bundle: Industrial Roofing Fasteners", qDesc: "Self-drilling screws + EPDM bonded washers"
                  }
                ].map((item, idx) => (
                  <motion.div key={idx} variants={cardVariants} className="lg:col-span-4 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 flex flex-col justify-between shadow-xl group hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-slate-200/60 font-label-spec text-label-spec uppercase tracking-wider text-secondary">
                          Scope: {item.scope}
                        </span>
                        <span className="font-label-spec text-label-spec text-slate-500 uppercase">
                          {item.scopeName}
                        </span>
                      </div>
                      <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                        {item.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-slate-600">
                        {item.desc}
                      </p>
                      <div className="rounded-[14px] overflow-hidden aspect-[16/9] relative">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.title} src={item.img} />
                      </div>
                    </div>
                    <div className="mt-6">
                      <button className="w-full py-3 px-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center justify-center gap-2" onClick={() => addToQuote(item.qTitle, item.qDesc)}>
                        <span className="material-symbols-outlined text-secondary text-[18px]">add_circle</span>
                        <span>Add Set to Quote</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.section>

          {/* SECTION 4: SEARCH & QUICK-SPEC BAND */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full bg-slate-50/30 backdrop-blur-md py-12 relative shadow-lg"
            id="quick-spec-section"
          >
            <div className="max-w-[1440px] mx-auto px-margin">
              <div className="bg-slate-100/50 backdrop-blur-2xl border border-black/10 p-6 lg:p-8 rounded-[18px] shadow-2xl flex flex-col gap-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <span className="font-label-spec text-label-spec uppercase tracking-widest text-secondary font-semibold">
                      Immediate Stock Lookup
                    </span>
                    <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                      Search Central Inventory &amp; IS Standards
                    </h3>
                  </div>
                  <div className="font-label-md text-label-md text-slate-500">
                    Showing stock across 4,200 SKU lines in Navi Mumbai Depots
                  </div>
                </div>
                <div className="relative w-full">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-secondary text-2xl">search</span>
                  </div>
                  <input
                    className="w-full pl-12 pr-36 py-4 rounded-[10px] bg-slate-300/60 border border-black/5 text-slate-900 placeholder:text-slate-600 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-inner backdrop-blur-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product name, trade code, or spec: 995, VHB, G23F, EN 8400, ETA Option 1, DOWSIL..."
                    type="text"
                  />
                  <button className="absolute right-2 top-2 bottom-2 px-6 rounded-full bg-secondary/90 backdrop-blur-md border border-secondary hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold transition-all">
                    Find SKU
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-label-spec text-label-spec text-slate-500 uppercase mr-2">
                    Quick Tags:
                  </span>
                  {["Structural Silicone", "Weatherproof", "VHB", "EPDM", "Anchor", "Floor Spring"].map((tag) => (
                    <button key={tag} className="filter-chip px-3 py-1.5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-md text-label-md transition-all" onClick={() => setSearchQuery(tag)}>
                      {tag}
                    </button>
                  ))}
                  <button className="filter-chip px-3 py-1.5 rounded-full bg-slate-300/80 text-secondary font-label-md text-label-md transition-all border border-black/5" onClick={() => setSearchQuery("")}>
                    Show All
                  </button>
                </div>
              </div>
            </div>
          </motion.section>

          {/* SECTION 5: FEATURED SPECIFICATION PRODUCTS */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full bg-transparent py-20 relative"
          >
            <div className="max-w-[1440px] mx-auto px-margin">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-2">
                    <span>Verified High-Volume Trade Lines</span>
                  </div>
                  <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
                    Core Specifications in Stock
                  </h2>
                </div>
                <p className="font-body-md text-body-md text-slate-600 max-w-sm">
                  Navi Mumbai ready-to-load quantities. Batch numbers tested for elongation, Shore A hardness, and wind-load shear.
                </p>
              </div>

              <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
                <AnimatePresence>
                  {filteredProducts.map((p, idx) => (
                    <motion.div
                      key={p.code}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      className="product-card bg-slate-200/40 backdrop-blur-2xl border border-black/10 rounded-[18px] p-5 shadow-xl flex flex-col justify-between hover:shadow-[0_8px_30px_rgba(255,186,60,0.2)] hover:border-secondary/30 transition-all duration-300"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary font-label-spec text-label-spec uppercase font-bold">
                            In-Stock: {p.stock}
                          </span>
                          <span className="font-label-spec text-label-spec text-slate-500">Code: {p.code}</span>
                        </div>
                        <div className="w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-slate-50est/50 mb-4 relative">
                          <img className="w-full h-full object-cover mix-blend-multiply" alt={p.title} src={p.img} />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-50est/80 backdrop-blur-md text-[10px] uppercase font-label-spec tracking-wider text-secondary">
                            {p.badge}
                          </span>
                        </div>
                        <div className="text-xs uppercase font-label-spec text-primary tracking-wider mb-1">{p.brand}</div>
                        <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-bold leading-tight mb-2">{p.title}</h4>
                        <div className="space-y-1.5 text-xs font-body-sm text-slate-600 py-2 bg-slate-100/40 rounded-xl px-3 mb-4">
                          {p.specs.map((spec, sIdx) => (
                            <div key={sIdx} className="flex justify-between">
                              <span>{spec.label}</span>
                              <span className="text-slate-900 font-medium">{spec.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2 pt-2">
                        <button className="w-full py-2.5 px-4 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all flex items-center justify-center gap-2" onClick={() => addToQuote(p.quoteName, p.quoteDesc)}>
                          <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                          <span>Add to Quote</span>
                        </button>
                        <a className="w-full py-2 px-4 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-100 text-slate-900 font-label-md text-label-md transition-all flex items-center justify-center gap-1.5" href="#" onClick={(e) => handleLinkClick(e, "TDS Loaded", p.tdsDesc)}>
                          <span className="material-symbols-outlined text-[15px] text-slate-500">description</span>
                          <span>Datasheet (PDF)</span>
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.section>

          {/* SECTION 6: "WHICH SEALANT DO I NEED?" INTERACTIVE SPECIFIER */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full py-24 relative overflow-hidden bg-slate-50est/30 backdrop-blur-lg border-y border-black/5"
          >
            <div className="absolute inset-0 z-0">
              <img className="w-full h-full object-cover opacity-10" alt="Interior perspective looking up through a multi-story geometric atrium skylight" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCpk6LWNiZ1dXIxXS5UfrPYCWcNiEbWVQTAbv8YmPBjSXhAjNTEZK365hY0eBF1VLY7DmsP70BL3XqbmMP_zd1sazVZfD1S6ZrpG__mUIhqtHr2WGvm5ap1GHT2002Ez_qCDD7C7aWFiYwONIb8rVFsyVuH7wx2re0Pfr6rIzGjC_wtK4dhowJIWHQ7voiC49wILe_GU8ZjnaTqcBVUrPZRTLqnW2I8sXy99XZczbleKMblRglZgrqj" />
              <div className="absolute inset-0 bg-gradient-to-b from-surface-container-lowest/50 via-background/80 to-surface-container-lowest/50 backdrop-blur-sm"></div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin relative z-10">
              <div className="text-center max-w-2xl mx-auto mb-14">
                <span className="px-4 py-1.5 rounded-full bg-slate-100/60 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary inline-block mb-3">
                  Interactive Engineering Selector
                </span>
                <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
                  Which Sealant Do I Need?
                </h2>
                <p className="font-body-md text-body-md text-slate-600 mt-2">
                  Pick your joint conditions in 3 steps to isolate the compliant silicone specification with ASTM and IS cross-certification.
                </p>
              </div>

              <div className="bg-slate-100/40 backdrop-blur-2xl border border-black/10 rounded-[22px] p-6 lg:p-10 shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-8">
                    {/* Step 1 */}
                    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">1</span>
                        <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">Select Substrates &amp; Bonding Faces</h4>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {[
                          { key: "Glass-to-Aluminium", label: "Glass to Aluminium", sub: "Unitized or stick curtain wall" },
                          { key: "Glass-to-Glass", label: "Glass to Glass", sub: "Fin glazing & butt joints" },
                          { key: "ACP-to-Masonry", label: "ACP to Masonry", sub: "Perimeter flashing joint" },
                          { key: "Stone-Marble", label: "Stone & Marble", sub: "Non-staining natural granite" },
                          { key: "Expansion-Joints", label: "Expansion Joints", sub: "High movement ±50% exterior" },
                          { key: "Fire-Compartment", label: "Fire-Rated Gap", sub: "Up to 4-hour intumescent" },
                        ].map((opt) => (
                          <motion.button
                            variants={cardVariants}
                            key={opt.key}
                            className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${specState.step1 === opt.key ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]" : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                              }`}
                            onClick={() => selectSpec(1, opt.key)}
                          >
                            <div className={`font-bold text-sm ${specState.step1 === opt.key ? "text-secondary" : ""}`}>{opt.label}</div>
                            <div className="text-[11px] text-slate-600">{opt.sub}</div>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>

                    {/* Step 2 */}
                    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">2</span>
                        <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">Location &amp; Exposure Level</h4>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {[
                          { key: "High-Rise-Windload", label: "Exterior High Windload", sub: "Zone 3/4 coastal Mumbai gust" },
                          { key: "Interior-Cleanroom", label: "Interior Cleanroom", sub: "Low VOC / pharma grade" },
                          { key: "Wet-Sanitary", label: "Wet & Sanitary Area", sub: "Anti-fungal mildew resistant" },
                        ].map((opt) => (
                          <motion.button
                            variants={cardVariants}
                            key={opt.key}
                            className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${specState.step2 === opt.key ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]" : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                              }`}
                            onClick={() => selectSpec(2, opt.key)}
                          >
                            <div className={`font-bold text-sm ${specState.step2 === opt.key ? "text-secondary" : ""}`}>{opt.label}</div>
                            <div className="text-[11px] text-slate-600">{opt.sub}</div>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>

                    {/* Step 3 */}
                    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-on-secondary font-label-spec text-label-spec font-bold">3</span>
                        <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-semibold">Movement &amp; Cure Requirements</h4>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {[
                          { key: "Fast-Structural", label: "High Structural Tensile", sub: "High bite load resistance" },
                          { key: "High-Movement", label: "Extreme Joint Movement", sub: "Low modulus ±50% flexibility" },
                          { key: "Non-Staining", label: "Neutral Non-Staining", sub: "Zero fluid streaking on stone" },
                        ].map((opt) => (
                          <motion.button
                            variants={cardVariants}
                            key={opt.key}
                            className={`text-left p-3 rounded-xl text-xs font-body-sm transition-all border ${specState.step3 === opt.key ? "bg-slate-200/80 border-secondary/50 text-slate-900 shadow-[0_0_15px_rgba(255,186,60,0.1)]" : "bg-slate-100/40 border-black/5 hover:bg-slate-300/60 text-slate-900"
                              }`}
                            onClick={() => selectSpec(3, opt.key)}
                          >
                            <div className={`font-bold text-sm ${specState.step3 === opt.key ? "text-secondary" : ""}`}>{opt.label}</div>
                            <div className="text-[11px] text-slate-600">{opt.sub}</div>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={activeSpec.title} // Animate on change
                    className="lg:col-span-4 bg-slate-200/60 backdrop-blur-xl border border-black/10 rounded-[18px] p-6 shadow-2xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3">
                        <span className="font-label-spec text-label-spec text-secondary uppercase tracking-widest font-bold">
                          Engineered Match
                        </span>
                        <span className="h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_8px_#ffba3c]"></span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50est/50 border border-black/5 mb-4">
                        <span className="font-label-spec text-[10px] text-slate-500 uppercase">Match Confidence:</span>
                        <div className="text-sm font-bold text-primary">100% Tested Substrate Compatibility</div>
                      </div>
                      <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">{activeSpec.title}</h3>
                      <p className="font-body-sm text-body-sm text-slate-600 mt-2 mb-4">{activeSpec.desc}</p>
                      <div className="space-y-2 text-xs font-body-sm bg-slate-100/40 border border-black/5 p-3 rounded-xl mb-4">
                        <div className="flex justify-between"><span className="text-slate-500">Standard:</span><span className="text-slate-900 font-semibold">{activeSpec.std}</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Recommended Primer:</span><span className="text-slate-900 font-semibold">{activeSpec.primer}</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Navi Mumbai Stock:</span><span className="text-secondary font-bold">{activeSpec.stock}</span></div>
                      </div>
                    </div>
                    <div className="space-y-2 pt-2">
                      <button className="w-full py-3 px-5 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-lg transition-all flex items-center justify-center gap-2" onClick={() => addToQuote(activeSpec.title, "Recommended Engineering Spec")}>
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                        <span>Add Spec to Quote List</span>
                      </button>
                      <button className="w-full py-2 px-4 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-md text-label-md transition-all" onClick={() => simulateToast("Bite Calculation Requested", "Senior engineer will reach out within 1 hour.")}>
                        Request Joint Bite Calculation
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* SECTION 7: WHY BEACON */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full bg-slate-100/20 backdrop-blur-lg border-b border-black/5 py-24 relative overflow-hidden"
          >
            <div className="max-w-[1440px] mx-auto px-margin">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                <div>
                  <span className="px-3.5 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary inline-block mb-3">
                    Infrastructure Advantage
                  </span>
                  <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
                    Why Contractors Build with Beacon
                  </h2>
                </div>
                <p className="font-body-md text-body-md text-slate-600 max-w-sm">
                  Navi Mumbai’s strategic physical hub eliminates site stalling and material delays on high-stake commercial deadlines.
                </p>
              </div>
              <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
                {[
                  { icon: "warehouse", title: "25,000 Sq Ft Central Depot", desc: "Turbhe MIDC master hub stocking large-scale project reserves of structural silicone, gaskets, and heavy fasteners to eliminate site downtime.", sub: "Zero Lead-Time Delay" },
                  { icon: "verified_user", title: "100% Genuine Direct Batches", desc: "Every drum, cartridge, and roll ships with original Manufacturer Test Certificates (MTC), expiry dates logged, and verifiable QR codes.", sub: "Traceable Batch Records" },
                  { icon: "electric_bolt", title: "Same-Day Site Delivery", desc: "Dedicated trade vehicles dispatching multiple times daily across MMR: BKC, Lower Parel, Thane, Navi Mumbai, and JNPT industrial belt.", sub: "Fast Express Fleet" },
                  { icon: "engineering", title: "Engineering Calculations", desc: "Structural silicone bite calculations, wind-load shear verification, and peel-adhesion testing on site substrates by experienced engineers.", sub: "ASTM C1401 Advisory" }
                ].map((item, idx) => (
                  <motion.div key={idx} variants={cardVariants} className="p-6 rounded-[18px] bg-slate-50/40 backdrop-blur-2xl border border-black/10 shadow-xl hover:shadow-[0_0_30px_rgba(255,186,60,0.15)] hover:border-secondary/30 transition-all flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                      </div>
                      <h3 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-bold">{item.title}</h3>
                      <p className="font-body-sm text-body-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                    <div className="pt-6 font-label-spec text-label-spec text-secondary uppercase tracking-wider flex items-center gap-1">
                      <span>{item.sub}</span>
                      <span className="material-symbols-outlined text-sm">chevron_right</span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.section>

          {/* SECTION 8: REPAIRS & PROJECTS SPLIT SECTION */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full bg-slate-50est/30 backdrop-blur-md py-24 relative"
          >
            <div className="max-w-[1440px] mx-auto px-margin">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
                <motion.div variants={cardVariants} className="lg:col-span-6 bg-slate-50/50 backdrop-blur-xl border border-black/10 rounded-[22px] p-6 lg:p-10 shadow-2xl flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-3">
                      <span>Façade Maintenance &amp; Remedial</span>
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold tracking-tight mb-3">
                      Façade Restoration &amp; Joint Waterproofing
                    </h3>
                    <p className="font-body-md text-body-md text-slate-600 mb-6">
                      Aging curtain walls, water ingress issues, or deteriorated silicone? Beacon supplies remedial contractors with precision cut-out tools and industrial neutral-cure silicone resealing kits.
                    </p>
                    <div className="rounded-[18px] overflow-hidden bg-slate-50est/50 border border-black/5 p-2 shadow-inner mb-6">
                      <div className="grid grid-cols-2 gap-2 relative">
                        <div className="relative aspect-video rounded-xl overflow-hidden">
                          <img className="w-full h-full object-cover" alt="Old / Degraded Joint" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI1QHHuJhsrEHXqzEWza4KnBMYb46kSigS0Htpwj3l2Oi-D-SccBs76RCNHasjeKSdcMmYWxYB5VodQwvfb8_fG_tWzoPZWhpRrBtzfte-7CaVZvlVPVn12Zk40QCY0m-Id1Qb33YWtp34HLZ7Ufp1NENnwPXBWI51HLxXHPoUHRVkjei4FssF1YM54A8usRzyDp_5k3OlGDqWl_M9a2m4y_Kg7Xhwdkmt0I4w4RVHqKqq0ylpYST6" />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-error-container/80 backdrop-blur-md text-on-error font-label-spec text-[10px] uppercase font-bold">Old / Degraded Joint</span>
                        </div>
                        <div className="relative aspect-video rounded-xl overflow-hidden">
                          <img className="w-full h-full object-cover" alt="Resealed with DOWSIL™" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtr3e0M_hp2uypd3S_u5KjNDgQ-yfbXIEdbF8vtj1p6KFob7ZVm_e2aLhkZWY5WDpx1P2aUS8iMYyYcVw7B8NNPvS6vBDQa4to-PUCV5XdPn-F10V5k7KG4jYt6Vuswqe5hYLLXCpvTlx1hGI1yKFb67tJqJZ74c2a14pdJulAHwOEuHqbFE_goz-59GPS2F0reMRtbP4aFDOwaGYP_zbz3uQK8p2jAghMp8SIBPgtJ5PwHi_HGBA6" />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-secondary/80 backdrop-blur-md text-on-secondary font-label-spec text-[10px] uppercase font-bold">Resealed with DOWSIL™</span>
                        </div>
                      </div>
                      <p className="text-[11px] font-label-spec text-slate-600 text-center pt-2">
                        Documented site case: 14-year commercial tower refurbished in Navi Mumbai with 10-year warranty seal.
                      </p>
                    </div>
                    <div className="space-y-2 text-xs font-body-sm text-slate-600 mb-6">
                      <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">check_circle</span><span>Complete old seal removal and chemical degreasing cleaners</span></div>
                      <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">check_circle</span><span>Open-cell backer rods and non-gassing polyethylene joints</span></div>
                      <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">check_circle</span><span>On-site adhesion pull-testing reports provided</span></div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button className="px-6 py-3 rounded-full bg-secondary/90 hover:bg-secondary border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all" onClick={() => simulateToast("Remedial Audit Requested", "Our technical team will arrange a site audit schedule.")}>
                      Book Site Remedial Audit
                    </button>
                    <a className="px-5 py-3 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2" href="tel:+912227784090">
                      <span className="material-symbols-outlined text-secondary text-[18px]">call</span>
                      <span>Speak to Remedial Desk</span>
                    </a>
                  </div>
                </motion.div>

                <motion.div variants={staggerContainer} className="lg:col-span-6 space-y-6">
                  <motion.div variants={cardVariants} className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-primary">
                      <span>Installed Provenance</span>
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-slate-900 uppercase font-bold tracking-tight">
                      Supplied Landmarks Across Mumbai
                    </h3>
                    <p className="font-body-md text-body-md text-slate-600">
                      Trusted by leading facade fabricators and facade contractors for iconic headquarters, IT parks, and transit hubs across Maharashtra.
                    </p>
                  </motion.div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4JHbdFTCOEDatxpxVTPaJEP_Q-Q4xnl7f2Fj542n5kbF1S5m_56vDyGIUS39oiIGz7FMDtUIBHEhXLWpzqZLdAiS4-lLy-sA0xG8r0AFcr1fGMRgpvBsX49gqwuvvLf1Qu7cSA8vghRAS0ua7AlIOf8H4zlVAXZ90tjcmVAAteu6q6hUF-YYoTEAvk-Mymic0co8KStnJYCMKhcrbUjmK3nNhqZCVZPrzMkDv2ixeDGtdSVs6Gwoa", title: "BKC FinTech Tower", sub: "18,000 sq m Unitized Glazing" },
                      { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAYo5gEjqpNzaq-DVzrCuIqWzm6U7ggiA1uiRGF1Ak-uK05hpLcrNAPeY9qqu5WsdqBKQKofywPg7b1pEkGT4dALtrPzvnmFe7wOpz1NU-ip7dPf1CX0a-n2CtxH2A0-_CJLonXLWd6rhqeAHGxofuE8tXbgZN0sLln1xRyxWzgMjcLN7fygcfvOG_mm4xWcEaF-1uTk9i-J6NDqgpAowDS8ETWdyjCYxG5bGdW0A7SRZfXf3BCSLMN", title: "Airoli IT Park Phase II", sub: "ACP Cladding & 3M VHB Tape" },
                      { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBRfr9RbnXo-zFmn-pdYn0qJseJnk9G3QEJ8h4rEDujEzWW22Ezi3WGEd7T6UE-QAcz9cjyAGJlCC1bJJk9btBlSOjVSy9gQhtgrU_npTFqiTYrgJYfDs41N5Wu_Rt1mC4RYSlv0rTXF7_R_gq2mdfR7o-nWV6HRPNCbF6PP-QkZvnTE7lVT-FAJogR0cZWfHes4Rl6juD83cKhicQAXt5MFABfAjpfv9wiTYapl4IB-6r2Ks08zVru", title: "Worli Commercial Hub", sub: "Point-Fixed Spider Glazing" },
                      { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB1wbKcl802PlKNceltcmKLzQF1HqrorCD9oyCFCB20LB9Joyq2SbfhqId2hrASWJEzj8IO6r9_zk8axVgj8XXMfavwuGGEdF0UwIZqB3_ucZQboqtnwcWGGeElu6iPLu8cSSGNxLR4QgqLCBOd9F76htRHvt-F94DqthQDjK2_JVuiN1sC_zj23I_9LBSlSgAU5ipauVboJoRF7eKY-jzF9GHrhkHF3jNPKR9KfnSnS3Enipo08omv", title: "JNPT Corridor Port Hub", sub: "Industrial Roof & Heavy Fasteners" },
                    ].map((landmark, idx) => (
                      <motion.div key={idx} variants={cardVariants} className="rounded-[18px] overflow-hidden bg-slate-50/40 border border-black/5 shadow-xl group">
                        <div className="aspect-square relative overflow-hidden">
                          <img className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" alt={landmark.title} src={landmark.img} />
                          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                          <div className="absolute bottom-3 left-3 right-3">
                            <div className="font-headline-sm text-headline-sm uppercase font-bold text-slate-900">{landmark.title}</div>
                            <div className="text-[11px] font-label-spec text-secondary">{landmark.sub}</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.section>

          {/* SECTION 9: FINAL CALL TO ACTION */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="w-full py-24 bg-gradient-to-b from-surface-container-lowest/40 to-background/60 backdrop-blur-xl relative overflow-hidden"
          >
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-secondary/10 rounded-full blur-[160px] pointer-events-none"></div>
            <div className="max-w-[1440px] mx-auto px-margin relative z-10">
              <div className="bg-slate-50/60 backdrop-blur-2xl border border-black/10 rounded-[26px] p-8 lg:p-14 shadow-2xl relative overflow-hidden">
                <div className="max-w-3xl space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-200/60 border border-black/5 font-label-spec text-label-spec uppercase tracking-widest text-secondary">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                    <span>2-Hour Estimation Guarantee</span>
                  </div>
                  <h2 className="font-headline-xl text-headline-xl lg:text-[60px] lg:leading-[64px] text-slate-900 uppercase font-bold tracking-tight">
                    Ready with your bill of quantities? <br />
                    <span className="text-secondary">We will price it in 2 hours.</span>
                  </h2>
                  <p className="font-body-lg text-body-lg text-slate-600 leading-relaxed">
                    Upload your project schedule, send line items on WhatsApp, or speak directly with our senior hardware estimator. We provide volume tier pricing and scheduled site delivery trucks.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-4">
                    <a className="relative group overflow-hidden px-8 py-4 rounded-full bg-secondary/90 backdrop-blur-md border border-secondary hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-[0_4px_24px_rgba(255,186,60,0.4)] transition-all flex items-center gap-2" href="mailto:desk@beacontrade.in?subject=BOQ%20Estimation%20Request">
                      <span className="relative z-10">Upload BOQ / Request Quote</span>
                      <span className="material-symbols-outlined text-[18px] relative z-10 group-hover:translate-x-1 transition-transform">arrow_forward</span>
                    </a>
                    <a className="px-7 py-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2" href="https://wa.me/919820045678" rel="noopener noreferrer" target="_blank">
                      <span className="material-symbols-outlined text-secondary text-[20px]">chat</span>
                      <span>WhatsApp Direct: +91 98200 45678</span>
                    </a>
                    <a className="px-6 py-4 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-lg text-label-lg transition-all flex items-center gap-2" href="tel:+912227784090">
                      <span className="material-symbols-outlined text-secondary text-[20px]">call</span>
                      <span>Call Estimator</span>
                    </a>
                  </div>
                  <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 font-label-spec text-label-spec text-slate-600 uppercase tracking-wider">
                    <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">schedule</span><span>Mon - Sat: 8:30am - 7:30pm</span></div>
                    <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">local_shipping</span><span>Navi Mumbai, Mumbai, Thane</span></div>
                    <div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-sm">credit_card</span><span>Trade Credit Lines Available</span></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* SECTION 10: INTERACTIVE DESIGN ANNOTATION BADGE */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="max-w-[1440px] mx-auto px-margin w-full pb-12"
          >
            <div className="p-6 rounded-[18px] bg-slate-50est/60 backdrop-blur-2xl border border-black/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-full bg-secondary/15 text-secondary material-symbols-outlined text-xl">auto_awesome</span>
                <div>
                  <h4 className="font-headline-sm text-headline-sm uppercase text-slate-900 font-bold">Design Specifications &amp; Animation Manifest</h4>
                  <p className="font-body-sm text-body-sm text-slate-600">Review the 9 architectural micro-animations and engineering interactions built into this homepage.</p>
                </div>
              </div>
              <button className="px-5 py-2.5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-secondary font-label-lg text-label-lg font-bold transition-all flex items-center gap-2 shrink-0" onClick={toggleSpecModal}>
                <span className="material-symbols-outlined text-lg">menu_book</span>
                <span>View 9 Interactive Features</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* MODAL */}
        <AnimatePresence>
          {specModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xl flex items-center justify-center p-4 transition-all duration-300"
              id="animation-spec-modal"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-slate-50/80 backdrop-blur-2xl border border-black/10 max-w-2xl w-full rounded-[22px] p-6 lg:p-8 shadow-2xl space-y-6 max-h-[870px] overflow-y-auto"
              >
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-secondary"></span>
                    <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">Beacon Trade • 9 Animation Systems</h3>
                  </div>
                  <button className="h-8 w-8 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 flex items-center justify-center" onClick={toggleSpecModal}>
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>
                <div className="space-y-3 font-body-sm text-body-sm text-slate-600">
                  {[
                    "1. Framer Motion Scroll Reveal: Staggered smooth fade & slide-ups on every bento grid and text section.",
                    "2. Glassmorphism Architecture: Backdrop-blur combined with translucent borders and animated background gradient blobs.",
                    "3. Button Shine Sweep: Diagonal translucent glint passing through the primary amber CTA on hover.",
                    "4. Continuous Brand Logo Marquee: Infinite smooth hardware distributor track.",
                    "5. Bento Spotlight Glow: Interactive cards activating warm amber rim glows on hover.",
                    "6. Instant Quote Counter Increment: Dynamic notification simulation updating the global header counter pill with a pop animation.",
                    "7. Interactive 3-Step Sealant Specifier: Real-time state-switching engine with framer-motion layout animations.",
                    "8. Real-time Quick-Spec Filter: Instant client-side filtering for fast SKU discovery with exit/enter animations.",
                    "9. Custom Logo Integration: Local logo rendering with ambient glow and perfect glassmorphism contrast mapping."
                  ].map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-100/60 border border-black/5">
                      <span className="font-bold text-slate-900">{item.split(":")[0]}:</span>{item.split(":")[1]}
                    </div>
                  ))}
                </div>
                <div className="pt-2 text-right">
                  <button className="px-6 py-2.5 rounded-full bg-secondary/90 hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold" onClick={toggleSpecModal}>
                    Close Specification Docket
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <aside className="fixed bottom-6 right-6 z-50 flex items-center">
        <a className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-primary-container/80 backdrop-blur-xl border border-black/10 shadow-[0_8px_32px_rgba(5,19,44,0.6)] hover:bg-slate-200 transition-all" href="https://wa.me/912227784090" rel="noopener noreferrer" target="_blank">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-40"></span>
          <span className="material-symbols-outlined text-secondary text-2xl group-hover:scale-110 transition-transform">chat</span>
          <span className="absolute right-full mr-3 px-3 py-1.5 rounded-full bg-slate-300/80 backdrop-blur-md border border-black/5 text-slate-900 font-label-spec text-label-spec tracking-wider uppercase whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg">Trade WhatsApp</span>
        </a>
      </aside>

      <footer className="w-full bg-slate-50est/40 backdrop-blur-xl text-slate-900 relative overflow-hidden border-t border-black/5">
        <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#d8e2ff_1px,transparent_1px),linear-gradient(to_bottom,#d8e2ff_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="max-w-[1440px] mx-auto px-margin py-margin relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            <div className="space-y-space-md">
              <div className="flex items-center gap-2">
                <span className="font-headline-md text-headline-md text-slate-900 tracking-tight uppercase font-bold">Beacon Trade</span>
                <span className="h-2 w-2 rounded-full bg-secondary"></span>
              </div>
              <p className="font-body-sm text-body-sm text-slate-600 leading-relaxed">
                Architectural glazing systems, curtain wall hardware, and facade engineering supplies distributor for Mumbai Metropolitan Region &amp; Western India infrastructure.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50/60 border border-black/5 font-label-spec text-label-spec text-secondary tracking-widest uppercase">
                <span>IS 2553 Compliant Stockist</span>
              </div>
            </div>
            <div className="space-y-space-md">
              <h4 className="font-headline-sm text-headline-sm uppercase tracking-wider text-primary">Navi Mumbai Hub</h4>
              <div className="space-y-2 font-body-sm text-body-sm text-slate-600">
                <p className="flex items-start gap-2"><span className="material-symbols-outlined text-secondary text-[18px] shrink-0">location_on</span><span>Plot C-48/2, TTC Industrial Area, MIDC Pawane / Turbhe Corridor, Navi Mumbai, MH 400705</span></p>
                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-[18px] shrink-0">call</span><a className="hover:text-secondary transition-colors" href="tel:+912227784090">+91 22 2778 4090</a></p>
                <p className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-[18px] shrink-0">mail</span><a className="hover:text-secondary transition-colors" href="mailto:desk@beacontrade.in">desk@beacontrade.in</a></p>
              </div>
            </div>
            <div className="space-y-space-md">
              <h4 className="font-headline-sm text-headline-sm uppercase tracking-wider text-primary">Trade Depot Hours</h4>
              <div className="space-y-2 font-body-sm text-body-sm text-slate-600">
                <div className="flex justify-between py-1 border-b border-surface-container-highest/50"><span className="text-slate-900">Mon – Fri:</span><span>08:30 – 19:30 IST</span></div>
                <div className="flex justify-between py-1 border-b border-surface-container-highest/50"><span className="text-slate-900">Saturday:</span><span>09:00 – 17:00 IST</span></div>
                <div className="flex justify-between py-1"><span className="text-slate-900">Sunday:</span><span className="text-secondary font-medium">Dispatch On-Call</span></div>
              </div>
            </div>
            <div className="space-y-space-md">
              <h4 className="font-headline-sm text-headline-sm uppercase tracking-wider text-primary">Contractor Services</h4>
              <p className="font-body-sm text-body-sm text-slate-600">Submit structural schedules or BOMs for rapid volume-tiered quotations and site logistics coordination.</p>
              <a className="inline-flex items-center justify-between w-full px-space-md py-3 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-secondary transition-colors" href="#">
                <span className="font-label-lg text-label-lg font-bold">Request Fast Quote</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </a>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-surface-container-high/30 flex flex-col md:flex-row items-center justify-between gap-4 font-label-md text-label-md text-slate-600">
            <p>© 2025 Beacon Trade Infrastructure Ltd. Navi Mumbai, India. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a className="hover:text-slate-900 transition-colors" href="#">Façade Standards</a>
              <a className="hover:text-slate-900 transition-colors" href="#">Structural Warranties</a>
              <a className="hover:text-slate-900 transition-colors" href="#">Privacy Statement</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
