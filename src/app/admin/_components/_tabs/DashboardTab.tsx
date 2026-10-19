"use client";

import React, { useEffect, useState } from "react";
import { fetchAdminCounterApi, updateAdminCounterApi, AdminCounterData } from "@/lib/api";

interface AdminStats {
  totalProducts: number;
  totalBrands: number;
  totalProjects: number;
  totalApplications?: number;
  totalLeads: number;
  newLeads: number;
  recentLeads: any[];
}

interface Props {
  stats: AdminStats | null;
  isLoading: boolean;
  lastUpdated?: string;
  token?: string;
  onRefresh: () => void;
  onNavigateTab: (tab: string) => void;
}

export default function DashboardTab({ stats, isLoading, lastUpdated, token, onRefresh, onNavigateTab }: Props) {
  // Quote sequence counter state
  const currentYear = new Date().getFullYear();
  const [targetYear, setTargetYear] = useState<number>(currentYear);
  const [targetSeq, setTargetSeq] = useState<number>(0);
  const [counterData, setCounterData] = useState<AdminCounterData | null>(null);
  const [isLoadingCounter, setIsLoadingCounter] = useState<boolean>(false);
  const [isSavingCounter, setIsSavingCounter] = useState<boolean>(false);
  const [counterMessage, setCounterMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Load counter status whenever year or token changes
  useEffect(() => {
    const adminToken = token || (typeof window !== "undefined" ? localStorage.getItem("beacon_admin_token") || "" : "");
    if (!adminToken) return;

    let isMounted = true;
    setIsLoadingCounter(true);
    fetchAdminCounterApi(adminToken, targetYear)
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.data) {
          setCounterData(res.data);
          setTargetSeq(res.data.currentSeq);
        }
      })
      .catch((err) => {
        console.error("Failed to load counter status:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingCounter(false);
      });

    return () => {
      isMounted = false;
    };
  }, [targetYear, token]);

  const handleUpdateCounter = async (customSeq?: number) => {
    const adminToken = token || (typeof window !== "undefined" ? localStorage.getItem("beacon_admin_token") || "" : "");
    if (!adminToken) {
      setCounterMessage({ type: "error", text: "Admin session expired. Please sign in again." });
      return;
    }

    const seqToSave = customSeq !== undefined ? customSeq : targetSeq;
    setIsSavingCounter(true);
    setCounterMessage(null);

    const res = await updateAdminCounterApi(adminToken, {
      year: targetYear,
      seq: seqToSave,
    });

    setIsSavingCounter(false);

    if (res.success && res.data) {
      setCounterData(res.data);
      setTargetSeq(res.data.currentSeq);
      setCounterMessage({
        type: "success",
        text: `Counter updated! Next quote will be ${res.data.nextQuoteNumber}`,
      });
      setTimeout(() => setCounterMessage(null), 5000);
    } else {
      setCounterMessage({
        type: "error",
        text: res.message || "Failed to update counter.",
      });
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            System Overview
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live database counts, quote numbering controls, and recent lead inquiries across Beacon Trade.
          </p>
        </div>

        {lastUpdated && (
          <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-mono text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Synced {lastUpdated}</span>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-8">
        <div
          onClick={() => onNavigateTab("products")}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-secondary transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
              Catalogued Products
            </span>
            <span className="material-symbols-outlined text-slate-400 group-hover:text-secondary text-[20px] transition-colors">
              inventory_2
            </span>
          </div>
          <span className="font-headline-xl text-3xl font-bold text-slate-900 mt-2 block">
            {stats?.totalProducts ?? 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            <span>Live in MongoDB Atlas</span>
          </span>
        </div>

        <div
          onClick={() => onNavigateTab("brands")}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-secondary transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
              Authorized Brands
            </span>
            <span className="material-symbols-outlined text-slate-400 group-hover:text-secondary text-[20px] transition-colors">
              verified
            </span>
          </div>
          <span className="font-headline-xl text-3xl font-bold text-slate-900 mt-2 block">
            {stats?.totalBrands ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Authorized Distributor &amp; Stockist
          </span>
        </div>

        <div
          onClick={() => onNavigateTab("applications")}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-secondary transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
              Solutions &amp; Sets
            </span>
            <span className="material-symbols-outlined text-slate-400 group-hover:text-secondary text-[20px] transition-colors">
              construction
            </span>
          </div>
          <span className="font-headline-xl text-3xl font-bold text-slate-900 mt-2 block">
            {stats?.totalApplications ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">BOM Packages for Quoting</span>
        </div>

        <div
          onClick={() => onNavigateTab("projects")}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-secondary transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
              Showcase Projects
            </span>
            <span className="material-symbols-outlined text-slate-400 group-hover:text-secondary text-[20px] transition-colors">
              apartment
            </span>
          </div>
          <span className="font-headline-xl text-3xl font-bold text-slate-900 mt-2 block">
            {stats?.totalProjects ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">Navi Mumbai &amp; MMR</span>
        </div>

        <div
          onClick={() => onNavigateTab("leads")}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-secondary transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block">
              CRM Leads Inbox
            </span>
            <span className="material-symbols-outlined text-slate-400 group-hover:text-secondary text-[20px] transition-colors">
              inbox
            </span>
          </div>
          <span className="font-headline-xl text-3xl font-bold text-secondary mt-2 block">
            {stats?.totalLeads ?? 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
            {stats?.newLeads ?? 0} New Unprocessed
          </span>
        </div>
      </div>

      {/* Quote Sequence & Counter Control */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-secondary flex items-center justify-center font-bold shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[24px]">tag</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-headline-sm text-lg sm:text-xl font-bold uppercase text-slate-900">
                  Quote Sequence &amp; Counter Control
                </h3>
                <span className="rounded-full bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 text-[10px] font-mono font-bold">
                  MongoDB: counters
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage the auto-increment counter and fiscal year for RFQ reference IDs (<code className="font-mono text-slate-700 font-bold">BT-YYYY-####</code>).
              </p>
            </div>
          </div>

          {/* Live Preview Pill */}
          <div className="bg-slate-950 text-white p-3.5 sm:px-5 rounded-2xl flex items-center justify-between sm:justify-end gap-4 shrink-0 shadow-inner border border-white/10">
            <div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block">
                Next Quote Will Be:
              </span>
              <span className="font-mono text-base sm:text-lg font-bold text-secondary tracking-wide">
                {isLoadingCounter ? "BT-YYYY-...." : (counterData?.nextQuoteNumber || `BT-${targetYear}-0001`)}
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono text-slate-400 block">Current DB seq:</span>
              <span className="font-mono text-sm font-bold text-white">
                {isLoadingCounter ? "..." : (counterData?.currentSeq ?? 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {counterMessage && (
          <div
            className={`mt-5 p-3.5 rounded-2xl text-xs flex items-center justify-between gap-3 ${
              counterMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">
                {counterMessage.type === "success" ? "check_circle" : "error"}
              </span>
              <span className="font-medium">{counterMessage.text}</span>
            </div>
            <button
              onClick={() => setCounterMessage(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-6 items-end">
          {/* Fiscal Year Input */}
          <div className="md:col-span-3">
            <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1.5">
              Fiscal Year
            </label>
            <div className="relative">
              <input
                type="number"
                min={2020}
                max={2099}
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value) || currentYear)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-sm font-bold focus:bg-white focus:border-secondary focus:outline-none transition-colors"
                placeholder="2026"
              />
              <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-400">
                (quote-{targetYear})
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Sets counter document key</p>
          </div>

          {/* Sequence Value Input */}
          <div className="md:col-span-4">
            <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1.5">
              Set Sequence Value
            </label>
            <input
              type="number"
              min={0}
              value={targetSeq}
              onChange={(e) => setTargetSeq(Math.max(0, parseInt(e.target.value, 10) || 0))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-sm font-bold focus:bg-white focus:border-secondary focus:outline-none transition-colors"
              placeholder="0"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Set to <strong className="text-slate-700 font-mono">0</strong> so next quote is <strong className="text-slate-700 font-mono">#0001</strong>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="md:col-span-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleUpdateCounter(targetSeq)}
              disabled={isSavingCounter || isLoadingCounter}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-label-spec font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm disabled:opacity-60"
            >
              <span className={`material-symbols-outlined text-[16px] text-secondary ${isSavingCounter ? "animate-spin" : ""}`}>
                {isSavingCounter ? "progress_activity" : "save"}
              </span>
              <span>{isSavingCounter ? "Saving..." : "Save Sequence"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleUpdateCounter(0)}
              disabled={isSavingCounter || isLoadingCounter}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-label-spec font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm disabled:opacity-60"
              title="Reset counter to 0 so next quote will be #0001"
            >
              <span className="material-symbols-outlined text-[16px]">restart_alt</span>
              <span>Reset to 0000</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Leads Feed */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
              Recent Contact Inquiries
            </h3>
            <p className="text-xs text-slate-500">Live submissions captured via public forms</p>
          </div>
          <button
            onClick={() => onNavigateTab("leads")}
            className="text-xs font-label-spec font-bold uppercase text-secondary hover:underline flex items-center gap-1"
          >
            <span>Open Leads CRM</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        {stats?.recentLeads && stats.recentLeads.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {stats.recentLeads.map((lead: any) => (
              <div key={lead._id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{lead.name}</span>
                    {lead.company && (
                      <span className="text-xs text-slate-500">({lead.company})</span>
                    )}
                    <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase">
                      {lead.status}
                    </span>
                  </div>
                  {lead.message && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1 max-w-2xl font-body-md">
                      {lead.message}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-slate-500 shrink-0">
                  <span className="flex items-center gap-1 font-bold text-slate-800">
                    <span className="material-symbols-outlined text-[16px] text-slate-400">call</span>
                    <span>{lead.phone}</span>
                  </span>
                  <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-6 text-center">
            No customer inquiries found in the database.
          </p>
        )}
      </div>

      {/* System Status Banner */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[28px]">dns</span>
          </div>
          <div>
            <h4 className="font-headline-sm text-base font-bold uppercase text-white">
              Database: MongoDB Atlas (beacon_db)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Backend running in development mode on port 8000 with Cloudinary and Mongoose active.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
            System Healthy
          </span>
        </div>
      </div>
    </div>
  );
}
