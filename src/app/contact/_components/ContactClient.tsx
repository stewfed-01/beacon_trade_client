"use client";

import React, { useState } from "react";
import { site, waLink } from "@/lib/site";
import { submitContactLead } from "@/lib/api";

export default function ContactClient() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    city: "",
    subject: "Beacon Trade (Everyday Counter Buyers)",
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
          Contact <span className="text-secondary">Beacon Trade</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed">
          Visit our trade depot in Turbhe MIDC, connect with our sales engineers, or request dispatch anywhere in MMR and Western India.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info & Hours */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="font-headline-sm text-xl font-bold uppercase text-slate-900 mb-6">
              Trade Counter &amp; Depot
            </h2>

            <div className="flex flex-col gap-5 text-sm">
              <div className="flex items-start gap-3.5">
                <span className="material-symbols-outlined text-secondary text-[24px] mt-0.5">location_on</span>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">Depot Address</span>
                  <p className="text-slate-600 mt-1 leading-relaxed">{site.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="material-symbols-outlined text-secondary text-[24px] mt-0.5">call</span>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">Direct Phone</span>
                  <a href={`tel:${site.phone.tel}`} className="text-slate-700 hover:text-secondary mt-1 block font-mono font-semibold">
                    {site.phone.display}
                  </a>
                  {site.phoneSecondary && (
                    <a href={`tel:${site.phoneSecondary.tel}`} className="text-slate-500 hover:text-secondary block font-mono text-xs">
                      Alt: {site.phoneSecondary.display}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="material-symbols-outlined text-secondary text-[24px] mt-0.5">mail</span>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">Official Email</span>
                  <a href={`mailto:${site.email}`} className="text-slate-700 hover:text-secondary mt-1 block">
                    {site.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="material-symbols-outlined text-emerald-600 text-[24px] mt-0.5">chat</span>
                <div>
                  <span className="font-bold text-slate-900 block font-headline-sm text-base">WhatsApp Support Desk</span>
                  <a href={waLink("Hello Beacon Trade team, I have a query.")} target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-bold hover:underline mt-1 block font-mono">
                    {site.whatsappDisplay} (Chat Now)
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-black/10">
              <h3 className="text-xs font-label-spec font-bold uppercase tracking-wider text-slate-500 mb-3">
                Trading Counter Hours
              </h3>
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
