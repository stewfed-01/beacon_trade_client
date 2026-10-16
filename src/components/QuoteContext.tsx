"use client";

import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { routes } from "../lib/site";

export interface QuoteItem {
  id: string;
  productId?: string;
  name: string;
  code?: string;
  brandName?: string;
  unit: string;
  quantity: number;
  size?: string;
  colour?: string;
  note?: string;
  href?: string;
  image?: string;
}

export interface AddItemInput {
  id?: string;
  productId?: string;
  name: string;
  code?: string;
  brandName?: string;
  unit?: string;
  quantity?: number;
  size?: string;
  colour?: string;
  note?: string;
  href?: string;
  image?: string;
  toastDesc?: string;
}

interface ToastState { visible: boolean; title: string; desc: string }

interface QuoteContextType {
  /** Number of different items in the list (shown on the navbar pill). */
  quoteCount: number;
  items: QuoteItem[];
  hydrated: boolean;
  /** Old signature, kept so existing buttons in page.tsx keep working. */
  addToQuote: (itemName: string, specDetail: string) => void;
  addItem: (input: AddItemInput) => void;
  /** Adds many lines at once (e.g. a whole solution set) with a single confirmation. */
  addItems: (inputs: AddItemInput[], toast?: { title: string; desc: string }) => void;
  removeFromQuote: (id: string) => void;
  updateQty: (id: string, quantity: number) => void;
  updateItem: (id: string, patch: Partial<QuoteItem>) => void;
  clearQuote: () => void;
  getQty: (productId: string) => number;
  simulateToast: (title: string, desc: string) => void;
}

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);
const STORAGE_KEY = "beacon-quote-v1";
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const idOf = (i: AddItemInput) => i.id ?? slug([i.productId ?? i.name, i.size, i.colour].filter(Boolean).join("-"));

/** Adds a line, or raises the quantity if it is already in the list. */
function mergeItem(prev: QuoteItem[], input: AddItemInput): QuoteItem[] {
  const id = idOf(input);
  const qty = Math.max(1, Math.floor(input.quantity ?? 1));
  const i = prev.findIndex((x) => x.id === id);
  if (i >= 0) { const next = [...prev]; next[i] = { ...next[i], quantity: next[i].quantity + qty }; return next; }
  const { toastDesc: _t, quantity: _q, unit, ...rest } = input;
  return [...prev, { ...rest, id, unit: unit ?? "pcs", quantity: qty }];
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  const [items, setItems] = useState<QuoteItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState>({ visible: false, title: "", desc: "" });
  const itemsRef = useRef<QuoteItem[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  itemsRef.current = items;

  // load the saved list once, then keep it saved (and in sync between tabs)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) setItems(parsed); }
    } catch { /* storage blocked: the list still works for this visit */ }
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try { setItems(JSON.parse(e.newValue)); } catch { /* ignore */ }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, hydrated]);

  const simulateToast = useCallback((title: string, desc: string) => {
    setToast({ visible: true, title, desc });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast((p) => ({ ...p, visible: false })), 3200);
  }, []);

  const addItems = useCallback((inputs: AddItemInput[], msg?: { title: string; desc: string }) => {
    if (!inputs.length) return;
    setItems((prev) => inputs.reduce(mergeItem, prev));
    simulateToast(msg?.title ?? "Added to Quote List", msg?.desc ?? `${inputs.length} items`);
  }, [simulateToast]);

  const addItem = useCallback((input: AddItemInput) => {
    const existed = itemsRef.current.some((x) => x.id === idOf(input));
    addItems([input], {
      title: existed ? "Quantity updated" : "Added to Quote List",
      desc: input.toastDesc ?? `${input.name}${input.code ? ` · ${input.code}` : ""}`,
    });
  }, [addItems]);

  const addToQuote = useCallback((itemName: string, specDetail: string) => {
    addItem({ name: itemName, note: specDetail, toastDesc: `${itemName} — ${specDetail}` });
  }, [addItem]);

  const removeFromQuote = useCallback((id: string) => setItems((p) => p.filter((x) => x.id !== id)), []);
  const updateQty = useCallback((id: string, quantity: number) => {
    setItems((p) => p.map((x) => (x.id === id ? { ...x, quantity: Math.max(1, Math.floor(quantity) || 1) } : x)));
  }, []);
  const updateItem = useCallback((id: string, patch: Partial<QuoteItem>) => {
    setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }, []);
  const clearQuote = useCallback(() => setItems([]), []);
  const getQty = useCallback((productId: string) => items.find((x) => x.productId === productId)?.quantity ?? 0, [items]);

  const value = useMemo<QuoteContextType>(() => ({
    quoteCount: items.length, items, hydrated, addToQuote, addItem, addItems, removeFromQuote, updateQty, updateItem,
    clearQuote, getQty, simulateToast,
  }), [items, hydrated, addToQuote, addItem, addItems, removeFromQuote, updateQty, updateItem, clearQuote, getQty, simulateToast]);

  return (
    <QuoteContext.Provider value={value}>
      {children}

      {/* Toast */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
            className="fixed left-4 right-4 top-32 z-[60] flex items-center gap-space-md rounded-[18px] border border-black/10 bg-white/85 px-space-lg py-3 shadow-2xl backdrop-blur-xl sm:left-auto sm:right-8 sm:max-w-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-slate-900 shadow-lg">
              <span className="material-symbols-outlined text-lg">check</span>
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="font-label-lg text-label-lg font-bold text-slate-900">{toast.title}</span>
              <span className="truncate font-body-sm text-body-sm text-slate-600">{toast.desc}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile: the navbar hides the Quote List in the menu, so keep it one tap away (hidden in admin dashboard) */}
      <AnimatePresence>
        {!isAdmin && hydrated && items.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-4 z-40 lg:hidden"
          >
            <Link
              href={routes.quote}
              className="flex items-center gap-2 rounded-full bg-secondary py-3 pl-4 pr-3 font-label-lg text-label-lg font-bold text-slate-900 shadow-[0_8px_30px_rgba(245,158,11,0.5)]"
            >
              <span className="material-symbols-outlined text-[20px]">request_quote</span>
              Quote List
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-[12px] text-white">{items.length}</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </QuoteContext.Provider>
  );
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) throw new Error("useQuote must be used within a QuoteProvider");
  return context;
}
