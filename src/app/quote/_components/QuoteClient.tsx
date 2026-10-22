"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useQuote } from "@/components/QuoteContext";
import { useCompany } from "@/components/CompanyContext";
import { routes, site, waLink } from "@/lib/site";
import { submitQuoteApi } from "@/lib/api";

export default function QuoteClient() {
  const { items, removeFromQuote, updateQty, clearQuote } = useQuote();
  const { isIndia, companyName, homeHref } = useCompany();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    area: "",
    notes: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<{
    name: string;
    phone: string;
    count: number;
    quoteNumber?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const last10 = cleanPhone.slice(-10);
    if (!last10 || !/^[6-9]\d{9}$/.test(last10)) {
      setError("Please enter a valid 10-digit Indian mobile number (e.g. 98200 45678).");
      return;
    }

    setIsSubmitting(true);

    const res = await submitQuoteApi({
      name: formData.name.trim(),
      phone: last10,
      email: formData.email ? formData.email.trim() : undefined,
      company: formData.company.trim() || undefined,
      city: formData.area.trim() || undefined,
      area: formData.area.trim() || undefined,
      division: isIndia
        ? "Beacon Trade India (Corporate & Projects)"
        : "Beacon Trade (Trade Counter & Depot)",
      notes: formData.notes.trim() || undefined,
      channel: "website_form",
      items: items.map((it) => ({
        productId: it.productId,
        name: it.name,
        code: it.code,
        brandName: it.brandName,
        quantity: it.quantity,
        unit: it.unit || "pcs",
        size: it.size,
        colour: it.colour,
        note: it.note,
      })),
    });

    setIsSubmitting(false);

    if (res.success) {
      setSubmittedLead({
        name: formData.name.trim(),
        phone: last10,
        count: items.length,
        quoteNumber: res.quoteNumber,
      });
      clearQuote();
      setIsSubmitted(true);
    } else {
      setError(res.message || "Failed to submit quote request. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-8 border-b border-black/10 pb-6">
        <div className="flex items-center gap-2 font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          <span>{companyName}</span>
          <span>•</span>
          <span>{isIndia ? "Corporate & Projects Division" : "Trade Counter & Depot"}</span>
        </div>
        <h1 className="mt-2 font-headline-xl text-[36px] sm:text-[44px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Your Quote <span className="text-secondary">List</span>
        </h1>
        <p className="mt-2 max-w-2xl font-body-md text-slate-600">
          {isIndia
            ? "Review your material sets, structural silicones, and architectural hardware. Submit your project requirements below or send your BOQ directly on WhatsApp."
            : "Review the genuine sealants, hardware and materials in your list. Submit your enquiry below or send directly via WhatsApp. Our team will verify live stock and get back with prices."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items Section */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-black/5">
            <h2 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
              Selected Items ({items.length})
            </h2>
            {items.length > 0 && (
              <button
                onClick={clearQuote}
                className="text-xs font-label-spec uppercase tracking-wider text-red-600 hover:text-red-700 font-bold transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-slate-50">
              <span className="material-symbols-outlined text-[48px] text-slate-400">
                shopping_cart
              </span>
              <h3 className="mt-2 font-headline-sm text-lg font-bold text-slate-900">
                Your Quote List is empty
              </h3>
              <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                {isIndia
                  ? "Browse our application solution sets or product catalogue to add project materials to your quote."
                  : "Browse our catalog of silicone sealants, tapes, fasteners, and hardware to add items to your quote."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href={routes.products}
                  className="rounded-full bg-secondary px-6 py-2.5 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all"
                >
                  Browse Products
                </Link>
                <Link
                  href={routes.solutions}
                  className="rounded-full border border-slate-300 bg-white px-6 py-2.5 font-label-lg font-semibold text-slate-700 hover:bg-slate-100 transition-all"
                >
                  Explore Solution Sets
                </Link>
                <Link
                  href={homeHref}
                  className="rounded-full border border-slate-200 bg-slate-100 px-5 py-2.5 font-label-lg font-semibold text-slate-600 hover:bg-slate-200 transition-all"
                >
                  Back to {companyName} Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-black/10 bg-white shadow-sm"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        {item.brandName || "Genuine Stock"} {item.code ? `• ${item.code}` : ""}
                      </span>
                      <h4 className="font-headline-sm text-base font-bold text-slate-900 leading-snug">
                        {item.name}
                      </h4>
                      {(item.size || item.colour || item.note) && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {[item.size, item.colour, item.note].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
                        <button
                          onClick={() => updateQty(item.id, Math.max(1, item.quantity - 1))}
                          className="h-7 w-7 rounded bg-white text-slate-700 shadow-sm flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-slate-900">
                          {item.quantity} {item.unit || "pcs"}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="h-7 w-7 rounded bg-white text-slate-700 shadow-sm flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromQuote(item.id)}
                        className="text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        title="Remove item"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Form Section */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-black/10 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-headline-sm text-xl font-bold uppercase text-slate-900">
              Request Instant Quote
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-600">
              {isIndia ? "Project Quote" : "Trade Counter"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {isIndia
              ? "Send your specifications to Beacon Trade India project estimators. We will price your items and call back promptly."
              : "Send your list directly to our trade counter. We confirm stock and dispatch terms in ~15 mins during trading hours."}
          </p>

          {isSubmitted ? (
            <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center">
              <span className="material-symbols-outlined text-[40px] text-emerald-600">
                check_circle
              </span>
              <h4 className="mt-2 font-headline-sm text-lg font-bold text-slate-900">
                Quote Request Received!
              </h4>
              {submittedLead?.quoteNumber && (
                <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-mono font-bold">
                  <span>RFQ Ref:</span>
                  <span>{submittedLead.quoteNumber}</span>
                </div>
              )}
              <p className="mt-2 text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                Thank you, <strong>{submittedLead?.name || formData.name || "Customer"}</strong>. Your request
                {submittedLead?.count ? ` for ${submittedLead.count} item(s)` : ""} has been saved directly to our quotes system.
                Our sales coordinator for {companyName} will review your specifications and call you at{" "}
                <span className="font-mono font-bold text-slate-900">{submittedLead?.phone || formData.phone}</span>.
              </p>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({ name: "", phone: "", email: "", company: "", area: "", notes: "" });
                  setSubmittedLead(null);
                }}
                className="mt-4 rounded-full bg-slate-900 px-5 py-2 font-label-spec text-xs font-bold uppercase tracking-wider text-white cursor-pointer hover:bg-slate-800 transition-colors"
              >
                Send Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-rose-600 shrink-0">error</span>
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Phone Number (10 digits) *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="e.g. 98200 12345"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. rajesh@apex.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    {isIndia ? "Company / Contractor" : "Company / Workshop"}
                  </label>
                  <input
                    type="text"
                    placeholder={isIndia ? "e.g. Apex Facades Ltd." : "e.g. Apex Glass"}
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    {isIndia ? "Site / Project Area" : "Delivery Area"}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Navi Mumbai / Thane"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                  Special Notes / Project Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    isIndia
                      ? "BOQ references, batch test certificate requirements, structural mastic specs..."
                      : "Any specific color code, batch test report requirement, or site timing..."
                  }
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full rounded-full bg-secondary py-3.5 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin inline-block" />
                    <span>Submitting Quote Request...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Quote Request</span>
                    <span className="material-symbols-outlined text-[18px]">send</span>
                  </>
                )}
              </button>

              <div className="relative my-2 text-center">
                <span className="bg-white px-3 text-xs text-slate-400">OR DIRECT WHATSAPP</span>
              </div>

              <a
                href={waLink(
                  `Hello ${companyName}, I want a quote for: ${items
                    .map((i) => `${i.quantity}x ${i.name}`)
                    .join(", ")}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full border border-emerald-500 bg-emerald-50 py-3 text-center font-label-lg font-bold text-emerald-700 hover:bg-emerald-100 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>Send List on WhatsApp</span>
              </a>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
