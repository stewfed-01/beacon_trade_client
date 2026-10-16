"use client";

import React from "react";

interface AdminStats {
  totalProducts: number;
  totalBrands: number;
  totalProjects: number;
  totalLeads: number;
  newLeads: number;
  recentLeads: any[];
}

interface Props {
  stats: AdminStats | null;
  isLoading: boolean;
  lastUpdated?: string;
  onRefresh: () => void;
  onNavigateTab: (tab: string) => void;
}

export default function DashboardTab({ stats, isLoading, lastUpdated, onRefresh, onNavigateTab }: Props) {
  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            System Overview
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live database counts and recent lead inquiries across Beacon Trade.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {lastUpdated && (
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              Synced {lastUpdated}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-300 bg-white text-xs font-label-spec font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all cursor-pointer disabled:opacity-60"
            title="Refresh database counts"
          >
            <span className={`material-symbols-outlined text-[16px] ${isLoading ? "animate-spin text-secondary" : ""}`}>
              refresh
            </span>
            <span>{isLoading ? "Refreshing..." : "Refresh Data"}</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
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
