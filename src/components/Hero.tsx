"use client";

import React, { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  MotionValue,
  Variants,
} from "framer-motion";
import { waLink } from "@/lib/site";

/* ------------------------------------------------------------------ */
/* 1. PHOTOS. Replace `img` with your real photos, e.g. "/hero/995.jpg"  */
/*    (put files in /public/hero). Keep at least 7 items.               */
/* ------------------------------------------------------------------ */
type Item = { img: string; name: string; code: string };

const ITEMS: Item[] = [
  {
    name: "DOWSIL™ 995 Structural Silicone",
    code: "DOW-995-BL",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQTi1Z38d_jQDVgKwxZP9S7-Fa2VZm1VUOFlGWc0jU_qIamg4Z9udxUdpvy7NtOpwlp9x6CIAFv88QUfe38Nwshkm_RyTxubefVRqbOGyl3-KiYHIVx3n3q3mno1mA9OGwL91Hg0F7Q2Gdjuv7wMf1h-wP7D7CM5Kbo8y2M2dff4T0En0nkk0DvevBLt-NJdynCD10yBO_p_Bmg2NhQvfMiwtZmmQQxfLl-wK533cIqsYvk2ob1Gu_",
  },
  {
    name: "3M™ VHB™ Glazing Tape",
    code: "3M-VHB-G23F",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZetGNWaVQjHpyRD088wD_Ppv6BrOWStD1un9u-IXUNm2-724t_xAWxA0M_fDoexfxVeS2RtBynoogpdTlTAQDOSMLs2Eeohl35sAzMQCJKHXPpOom5oqCOv_EEMqsiKxHZynvwuF4zdn6PAqYfEVRvlHWmIytgM4myVWAN2_w9fRSdHp59CMT_ouwyangIx1AstLRU42XOaKvphRDjhDPKuSh7_f2n7RrWXkbf-vl_P7wbtxCrr_f",
  },
  {
    name: "Fischer Anchor Bolt FH II",
    code: "FSC-FH2-15",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4HU-Wly40pfCTCUtj1KMhqG8TimzaIbzXRoxLEgj3hvvRihL0IP4YgWoJz16CS1qbn696gFyS_I_YYjxE7qouzLpgXFB6EXTuQgr9bDuNxuNZI7BvTumsirHupfrQDxJGH17CgBQnpJHfjFp499PCC4puvn0WEQS39hM115fij8bkPubs_1AWycQvMQaaMZINyOObpFk5Y6wMc0cbofB0FGDgSL_kNJ9w-2riX2gW5-OQJqCkxc0z",
  },
  {
    name: "Enox Floor Spring 150kg",
    code: "ENX-FS-8400",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAigPFqO0sZD0aRdFAD8EMg6RNTnxap8_o6ue5yRhw4N-6c3FbjyKkNhqyoqVFz4jYG3rXKpbDSFLkEOZaN-REws-6ZkKTIT0L2uSiUdXT_RQn6kvf77KsBhFGl7DOfysmqwEa86igTeW13soXXTN2ZGmxVENwiS50U10DAtoO3Qcw5Q2NYeKlRmW79PFbFb-LUpPwilKnkYLm3t4zR0FePlIMdUPOX-feTSNmvQgKZ_LCzuKcmu-1S",
  },
  {
    name: "Structural glazing set",
    code: "SET-GLAZING",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBdmU1vk2-5J9pNrAXimi37i9Xmumt4J-qPAxOQh96o_tT9_SnEzLPIqQZE2xopcHswFCWgcLaYJDA5iuNDodbN_Yae5dEDGiFIPpdQjeE35zP52EetPSEyJvwGVowVagCtm8Yu5F_2iJwp9ykxiL7Vtgl3SLWuu1grLJvArORJKacUg0V9a0haFWMR5TuKN1aiNkSzxIAuoaIG7do9NRbj90yOVKOg4zrwGPoIkQ4RFcI7vHoEGSt0",
  },
  {
    name: "ACP cladding set",
    code: "SET-ACP",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuA0Ndk1nd5uHCUqLdzbJ7r7BSV0DlmcLWyNQgTugs__rzzlFwOk4qPznnIwPbeNh_veHlaQRUpS2R8BtEsgHJ3x_zDJ-hp9-MAh7jhIbTFqtFrCwJBita80zsrb3QhWGn6XEOYKyFYqOuOsdJsj-FIfq7kqO0_0KkHGC-k48C-U5am2jQaN2xMZnFgSwRPphgu8iBThfWTGctl3zb8JaXGpU7mpsJvhmorjhthnEqi8vaBd8KbpRZc",
  },
  {
    name: "Windows & doors hardware",
    code: "SET-WINDOWS",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbW7ebz3MwMOc7K62uyv0QjU_0TzUHJynpWLRTJDUQr8t-qTB_uq0Ykw8cthkvFbL_qTIyd25fwqIjfs-eUScWpP9K0b1pz2wfIfmZUlm_ONcwl5yvS2lYM2aFsumP1kgWZLOHRR7B6PJ9D1sLbDWs4AUJF76PRzsZivMsQnh9X0enPoG19KlK68LcIICEsH2B3ZG_S3nQYobma1D4B9IYfUxp-ZHB7SoHsMJUrODH9OEb9JpD16P1",
  },
];

