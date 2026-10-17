"use client";

import React, { useState, useEffect } from "react";
import {
  fetchAdminCustomersApi,
  fetchAdminCustomerByIdApi,
  updateAdminCustomerApi,
  addAdminCustomerNoteApi,
  deleteAdminCustomerApi,
  CustomerDTO,
  CustomerDetailDTO,
} from "@/lib/api";

interface Props {
  token: string;
}

const CUSTOMER_TYPES = [
  { value: "all", label: "All Types" },
  { value: "contractor", label: "Contractor" },
  { value: "applicator", label: "Applicator" },
  { value: "builder", label: "Builder" },
  { value: "dealer", label: "Dealer" },
  { value: "retail", label: "Retail Buyer" },
  { value: "other", label: "Other" },
];

export default function CustomersTab({ token }: Props) {
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [duplicateNamesCount, setDuplicateNamesCount] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sameNameOnly, setSameNameOnly] = useState(false);
  const [sortBy, setSortBy] = useState("recent");

  // Selected Customer Modal / Drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetailDTO | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<CustomerDTO>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Notes
  const [newNoteText, setNewNoteText] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Delete State
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Load customer list
  useEffect(() => {
    loadCustomers();
  }, [typeFilter, sameNameOnly, sortBy]);

  async function loadCustomers() {
    setIsLoading(true);
    const params: Record<string, string> = {};
    if (typeFilter !== "all") params.type = typeFilter;
    if (sameNameOnly) params.sameNameOnly = "true";
    if (sortBy) params.sort = sortBy;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    const res = await fetchAdminCustomersApi(token, params);
    if (res.success) {
      setCustomers(res.data);
      setTotalCount(res.total);
      setDuplicateNamesCount(res.duplicateNamesCount);
    }
    setIsLoading(false);
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadCustomers();
  };

  // Open Customer Detail Drawer
  const openCustomerDetail = async (id: string) => {
    setSelectedCustomerId(id);
    setIsLoadingDetail(true);
    setIsEditing(false);

    const res = await fetchAdminCustomerByIdApi(token, id);
    if (res.success && res.data) {
      setSelectedCustomer(res.data);
      setEditFormData({
        name: res.data.name,
        company: res.data.company || "",
        type: res.data.type || "other",
        email: res.data.email || "",
        city: res.data.city || "",
        address: res.data.address || "",
        gstin: res.data.gstin || "",
        isActive: res.data.isActive ?? true,
      });
    }
    setIsLoadingDetail(false);
  };

  const closeDetail = () => {
    setSelectedCustomerId(null);
    setSelectedCustomer(null);
    setIsEditing(false);
  };

  // Save Customer Edits
  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;

    setIsSaving(true);
    const res = await updateAdminCustomerApi(token, selectedCustomerId, editFormData);
    setIsSaving(false);

    if (res.success && res.data) {
      setSelectedCustomer((prev) => (prev ? { ...prev, ...res.data } : null));
      setCustomers((prev) =>
        prev.map((c) => (c._id === selectedCustomerId ? { ...c, ...res.data } : c))
      );
      setIsEditing(false);
      setActionMessage({ type: "success", text: "Customer details updated successfully." });
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({ type: "error", text: res.message || "Failed to update customer." });
    }
  };

  // Add Note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedCustomerId) return;

    setIsAddingNote(true);
    const res = await addAdminCustomerNoteApi(token, selectedCustomerId, newNoteText.trim(), "Admin");
    setIsAddingNote(false);

    if (res.success && res.data && selectedCustomer) {
      setSelectedCustomer({ ...selectedCustomer, notes: res.data });
      setNewNoteText("");
    }
  };

  // Delete Customer
  const handleDeleteCustomer = async () => {
    if (!deletingCustomer) return;

    setIsDeleting(true);
    const res = await deleteAdminCustomerApi(token, deletingCustomer._id);
    setIsDeleting(false);

    if (res.success) {
      setCustomers((prev) => prev.filter((c) => c._id !== deletingCustomer._id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      if (selectedCustomerId === deletingCustomer._id) {
        closeDetail();
      }
      setDeletingCustomer(null);
      setActionMessage({ type: "success", text: res.message || "Customer deleted." });
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({ type: "error", text: res.message || "Failed to delete customer." });
    }
  };

  return (
    <div>
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
              Customers CRM
            </h2>
            <span className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-xs font-mono font-bold">
              {totalCount} Total
            </span>
            {duplicateNamesCount > 0 && (
              <button
                onClick={() => setSameNameOnly(!sameNameOnly)}
                className={`rounded-full px-3 py-0.5 text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                  sameNameOnly
                    ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                    : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                }`}
                title="Click to toggle customers who share the same name"
              >
                <span className="material-symbols-outlined text-[14px]">people</span>
                <span>{duplicateNamesCount} Names Shared</span>
                {sameNameOnly && <span className="text-[10px] uppercase font-bold ml-1">(FILTERED)</span>}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Master database of contractors, applicators, dealers, and buyers. Same-name accounts are automatically detected.
          </p>
        </div>

        {/* Global Action Alerts */}
        {actionMessage && (
          <div
            className={`p-3 rounded-2xl text-xs flex items-center gap-2 self-start md:self-auto ${
              actionMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {actionMessage.type === "success" ? "check_circle" : "error"}
            </span>
            <span>{actionMessage.text}</span>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer name, company, phone, city, or GSTIN..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-secondary focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-label-spec font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            Search
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                loadCustomers();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              title="Clear search"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </form>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
          {/* Same Name Only Toggle Button */}
          <button
            type="button"
            onClick={() => setSameNameOnly(!sameNameOnly)}
            className={`px-3 py-2 rounded-xl border text-xs font-label-spec font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              sameNameOnly
                ? "bg-amber-500 text-slate-950 border-amber-600 font-extrabold shadow-sm"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">group</span>
            <span>Same Name Customers</span>
            {duplicateNamesCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-950/20 text-[10px] font-mono">
                {duplicateNamesCount}
              </span>
            )}
          </button>

          {/* Customer Type Dropdown */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold focus:outline-none cursor-pointer"
          >
            {CUSTOMER_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {/* Sort Order */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold focus:outline-none cursor-pointer"
          >
            <option value="recent">Sort: Most Recent Activity</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="quotes">Sort: Most Quotes</option>
            <option value="leads">Sort: Most Inquiries</option>
            <option value="oldest">Sort: Oldest Registered</option>
          </select>
        </div>
      </div>

      {/* Customer List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <span className="material-symbols-outlined text-[36px] text-secondary animate-spin">
              progress_activity
            </span>
            <span className="font-mono text-xs uppercase tracking-wider">Loading Customer Directory...</span>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <span className="material-symbols-outlined text-[28px]">person_off</span>
            </div>
            <h4 className="font-headline-sm text-base font-bold text-slate-800">No Customers Found</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              {sameNameOnly
                ? "No duplicate same-name customers found in database."
                : searchQuery
                ? `No customers match query "${searchQuery}".`
                : "Customers will automatically be recorded here as clients submit quotes and inquiries."}
            </p>
            {(sameNameOnly || searchQuery || typeFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSameNameOnly(false);
                  setTypeFilter("all");
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 font-label-spec font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Customer &amp; Company</th>
                  <th className="px-5 py-3.5">Direct Contact</th>
                  <th className="px-5 py-3.5">Location &amp; GSTIN</th>
                  <th className="px-5 py-3.5 text-center">Inquiry Stats</th>
                  <th className="px-5 py-3.5">Last Active</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => {
                  const phoneDigits = c.phone.replace(/\D/g, "");
                  const cleanPhone = phoneDigits.length > 10 ? phoneDigits.slice(-10) : phoneDigits;
                  const waUrl = `https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
                    c.name
                  )},%20Beacon%20Trade%20representative%20reaching%20out.`;

                  return (
                    <tr
                      key={c._id}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => openCustomerDetail(c._id)}
                    >
                      {/* Name & Company */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-2.5">
                          <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center shrink-0 border border-slate-200">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm">{c.name}</span>

                              {/* Highlight Same-Name Accounts */}
                              {c.hasSameName && (
                                <span
                                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 px-2 py-0.5 text-[10px] font-mono font-bold"
                                  title={`${c.sameNameCount} separate customer accounts share this exact name`}
                                >
                                  <span className="material-symbols-outlined text-[12px]">group</span>
                                  <span>Same Name ({c.sameNameCount})</span>
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-0.5 text-slate-500 text-xs">
                              {c.company ? (
                                <span className="font-semibold text-slate-700">{c.company}</span>
                              ) : (
                                <span className="text-slate-400 italic">Individual Buyer</span>
                              )}
                              <span>•</span>
                              <span className="capitalize px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">
                                {c.type || "other"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Direct Contact Links */}
                      <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-800 text-xs tracking-wide">
                              +91 {cleanPhone}
                            </span>
                            {/* WhatsApp Button */}
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-6 w-6 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 flex items-center justify-center transition-colors"
                              title="Chat on WhatsApp"
                            >
                              <span className="material-symbols-outlined text-[14px]">chat</span>
                            </a>
                            {/* Direct Phone Call */}
                            <a
                              href={`tel:+91${cleanPhone}`}
                              className="h-6 w-6 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center transition-colors"
                              title="Call Customer"
                            >
                              <span className="material-symbols-outlined text-[14px]">call</span>
                            </a>
                          </div>

                          {c.email && (
                            <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px] text-slate-400">mail</span>
                              <span>{c.email}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Location & GSTIN */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-slate-700 font-medium">
                            {c.city || "Navi Mumbai"}
                          </span>
                          {c.gstin ? (
                            <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 w-fit">
                              GST: {c.gstin}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-mono">Unregistered GST</span>
                          )}
                        </div>
                      </td>

                      {/* Inquiry Stats */}
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span
                            className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-[11px] font-bold"
                            title="Total Quotes requested"
                          >
                            {c.stats?.quotes ?? 0} Quotes
                          </span>
                          <span
                            className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-[11px] font-bold"
                            title="Total Leads / Contact Inquiries"
                          >
                            {c.stats?.leads ?? 0} Leads
                          </span>
                        </div>
                      </td>

                      {/* Last Active */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-[11px] text-slate-500">
                          {c.stats?.lastEnquiryAt
                            ? new Date(c.stats.lastEnquiryAt).toLocaleDateString()
                            : new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openCustomerDetail(c._id)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                            title="View Customer Profile"
                          >
                            <span>Profile</span>
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </button>
                          <button
                            onClick={() => setDeletingCustomer(c)}
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete Customer"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile Drawer / Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300">
          <div className="w-full max-w-2xl bg-white h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-white/10 text-secondary flex items-center justify-center font-bold text-lg">
                  {selectedCustomer?.name?.charAt(0) || "C"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-headline-sm text-lg font-bold text-white uppercase">
                      {selectedCustomer?.name || "Customer Profile"}
                    </h3>
                    {selectedCustomer?.hasSameName && (
                      <span className="rounded-full bg-amber-500 text-slate-950 font-mono px-2 py-0.5 text-[10px] font-bold">
                        Same Name ({selectedCustomer.sameNameCount} Accounts)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    Phone ID: +91 {selectedCustomer?.phone} • {selectedCustomer?.company || "Individual Buyer"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={closeDetail}
                  className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isLoadingDetail ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                  <span className="material-symbols-outlined text-[36px] text-secondary animate-spin">
                    progress_activity
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider">Loading Profile...</span>
                </div>
              ) : selectedCustomer ? (
                <>
                  {/* SAME NAME ACCOUNTS BANNER */}
                  {selectedCustomer.sameNameCustomers && selectedCustomer.sameNameCustomers.length > 0 && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                      <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider mb-2">
                        <span className="material-symbols-outlined text-[18px] text-amber-600">people</span>
                        <span>
                          {selectedCustomer.sameNameCustomers.length} Other Customer(s) Share This Exact Name
                        </span>
                      </div>
                      <p className="text-xs text-amber-800 mb-3">
                        These are separate customer records with different phone numbers registered under the name{" "}
                        <strong>{selectedCustomer.name}</strong>:
                      </p>

                      <div className="space-y-2">
                        {selectedCustomer.sameNameCustomers.map((other) => (
                          <div
                            key={other._id}
                            className="p-3 rounded-xl bg-white border border-amber-200 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <span className="font-bold text-slate-900 block">{other.name}</span>
                              <span className="font-mono text-slate-500 text-[11px]">
                                Phone: +91 {other.phone} {other.company ? `• ${other.company}` : ""}{" "}
                                {other.city ? `• ${other.city}` : ""}
                              </span>
                            </div>
                            <button
                              onClick={() => openCustomerDetail(other._id)}
                              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs transition-colors cursor-pointer shrink-0"
                            >
                              Switch to this Account
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* EDIT MODE FORM */}
                  {isEditing ? (
                    <form onSubmit={handleSaveCustomer} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-2">
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                          Edit Customer Details
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            value={editFormData.name || ""}
                            onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Company / Firm</label>
                          <input
                            type="text"
                            value={editFormData.company || ""}
                            onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none"
                            placeholder="e.g. Acme Constructions"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Customer Type</label>
                          <select
                            value={editFormData.type || "other"}
                            onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none capitalize"
                          >
                            <option value="contractor">Contractor</option>
                            <option value="applicator">Applicator</option>
                            <option value="builder">Builder</option>
                            <option value="dealer">Dealer</option>
                            <option value="retail">Retail Buyer</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email Address</label>
                          <input
                            type="email"
                            value={editFormData.email || ""}
                            onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none"
                            placeholder="buyer@example.com"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">City / Region</label>
                          <input
                            type="text"
                            value={editFormData.city || ""}
                            onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none"
                            placeholder="e.g. Navi Mumbai"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">GSTIN Number</label>
                          <input
                            type="text"
                            value={editFormData.gstin || ""}
                            onChange={(e) => setEditFormData({ ...editFormData, gstin: e.target.value.toUpperCase() })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold focus:outline-none uppercase"
                            placeholder="27AAAAA0000A1Z5"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Delivery / Billing Address</label>
                        <textarea
                          rows={2}
                          value={editFormData.address || ""}
                          onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none"
                          placeholder="Office / Site Address"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSaving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* SUMMARY DETAILS CARDS */
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">Customer Type</span>
                        <span className="text-xs font-bold text-slate-900 capitalize block mt-0.5">
                          {selectedCustomer.type || "Other"}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">Quotes Count</span>
                        <span className="text-xs font-bold text-slate-900 block mt-0.5">
                          {selectedCustomer.stats?.quotes ?? 0} Quotes
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">Leads Count</span>
                        <span className="text-xs font-bold text-slate-900 block mt-0.5">
                          {selectedCustomer.stats?.leads ?? 0} Leads
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">First Source</span>
                        <span className="text-xs font-bold text-slate-900 capitalize block mt-0.5">
                          {selectedCustomer.firstSource || "Website Form"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* LINKED QUOTE REQUESTS */}
                  <div className="border border-slate-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-secondary">request_quote</span>
                        <span>Linked Quote Requests ({selectedCustomer.quotes?.length ?? 0})</span>
                      </h4>
                    </div>

                    {selectedCustomer.quotes && selectedCustomer.quotes.length > 0 ? (
                      <div className="space-y-2">
                        {selectedCustomer.quotes.map((q: any) => (
                          <div
                            key={q._id}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-mono font-bold text-slate-900 block">
                                {q.quoteNumber || "Draft Quote"}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {q.items?.length ?? 1} Items • {new Date(q.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <span className="rounded-full bg-slate-200 text-slate-700 px-2 py-0.5 text-[10px] font-mono font-bold uppercase">
                              {q.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No quotes recorded for this customer phone yet.</p>
                    )}
                  </div>

                  {/* LINKED LEADS & CONTACT MESSAGES */}
                  <div className="border border-slate-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-secondary">inbox</span>
                        <span>Linked Contact Inquiries ({selectedCustomer.leads?.length ?? 0})</span>
                      </h4>
                    </div>

                    {selectedCustomer.leads && selectedCustomer.leads.length > 0 ? (
                      <div className="space-y-2">
                        {selectedCustomer.leads.map((l: any) => (
                          <div
                            key={l._id}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-slate-800">{l.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(l.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {l.message && (
                              <p className="text-slate-600 text-xs line-clamp-2">{l.message}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No contact leads recorded for this customer phone yet.</p>
                    )}
                  </div>

                  {/* INTERNAL ADMIN NOTES */}
                  <div className="border border-slate-200 rounded-2xl p-4">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-secondary">notes</span>
                      <span>Internal Notes</span>
                    </h4>

                    {selectedCustomer.notes && selectedCustomer.notes.length > 0 ? (
                      <div className="space-y-2 mb-3">
                        {selectedCustomer.notes.map((n, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                            <p className="text-slate-800">{n.text}</p>
                            <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                              By {n.byName || "Admin"} • {new Date(n.at).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic mb-3">No internal notes added yet.</p>
                    )}

                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        placeholder="Add an internal note about this customer..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isAddingNote || !newNoteText.trim()}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {isAddingNote ? "Adding..." : "Add Note"}
                      </button>
                    </form>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-[24px]">delete</span>
            </div>
            <h3 className="font-headline-sm text-lg font-bold text-slate-900 uppercase">
              Delete Customer Record?
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Are you sure you want to delete customer <strong>{deletingCustomer.name}</strong> (+91 {deletingCustomer.phone})? This will not delete their historical quotes or leads, but removes their customer profile.
            </p>

            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setDeletingCustomer(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCustomer}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
