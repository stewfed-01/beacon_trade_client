"use client";

import React, { useState } from "react";
import Link from "next/link";
import { routes } from "@/lib/site";

type AdminTab = "dashboard" | "leads" | "quotes" | "products" | "settings";

export default function AdminClient() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [pin, setPin] = useState("");

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-slate-900 text-secondary flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
            </div>
            <div>
              <h1 className="font-headline-sm text-xl font-bold uppercase text-slate-900">
                Beacon Admin Portal
              </h1>
              <p className="text-xs text-slate-500">Restricted staff access</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsLoggedIn(true);
            }}
            className="flex flex-col gap-4"
          >
            <div>
              <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                Staff Passcode
              </label>
              <input
                type="password"
                placeholder="Enter access code..."
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-slate-900 py-3 font-label-lg font-bold text-white shadow hover:bg-slate-800 transition-all cursor-pointer"
            >
              Sign In to Dashboard
            </button>
            <div className="text-center mt-2">
              <Link href={routes.home} className="text-xs text-slate-500 hover:text-slate-900">
                ← Return to Public Website
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="font-headline-sm text-lg font-bold uppercase tracking-wider text-white">
            Beacon Trade <span className="text-secondary">Admin Console</span>
          </span>
          <span className="rounded-full bg-secondary/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-secondary uppercase">
            Internal Mock
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-label-spec">
          <Link href={routes.home} target="_blank" className="text-white/70 hover:text-white flex items-center gap-1">
            <span>View Live Site</span>
            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
          </Link>
          <button
            onClick={() => setIsLoggedIn(false)}
            className="text-red-400 hover:text-red-300 font-bold"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col justify-between shrink-0">
          <nav className="flex flex-col gap-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: "dashboard" },
              { id: "leads", label: "Leads & Enquiries", icon: "inbox" },
              { id: "quotes", label: "Quote Submissions", icon: "request_quote" },
              { id: "products", label: "Products & Stock", icon: "inventory_2" },
              { id: "settings", label: "Settings", icon: "settings" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left ${
                  activeTab === tab.id
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
            Backend database integration can be hooked up next.
          </div>
        </aside>

        {/* Content Pane */}
        <main className="flex-1 p-8 overflow-y-auto">
          {activeTab === "dashboard" && (
            <div>
              <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-6">
                System Overview
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {[
                  { label: "New Leads (Today)", value: "14", change: "+24% vs yesterday" },
                  { label: "Pending Quotes", value: "8", change: "Requires pricing" },
                  { label: "Active SKUs", value: "240+", change: "Turbhe Depot" },
                  { label: "Inspection Requests", value: "3", change: "Façade repairs" },
                ].map((stat) => (
                  <div key={stat.label} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
                      {stat.label}
                    </span>
                    <span className="font-headline-xl text-3xl font-bold text-slate-900 mt-2 block">
                      {stat.value}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1 block">{stat.change}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "leads" && (
            <div>
              <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-4">
                Recent Customer Leads
              </h2>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                    <tr>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Company</th>
                      <th className="p-4">Division</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-4 font-bold text-slate-900">Manoj Shah</td>
                      <td className="p-4 text-slate-600">AluFit Facades</td>
                      <td className="p-4"><span className="rounded bg-sky-100 px-2 py-0.5 text-sky-800 font-bold">India / Projects</span></td>
                      <td className="p-4 font-mono text-slate-600">+91 98200 11223</td>
                      <td className="p-4 text-emerald-600 font-bold">Contacted</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-slate-900">Ramesh Patel</td>
                      <td className="p-4 text-slate-600">Patel Glass Workshop</td>
                      <td className="p-4"><span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 font-bold">Beacon Trade</span></td>
                      <td className="p-4 font-mono text-slate-600">+91 98330 44556</td>
                      <td className="p-4 text-amber-600 font-bold">Pending Quote</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "quotes" && (
            <div>
              <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-4">
                Submitted Quote Requests
              </h2>
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
                <span className="material-symbols-outlined text-[40px] text-slate-400">request_quote</span>
                <p className="mt-2 text-sm text-slate-500">Live quote submissions will sync here when backend is wired.</p>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div>
              <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-4">
                Product Catalog Management
              </h2>
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
                <span className="material-symbols-outlined text-[40px] text-slate-400">inventory</span>
                <p className="mt-2 text-sm text-slate-500">Product inventory management panel placeholder.</p>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div>
              <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 mb-4">
                Portal Settings
              </h2>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm max-w-xl">
                <p className="text-xs text-slate-500">Configure notifications, WhatsApp auto-forwarding, and user credentials.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
