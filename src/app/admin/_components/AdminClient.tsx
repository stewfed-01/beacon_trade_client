"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { routes } from "@/lib/site";
import { loginAdminApi, verifyAdminTokenApi, fetchAdminStatsApi } from "@/lib/api";

// Modular tab components
import DashboardTab from "./_tabs/DashboardTab";
import LeadsTab from "./_tabs/LeadsTab";
import CustomersTab from "./_tabs/CustomersTab";
import ProductsTab from "./_tabs/ProductsTab";
import BrandsTab from "./_tabs/BrandsTab";
import ProjectsTab from "./_tabs/ProjectsTab";
import QuotesTab from "./_tabs/QuotesTab";
import ApplicationsTab from "./_tabs/ApplicationsTab";

type AdminTab = "dashboard" | "leads" | "customers" | "products" | "brands" | "applications" | "projects" | "quotes";

interface AdminStats {
  totalProducts: number;
  totalBrands: number;
  totalProjects: number;
  totalApplications?: number;
  totalLeads: number;
  newLeads: number;
  recentLeads: any[];
  totalCustomers?: number;
}

export default function AdminClient() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [adminToken, setAdminToken] = useState<string>("");

  // Mobile off-canvas sidebar state: hidden by default on mobile, slides in/out on button click
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Form states
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live stats state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  // Check existing session token on load
  useEffect(() => {
    async function checkExistingAuth() {
      const savedToken = typeof window !== "undefined" ? localStorage.getItem("beacon_admin_token") : null;
      if (savedToken) {
        const isValid = await verifyAdminTokenApi(savedToken);
        if (isValid) {
          setIsLoggedIn(true);
          setAdminToken(savedToken);
          loadDashboardStats(savedToken);
        } else {
          localStorage.removeItem("beacon_admin_token");
        }
      }
      setIsCheckingAuth(false);
    }
    checkExistingAuth();
  }, []);

  async function loadDashboardStats(token: string) {
    setIsLoadingStats(true);
    const startTime = Date.now();
    const data = await fetchAdminStatsApi(token);
    if (data) {
      setStats(data);
    }
    // Ensure smooth visual feedback of at least 350ms so user sees the refresh action
    const elapsed = Date.now() - startTime;
    if (elapsed < 350) {
      await new Promise((r) => setTimeout(r, 350 - elapsed));
    }
    setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    setIsLoadingStats(false);
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    const result = await loginAdminApi({
      id: adminId,
      password,
    });

    setIsSubmitting(false);

    if (result.success && result.token) {
      localStorage.setItem("beacon_admin_token", result.token);
      setAdminToken(result.token);
      setIsLoggedIn(true);
      setIsSidebarOpen(false);
      loadDashboardStats(result.token);
    } else {
      setAuthError(result.message || "Invalid Admin ID or Password. Check server .env settings.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("beacon_admin_token");
    setAdminToken("");
    setIsLoggedIn(false);
    setAdminId("");
    setPassword("");
    setStats(null);
    setIsSidebarOpen(false);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-white">
          <span className="material-symbols-outlined text-[36px] text-secondary animate-spin">
            progress_activity
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
            Checking Admin Credentials...
          </span>
        </div>
      </div>
    );
  }

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/10">
          <div className="flex items-center gap-3.5 mb-6 sm:mb-8">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-secondary flex items-center justify-center font-bold shadow-md shrink-0">
              <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
            </div>
            <div>
              <h1 className="font-headline-sm text-xl sm:text-2xl font-bold uppercase text-slate-900 leading-tight">
                Beacon Admin Portal
              </h1>
              <p className="text-xs text-slate-500 font-mono">Restricted Management Console</p>
            </div>
          </div>

          {authError && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
              <span className="material-symbols-outlined text-rose-600 text-[20px] shrink-0">error</span>
              <span className="font-medium">{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1.5">
                Admin ID / Username
              </label>
              <input
                required
                type="text"
                autoComplete="username"
                placeholder="Enter admin ID..."
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1.5">
                Admin Password
              </label>
              <input
                required
                type="password"
                autoComplete="current-password"
                placeholder="Enter password from server env..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-full bg-slate-900 py-3.5 font-label-lg font-bold text-white shadow hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock_open</span>
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>

            <div className="text-center mt-4">
              <Link
                href={routes.home}
                className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 hover:text-slate-900 transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                <span>Return to Public Website</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Shell
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between border-b border-white/10 shrink-0 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Hamburger / Close toggle button: visible on screens below lg */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label={isSidebarOpen ? "Close sidebar menu" : "Open sidebar menu"}
            className="lg:hidden flex items-center justify-center h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer shrink-0"
            title={isSidebarOpen ? "Close menu" : "Open menu"}
          >
            <span className="material-symbols-outlined text-[22px]">
              {isSidebarOpen ? "close" : "menu"}
            </span>
          </button>

          <div className="h-8 w-8 rounded-lg bg-secondary text-slate-950 flex items-center justify-center font-bold shrink-0">
            <span className="material-symbols-outlined text-[18px]">shield</span>
          </div>

          <div>
            <span className="font-headline-sm text-sm sm:text-base font-bold uppercase tracking-wider text-white block">
              Beacon Trade <span className="text-secondary">Admin</span>
            </span>
          </div>

          <span className="hidden xl:inline-flex rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase items-center gap-1 ml-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Verified Server Session</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 text-xs font-label-spec">
          {/* Refresh Data button directly on Admin Header */}
          <button
            onClick={() => {
              const token = localStorage.getItem("beacon_admin_token") || adminToken;
              if (token) loadDashboardStats(token);
            }}
            disabled={isLoadingStats}
            className="rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white px-3 py-1.5 font-bold transition-all flex items-center gap-1.5 cursor-pointer text-xs disabled:opacity-50"
            title="Refresh live database counts and dashboard data"
          >
            <span className={`material-symbols-outlined text-[16px] ${isLoadingStats ? "animate-spin text-secondary" : ""}`}>
              refresh
            </span>
            <span className="hidden sm:inline">{isLoadingStats ? "Refreshing..." : "Refresh Data"}</span>
          </button>

          <Link
            href={routes.home}
            target="_blank"
            className="rounded-full bg-white/5 hover:bg-white/15 px-3 py-1.5 text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <span className="hidden sm:inline">View Live Site</span>
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-full bg-white/10 hover:bg-rose-500/20 hover:text-rose-300 px-3 py-1.5 font-bold transition-colors flex items-center gap-1 text-slate-300 cursor-pointer text-xs"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Admin Area */}
      <div className="flex flex-1 relative min-h-0">
        {/* Mobile Backdrop Overlay (closes drawer on click) */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
            aria-hidden="true"
          />
        )}

        {/* Sidebar:
            - Desktop (lg:): Static docked panel on the left (w-64)
            - Mobile (< lg:): Hidden by default off-screen (-translate-x-full).
                              Slides in (translate-x-0) when button is clicked.
                              Slides out when button or a tab is clicked.
        */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white border-r border-slate-200 p-5 flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-in-out
            lg:static lg:z-auto lg:w-64 lg:shadow-none lg:translate-x-0 lg:transition-none
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <div>
            {/* Drawer Header (with close button for mobile) */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <span className="text-[11px] font-mono font-bold uppercase text-slate-400">
                Operations &amp; Content
              </span>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden h-7 w-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close sidebar"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <nav className="flex flex-col gap-1.5">
              {[
                { id: "dashboard", label: "Overview", icon: "dashboard" },
                { id: "leads", label: "Leads & CRM", icon: "inbox" },
                { id: "customers", label: "Customers CRM", icon: "group" },
                { id: "products", label: "Products Catalog", icon: "inventory_2" },
                { id: "brands", label: "Authorized Brands", icon: "verified" },
                { id: "applications", label: "Solutions & Apps", icon: "construction" },
                { id: "projects", label: "Showcase Projects", icon: "apartment" },
                { id: "quotes", label: "Quote Requests", icon: "request_quote" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as AdminTab);
                    setIsSidebarOpen(false); // smoothly slide out drawer when selecting on mobile
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-slate-900 text-white font-bold shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </div>
                  {tab.id === "dashboard" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      LIVE
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-bold">
                      ACTIVE
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 mt-6 lg:mt-0">
            <span className="font-bold text-slate-700 block mb-1">Modular Architecture</span>
            Tabs are organized into separate components under <code className="text-secondary font-mono">_components/_tabs/</code>.
          </div>
        </aside>

        {/* Content Pane:
            Full width (w-full min-w-0), so it is NEVER squeezed by the sidebar on mobile!
        */}
        <main className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeTab === "dashboard" && (
            <DashboardTab
              stats={stats}
              isLoading={isLoadingStats}
              lastUpdated={lastUpdated}
              token={adminToken}
              onRefresh={() => {
                const token = localStorage.getItem("beacon_admin_token") || adminToken;
                if (token) loadDashboardStats(token);
              }}
              onNavigateTab={(tab) => {
                setActiveTab(tab as AdminTab);
                setIsSidebarOpen(false);
              }}
            />
          )}

          {activeTab === "leads" && <LeadsTab token={adminToken} />}

          {activeTab === "customers" && <CustomersTab token={adminToken} />}

          {activeTab === "products" && <ProductsTab token={adminToken} />}

          {activeTab === "brands" && <BrandsTab token={adminToken} />}

          {activeTab === "applications" && <ApplicationsTab token={adminToken} />}

          {activeTab === "projects" && <ProjectsTab token={adminToken} />}

          {activeTab === "quotes" && <QuotesTab token={adminToken} />}
        </main>
      </div>
    </div>
  );
}