/* ------------------------------------------------------------------ */
/* 2. POSES. Positions (in % of a square box) the five frames cycle    */
/*    through. Shape = border radius, so frames morph between shapes.  */
/* ------------------------------------------------------------------ */
type Pose = { l: number; t: number; w: number; h: number; r: number; radius: string; label: boolean; z: number };

const POSES: Pose[] = [
  { l: 14, t: 0, w: 46, h: 58, r: 0, radius: "50% 50% 6% 6%", label: true, z: 1 }, // tall arch (hero)
  { l: 66, t: 4, w: 30, h: 30, r: 0, radius: "50% 50% 50% 50%", label: false, z: 3 }, // circle
  { l: 64, t: 40, w: 30, h: 42, r: 0, radius: "40% 40% 40% 40%", label: true, z: 2 }, // pill
  { l: 2, t: 58, w: 38, h: 30, r: -6, radius: "10% 10% 10% 10%", label: true, z: 3 }, // tilted card
  { l: 42, t: 64, w: 20, h: 20, r: 8, radius: "50% 10% 50% 10%", label: false, z: 4 }, // leaf badge
];
const N = POSES.length;
const STEP_MS = 4800;
const EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const DEPTH = [26, -18, 34, -24, 40]; // parallax strength per frame

type Rot = { step: number; imgs: number[]; queue: number[] };

