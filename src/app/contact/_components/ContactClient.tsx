"use client";

import React, { useState } from "react";
import { useCompany } from "@/components/CompanyContext";
import { site, waLink } from "@/lib/site";
import { submitContactLead } from "@/lib/api";

export default function ContactClient() {
  const {
    isIndia,
    isTrade,
    companyName,
    companySubtitle,
    phone,
    whatsapp,
    whatsappDisplay,
    getWaLink,
    otherCompany,
    switchCompany,
  } = useCompany();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    city: "",
    subject: isIndia
      ? "Beacon Trade India (Corporate & Projects)"
      : "Beacon Trade (Everyday Counter Buyers)",
    message: "",
  });
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const last10 = cleanPhone.slice(-10);
    if (!last10 || !/^[6-9]\d{9}$/.test(last10)) {
      setError("Please enter a valid 10-digit Indian mobile number (e.g. 98200 45678).");
      setIsSubmitting(false);
      return;
    }

    const res = await submitContactLead({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      company: formData.company,
      city: formData.city,
      subject: formData.subject,
      message: formData.message,
      source: "contact_form",
      attribution: {
        page: typeof window !== "undefined" ? window.location.pathname : "/contact",
        referrer: typeof document !== "undefined" ? document.referrer : undefined,
      },
    });

    setIsSubmitting(false);
    if (res.success) {
      setSent(true);
    } else {
      setError(res.message || "Failed to submit inquiry.");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-12 border-b border-black/10 pb-8 text-center max-w-3xl mx-auto">
        <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          Get In Touch With Our Team
        </span>
        <h1 className="mt-3 font-headline-xl text-[38px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Contact <span className="text-secondary">{companyName}</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed">
          {isIndia
            ? "Connect with our corporate & project engineering team for architectural façade specs, bulk contractor pricing, and site dispatch across India."
            : "Visit our central trade depot in Turbhe MIDC, connect with our counter dispatch desk, or request immediate delivery across MMR."}
        </p>

        {/* Division Switcher Indicator */}
        <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs">
          <span className="text-slate-500 font-medium">Viewing details for:</span>
          <span className="font-bold text-slate-900">{companyName}</span>
          <button
            type="button"
            onClick={switchCompany}
            className="text-secondary font-bold hover:underline ml-1 cursor-pointer flex items-center gap-0.5"
          >
            <span>(Switch to {otherCompany.name})</span>
            <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info & Hours */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Active Company Contact Card */}
          <div className="rounded-3xl border border-secondary/40 bg-white p-7 sm:p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-secondary via-amber-400 to-amber-200" />
            <div className="flex items-center justify-between mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-3 py-1 font-label-spec text-xs font-bold uppercase text-secondary-fixed-dim">
                <span className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
                Active Desk
              </span>
              <span className="text-xs font-mono text-slate-500">{companySubtitle}</span>
            </div>

            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-6">
              {companyName}
            </h2>

            <div className="flex flex-col gap-5 text-sm">
              {/* Direct Phone */}
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[22px]">call</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">
                    Direct Hotline &amp; Dispatch
                  </span>
                  <a
                    href={phone.tel}
                    className="text-slate-900 hover:text-secondary mt-1 block font-mono text-base font-bold tracking-wide"
                  >
                    {phone.display}
                  </a>
                  <span className="text-xs text-slate-500 font-medium">Direct line for {companyName}</span>
                </div>
              </div>

              {/* WhatsApp Support Desk */}
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[22px]">chat</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">
                    WhatsApp Quick Desk
                  </span>
                  <a
                    href={getWaLink(`Hello ${companyName} team, I have a product query and need a quote.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-bold hover:underline mt-1 block font-mono text-base"
                  >
                    {whatsappDisplay} <span className="text-xs font-sans text-emerald-600 font-semibold">(Chat Now)</span>
                  </a>
                  <span className="text-xs text-slate-500 font-medium">Instant PDF catalogues, stock status &amp; rates</span>
                </div>
              </div>

              {/* Official Email */}
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[22px]">mail</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">
                    Official Email
                  </span>
                  <a href={`mailto:${site.email}`} className="text-slate-800 hover:text-secondary mt-1 block font-mono text-sm font-semibold">
                    {site.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Sister Division Contact Card */}
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase font-bold text-slate-500">
                Sister Division Hotline
              </span>
              <button
                type="button"
                onClick={switchCompany}
                className="text-xs text-secondary font-bold hover:underline cursor-pointer"
              >
                Switch Portal &rarr;
              </button>
            </div>

            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-800">
              {otherCompany.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">{otherCompany.subtitle}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-white border border-slate-200">
                <span className="text-slate-500 font-medium block mb-1">Direct Call:</span>
                <a
                  href={otherCompany.phone.tel}
                  className="font-mono text-sm font-bold text-slate-900 hover:text-secondary flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary">call</span>
                  {otherCompany.phone.display}
                </a>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200">
                <span className="text-slate-500 font-medium block mb-1">WhatsApp Line:</span>
                <a
                  href={waLink(`Hello ${otherCompany.name} team, I have a query.`, otherCompany.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm font-bold text-emerald-700 hover:underline flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">chat</span>
                  {otherCompany.whatsappDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* Depot Address & Hours Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900 mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">store</span>
              Central Trade Depot &amp; Warehouse
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">{site.address}</p>

            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-xs font-label-spec font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Trading Counter Hours
              </h4>
              <div className="flex flex-col gap-1.5 text-xs">
                {site.hours.map((h) => (
                  <div key={h.days} className="flex justify-between py-1 border-b border-dashed border-slate-200 last:border-0">
                    <span className="font-bold text-slate-800">{h.days}</span>
                    <span className="font-mono text-slate-600">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Message Form */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
            Send an Online Message
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Have a question about technical specifications, stock availability, or payment terms? Write to us below.
          </p>

          {sent ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-center">
              <span className="material-symbols-outlined text-[48px] text-emerald-600">
                mark_email_read
              </span>
              <h3 className="mt-2 font-headline-sm text-xl font-bold text-slate-900">
                Message Received!
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Thank you, {formData.name}. Our support desk has logged your inquiry and a trade representative will get in touch shortly.
              </p>
              <button
                onClick={() => {
                  setSent(false);
                  setFormData({
                    name: "",
                    phone: "",
                    email: "",
                    company: "",
                    city: "",
                    subject: "Beacon Trade (Everyday Counter Buyers)",
                    message: "",
                  });
                }}
                className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 font-label-spec text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-rose-600 text-[20px] shrink-0">error</span>
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Vikram Joshi"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="e.g. 98200 45678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. vikram@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Inquiry Division
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary bg-white"
                  >
                    <option>Beacon Trade (Everyday Counter Buyers)</option>
                    <option>Beacon Trade India (Corporate &amp; Projects)</option>
                    <option>Façade Repairs &amp; Restoration</option>
                    <option>Brand Dealership &amp; Distribution</option>
                    <option>Accounts &amp; Billing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    Company / Contractor Firm
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Skyline Façades Ltd."
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                    City / Project Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Navi Mumbai / Thane / Mumbai"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                  Message / Requirements *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="How can our trade desk help you today? Mention product codes, estimated quantities, or project details."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full rounded-full bg-secondary py-3.5 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin inline-block" />
                    <span>Submitting Inquiry...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <span className="material-symbols-outlined text-[18px]">send</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
