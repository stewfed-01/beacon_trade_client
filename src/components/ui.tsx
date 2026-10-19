"use client";

import React, { ReactNode, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { STOCK_META } from "../lib/options";
import type { StockStatus } from "../lib/types";

/** Fixed ambient background used behind every inner page (same as the homepage). */
export function PageBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden bg-[#f8fafc]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#ffffff,transparent_80%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:32px_32px]" />
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-[-10%] top-[-20%] h-[50%] w-[50%] rounded-full bg-secondary/15 blur-[120px]"
      />
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.3, 0.15] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] right-[-10%] h-[60%] w-[60%] rounded-full bg-primary/10 blur-[150px]"
      />
    </div>
  );
}

/** Measuring-tape strip: a small industrial detail used under headers. */
export function Ruler({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`h-2 w-full opacity-30 ${className}`}
      style={{ backgroundImage: "repeating-linear-gradient(90deg,#14284B 0 1px,transparent 1px 10px),repeating-linear-gradient(90deg,#14284B 0 1px,transparent 1px 50px)", backgroundSize: "100% 50%,100% 100%", backgroundRepeat: "no-repeat", backgroundPosition: "bottom,bottom" }} />
  );
}

export function SectionHeading({
  index, kicker, title, accent, light = false, children,
}: { index: string; kicker: string; title: string; accent?: string; light?: boolean; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="mb-3 flex items-center gap-3 font-label-spec text-label-spec uppercase tracking-widest">
          <span className="rounded bg-secondary px-1.5 py-0.5 font-bold text-slate-900">{index}</span>
          <span className={light ? "text-white/70" : "text-slate-500"}>{kicker}</span>
          <span className={`h-px w-10 ${light ? "bg-white/25" : "bg-slate-400/50"}`} />
        </div>
        <h2 className={`font-headline-xl text-[34px] font-bold uppercase leading-[38px] tracking-tight md:text-headline-xl ${light ? "text-white" : "text-slate-900"}`}>
          {title}{accent && <> <span className="text-secondary">{accent}</span></>}
        </h2>
      </div>
      {children && <div className={`max-w-md font-body-md text-body-md ${light ? "text-white/70" : "text-slate-600"}`}>{children}</div>}
    </div>
  );
}

export function StockBadge({ status, className = "" }: { status: StockStatus; className?: string }) {
  const m = STOCK_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label-spec text-[10px] font-bold uppercase tracking-wider ${m.bg} ${m.text} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot} ${status === "in_stock" ? "animate-pulse" : ""}`} />
      {m.label}
    </span>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: "easeOut" }} className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(to); return; }
    const c = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/** Product photo with a designed fallback, so a missing photo never looks broken. */
export function ProductImage({ src, alt, code, icon = "inventory_2", className = "" }: {
  src?: string; alt: string; code: string; icon?: string; className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const show = Boolean(src && !failed);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-white via-slate-50 to-slate-200/70 ${className}`}>
      {show ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-primary/30">
          <span className="material-symbols-outlined text-[44px]">{icon}</span>
          <span className="font-headline-md text-[22px] font-bold uppercase tracking-wider">{code}</span>
        </div>
      )}
    </div>
  );
}