/* ------------------------------------------------------------------ */
/* One frame in the collage                                            */
/* ------------------------------------------------------------------ */
function Frame({
  i,
  pose,
  item,
  mx,
  my,
  still,
  isMobile,
}: {
  i: number;
  pose: Pose;
  item: Item;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  still: boolean;
  isMobile: boolean;
}) {
  const px = useTransform(mx, (v) => (isMobile || still ? 0 : v * DEPTH[i]));
  const py = useTransform(my, (v) => (isMobile || still ? 0 : v * DEPTH[i]));

  const transitionDuration = still ? "0ms" : isMobile ? "1200ms" : "1400ms";
  const transitionDelay = still ? "0ms" : `${i * 50}ms`;

  return (
    <div
      className="absolute"
      style={{
        left: `${pose.l}%`,
        top: `${pose.t}%`,
        width: `${pose.w}%`,
        height: `${pose.h}%`,
        transform: `rotate(${pose.r}deg) translateZ(0)`,
        zIndex: pose.z,
        transitionProperty: "left, top, width, height, transform",
        transitionDuration,
        transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1)",
        transitionDelay,
        willChange: "left, top, width, height, transform",
      }}
    >
      <motion.div
        style={isMobile || still ? undefined : { x: px, y: py }}
        className="h-full w-full"
      >
        <div
          className={`h-full w-full ${!still && !isMobile ? "animate-subtle-float" : ""}`}
          style={!still && !isMobile ? { animationDuration: `${5 + i * 0.9}s` } : undefined}
        >
          <div
            className="relative h-full w-full overflow-hidden border-[3px] md:border-[5px] border-white/80 bg-gradient-to-br from-primary to-slate-900 shadow-md md:shadow-[0_24px_50px_-12px_rgba(15,23,42,0.45)]"
            style={{
              borderRadius: pose.radius,
              transitionProperty: "border-radius",
              transitionDuration,
              transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1)",
              transitionDelay,
              transform: "translateZ(0)",
              willChange: "border-radius",
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center p-3 text-center font-headline-sm text-white/60 uppercase text-xs md:text-sm">
              {item.name}
            </span>
            <AnimatePresence initial={false}>
              <motion.img
                key={item.img}
                src={item.img}
                alt={item.name}
                onError={(e) => (e.currentTarget.style.display = "none")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ transform: "translateZ(0)" }}
              />
            </AnimatePresence>
            <div
              className={`absolute inset-x-1.5 bottom-1.5 md:inset-x-2 md:bottom-2 rounded-xl md:rounded-2xl border border-white/20 bg-slate-900/85 md:bg-slate-900/50 md:backdrop-blur-md px-2 py-1 md:px-3 md:py-1.5 transition-opacity duration-500 ${
                pose.label ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <div className="truncate font-headline-sm text-[12px] md:text-[15px] leading-3 md:leading-4 uppercase text-white">
                {item.name}
              </div>
              <div className="font-label-spec text-[8px] md:text-[10px] uppercase tracking-widest text-secondary-fixed">
                {item.code}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Collage: owns the rotation timer and mouse parallax                 */
/* ------------------------------------------------------------------ */
function Collage() {
  const reduce = !!useReducedMotion();
  const [rot, setRot] = useState<Rot>({ step: 0, imgs: [0, 1, 2, 3, 4], queue: [5, 6] });
  const [isMobile, setIsMobile] = useState(false);

  // Preload all product images so decoding never halts transitions
  useEffect(() => {
    ITEMS.forEach((it) => {
      const img = new Image();
      img.src = it.img;
    });
  }, []);

  // Detect mobile viewport
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Timer: pauses when tab is hidden to prevent animation queue bursts
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setRot((s) => {
        const step = s.step + 1;
        const slot = (N - (step % N)) % N; // the frame that just moved into the big arch
        const imgs = [...s.imgs];
        const old = imgs[slot];
        imgs[slot] = s.queue[0];
        return { step, imgs, queue: [...s.queue.slice(1), old] };
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const mx = useSpring(rx, { stiffness: 60, damping: 18 });
  const my = useSpring(ry, { stiffness: 60, damping: 18 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce || isMobile) return;
    const r = e.currentTarget.getBoundingClientRect();
    rx.set((e.clientX - r.left) / r.width - 0.5);
    ry.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    if (isMobile) return;
    rx.set(0);
    ry.set(0);
  };

  const heroSlot = (N - (rot.step % N)) % N;
  const featured = ITEMS[rot.imgs[heroSlot]];

  return (
    <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
      <div className="relative aspect-square w-full" onMouseMove={onMove} onMouseLeave={onLeave}>
        {/* backdrop: smooth amber radial glow without heavy blur filter */}
        <div
          className="pointer-events-none absolute left-[15%] top-[15%] h-[70%] w-[70%] rounded-full opacity-60 md:opacity-90"
          style={{
            background:
              "radial-gradient(circle, rgba(245, 158, 11, 0.28) 0%, rgba(245, 158, 11, 0.08) 50%, transparent 70%)",
          }}
        />

        {/* slowly turning blueprint ring (GPU layer) */}
        <motion.div
          className="pointer-events-none absolute -inset-[3%] rounded-full border border-dashed border-primary/25"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
          style={{ willChange: "transform" }}
        />
        <div className="pointer-events-none absolute inset-[9%] rounded-full border border-primary/10" />

        {POSES.map((_, i) => (
          <Frame
            key={i}
            i={i}
            pose={POSES[(i + rot.step) % N]}
            item={ITEMS[rot.imgs[i]]}
            mx={mx}
            my={my}
            still={reduce}
            isMobile={isMobile}
          />
        ))}

        {/* light beam that sweeps over the glass frames (pure GPU transform) */}
        {!reduce && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[32px] md:rounded-[40px]">
            <div
              className="absolute -top-1/4 left-0 h-[150%] w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 md:via-white/50 to-transparent animate-hero-beam"
              style={{ willChange: "transform" }}
            />
          </div>
        )}
      </div>

      {/* what is featured right now (replaces the old "Live Spec" tag) */}
      <div className="mt-6 flex items-center justify-between gap-3 rounded-full border border-black/10 bg-white/80 md:bg-white/50 px-4 py-2 backdrop-blur-md md:backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-secondary shadow-[0_0_8px_#f59e0b]" />
          <AnimatePresence mode="wait">
            <motion.span
              key={featured.code}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="truncate font-label-spec text-label-spec uppercase tracking-widest text-slate-900"
            >
              In stock: {featured.name}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {ITEMS.map((it, k) => (
            <span
              key={it.code}
              className={`h-1.5 rounded-full transition-all duration-500 ${it.code === featured.code ? "w-5 bg-secondary" : "w-1.5 bg-slate-400/50"}`}
              aria-hidden
              data-k={k}
            />
          ))}
        </div>
      </div>

      {/* stats chips (kept from your earlier hero) */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="flex flex-col rounded-2xl border border-black/10 bg-white/80 md:bg-white/50 p-4 backdrop-blur-md md:backdrop-blur-xl">
          <span className="font-headline-md text-headline-md font-bold text-secondary">20+ YRS</span>
          <span className="font-label-md text-label-md text-slate-600">Supplying Western India façade contractors</span>
        </div>
        <div className="flex flex-col rounded-2xl border border-black/10 bg-white/80 md:bg-white/50 p-4 backdrop-blur-md md:backdrop-blur-xl">
          <span className="font-headline-md text-headline-md font-bold text-primary">8 CATEGORIES</span>
          <span className="font-label-md text-label-md text-slate-600">Ex-stock Turbhe MIDC central facility</span>
        </div>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
const stagger: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

export default function Hero() {
  return (
    <section className="relative flex w-full items-center overflow-hidden py-14 lg:min-h-[calc(100svh-136px)] lg:py-16">
      <div className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#b4c6f2_1px,transparent_1px),linear-gradient(to_bottom,#b4c6f2_1px,transparent_1px)] bg-[size:4.5rem_4.5rem]" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 px-4 md:px-margin lg:grid-cols-12">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="flex flex-col space-y-space-lg lg:col-span-6">
          {/* <motion.div variants={rise} className="inline-flex items-center gap-2 self-start rounded-full border border-black/10 bg-slate-200/40 px-4 py-1.5 backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_8px_#ffba3c]" />
            <span className="font-label-spec text-label-spec uppercase tracking-widest text-secondary">
              Where Quality Beckons • Navi Mumbai Hub
            </span>
          </motion.div> */}

          <motion.h1 variants={rise} className="font-headline-xl text-headline-xl font-bold uppercase tracking-tight text-slate-900 lg:text-[76px] lg:leading-[80px]">
            Glazing, Cladding &amp; Sealing. <br />
            <span className="bg-gradient-to-r from-secondary via-secondary-fixed to-primary bg-clip-text text-transparent">
              Under one roof.
            </span>
          </motion.h1>

          <motion.p variants={rise} className="max-w-xl font-body-lg text-body-lg leading-relaxed text-slate-600">
            Genuine structural sealants, high-tack VHB tapes, architectural glass fittings, and heavy
            anchor systems. Direct stockist delivery to construction sites across the Mumbai Metropolitan Region.
          </motion.p>

          <motion.div variants={rise} className="flex flex-wrap items-center gap-space-md pt-2">
            <a
              href="#quick-spec-section"
              className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-secondary bg-secondary/90 px-7 py-3.5 font-label-lg text-label-lg font-bold text-on-secondary shadow-[0_4px_24px_rgba(255,186,60,0.35)] transition-all hover:bg-secondary"
            >
              <span className="relative z-10">Request a Quote</span>
              <span className="material-symbols-outlined relative z-10 text-[18px] transition-transform group-hover:translate-x-1">arrow_forward</span>
              <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/50 opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
            </a>
            <a href="#" className="flex items-center gap-2 rounded-full border border-black/10 bg-slate-200/40 px-6 py-3.5 font-label-lg text-label-lg text-slate-900 backdrop-blur-xl transition-all hover:bg-slate-200/60">
              <span className="material-symbols-outlined text-[20px] text-secondary">download</span>
              <span>Download Catalogue (PDF 18MB)</span>
            </a>
            <a
              href={waLink("Hello Beacon Trade team, I would like to inquire about your product catalog.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-black/10 bg-slate-200/40 px-5 py-3.5 font-label-lg text-label-lg text-slate-900 backdrop-blur-xl transition-all hover:bg-slate-200/60"
            >
              <span className="material-symbols-outlined text-[20px] text-emerald-600">chat</span>
              <span>WhatsApp Direct</span>
            </a>
          </motion.div>

          <motion.div variants={rise} className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 font-label-spec text-label-spec uppercase tracking-wider text-slate-600">
            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-secondary">verified</span>IS 2553 / ASTM C1184 Verified</span>
            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-secondary">local_shipping</span>Turbhe MIDC Immediate Dispatch</span>
            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-secondary">description</span>Original MTC &amp; Batch Traceability</span>
          </motion.div>
        </motion.div>

        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
        >
          <Collage />
        </motion.div>
      </div>
    </section>
  );
}
