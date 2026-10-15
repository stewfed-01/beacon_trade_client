import React from "react";

export default function FloatingWhatsApp() {
  return (
    <aside className="fixed bottom-6 right-6 z-50 flex items-center">
      <a
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-primary-container/80 backdrop-blur-xl border border-black/10 shadow-[0_8px_32px_rgba(5,19,44,0.6)] hover:bg-slate-200 transition-all"
        href="https://wa.me/912227784090"
        rel="noopener noreferrer"
        target="_blank"
        aria-label="Contact Trade Desk on WhatsApp"
      >
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-40"></span>
        <span className="material-symbols-outlined text-secondary text-2xl group-hover:scale-110 transition-transform">
          chat
        </span>
        <span className="absolute right-full mr-3 px-3 py-1.5 rounded-full bg-slate-300/80 backdrop-blur-md border border-black/5 text-slate-900 font-label-spec text-label-spec tracking-wider uppercase whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg">
          Trade WhatsApp
        </span>
      </a>
    </aside>
  );
}
