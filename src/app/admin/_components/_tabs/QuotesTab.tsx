"use client";

import React, { useState, useEffect } from "react";
import {
  fetchAdminQuotesApi,
  updateAdminQuoteStatusApi,
  addAdminQuoteNoteApi,
  deleteAdminQuoteApi,
} from "@/lib/api";

interface Props {
  token: string;
}

interface NormalizedRequirement {
  name: string;
  brand: string;
  quantity: number;
  unit: string;
  code?: string;
  specs?: string;
}

interface ParsedQuoteData {
  items: NormalizedRequirement[];
  customerNotes: string;
  division: string | null;
}

/**
 * Extracts and normalizes requirement items from either structured items array or legacy text format
 */
function extractQuoteItems(quote: any): ParsedQuoteData {
  if (!quote) return { items: [], customerNotes: "", division: null };

  let division: string | null = null;
  let rawNotes = (quote.notes || quote.message || "").trim();

  // Extract division tag e.g. [Division: Beacon Trade India (Corporate & Projects)]
  const divMatch = rawNotes.match(/\[Division:\s*([^\]]+)\]/i);
  if (divMatch) {
    division = divMatch[1].trim();
    rawNotes = rawNotes.replace(divMatch[0], "").trim();
  }

  // 1. Structured items from Quote model
  if (Array.isArray(quote.items) && quote.items.length > 0) {
    const items: NormalizedRequirement[] = quote.items.map((it: any) => {
      let brand = (it.brandName || "").trim();
      const name = (it.name || "Material Item").trim();

      // Detect known brand names from item name if brand is not explicitly filled
      if (!brand) {
        if (/^enox\b/i.test(name)) brand = "Enox";
        else if (/^(dow|dowsil)\b/i.test(name)) brand = "DOW";
        else if (/^sika\b/i.test(name)) brand = "Sika";
        else if (/^3m\b/i.test(name)) brand = "3M";
        else if (/^hardthread\b/i.test(name)) brand = "HardThread";
      }

      const specsList = [it.size, it.colour, it.note].filter(Boolean);

      return {
        name,
        brand: brand || "—",
        quantity: it.quantity || 1,
        unit: it.unit || "pcs",
        code: it.code,
        specs: specsList.length > 0 ? specsList.join(" · ") : undefined,
      };
    });

    // Remove repeated "Requested Materials:" lines from notes text
    const cleanNotes = rawNotes
      .replace(/Requested Materials.*?:/gi, "")
      .replace(/^\s*\d+[\.\)]\s*.*$/gm, "")
      .trim();

    return { items, customerNotes: cleanNotes, division };
  }

  // 2. Text fallback parser for any legacy format
  const items: NormalizedRequirement[] = [];
  const lines = rawNotes.split("\n");
  const leftoverLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^Requested Materials/i.test(line)) continue;
    if (/^Special Notes/i.test(line)) continue;

    // Matches: "1. 4 pcs x Silicone Applicator Gun" or "2. 1 set x Enox Top Patch Fitting"
    const match = line.match(
      /^(?:\d+[\.\)]\s*)?(\d+)\s*(pcs|box|carton|roll|cartridge|sausage|tube|set|sheet|kg|metre|bag|[a-zA-Z]+)?\s*(?:x|of|-)?\s*(.+)$/i
    );
    if (match && match[1] && match[3]) {
      const quantity = parseInt(match[1], 10) || 1;
      const unit = (match[2] || "pcs").trim();
      let fullDesc = match[3].trim();

      let brand = "—";
      let specs = "";

      // Extract trailing (specs)
      const parenMatch = fullDesc.match(/\(([^)]+)\)$/);
      if (parenMatch) {
        specs = parenMatch[1].trim();
        fullDesc = fullDesc.replace(parenMatch[0], "").trim();
      }

      if (/^enox\b/i.test(fullDesc)) brand = "Enox";
      else if (/^(dow|dowsil)\b/i.test(fullDesc)) brand = "DOW";
      else if (/^sika\b/i.test(fullDesc)) brand = "Sika";
      else if (/^3m\b/i.test(fullDesc)) brand = "3M";
      else if (/^hardthread\b/i.test(fullDesc)) brand = "HardThread";

      items.push({
        name: fullDesc,
        brand,
        quantity,
        unit,
        specs: specs || undefined,
      });
    } else {
      leftoverLines.push(line);
    }
  }

  return {
    items:
      items.length > 0
        ? items
        : [
            {
              name: rawNotes || "Commercial Pricing Inquiry",
              brand: "—",
              quantity: 1,
              unit: "pcs",
            },
          ],
    customerNotes: leftoverLines.join("\n").trim(),
    division,
  };
}

const STATUS_OPTIONS = [
  { value: "all", label: "ALL" },
  { value: "received", label: "RECEIVED" },
  { value: "quoted", label: "QUOTED" },
  { value: "confirmed", label: "CONFIRMED" },
  { value: "delivered", label: "DELIVERED" },
  { value: "cancelled", label: "CANCELLED" },
];

export default function QuotesTab({ token }: Props) {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedQuote, setSelectedQuote] = useState<any | null>(null);
  const [newNote, setNewNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadQuotes();
  }, [statusFilter]);

  async function loadQuotes() {
    setIsLoading(true);
    const params: Record<string, string> = {};
    if (statusFilter !== "all") params.status = statusFilter;

    const res = await fetchAdminQuotesApi(token, params);
    if (res.success) {
      setQuotes(res.data);
    }
    setIsLoading(false);
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    setIsUpdating(true);
    const res = await updateAdminQuoteStatusApi(token, id, newStatus);
    if (res.success) {
      setQuotes((prev) =>
        prev.map((q) => (q._id === id ? { ...q, status: newStatus } : q))
      );
      if (selectedQuote && selectedQuote._id === id) {
        setSelectedQuote((prev: any) => ({ ...prev, status: newStatus }));
      }
    } else {
      alert(res.message || "Failed to update quote status");
    }
    setIsUpdating(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedQuote) return;

    const res = await addAdminQuoteNoteApi(token, selectedQuote._id, newNote.trim());
    if (res.success && res.data) {
      setSelectedQuote((prev: any) => ({ ...prev, internalNotes: res.data }));
      setNewNote("");
    }
  };

  const handleDeleteQuote = async (id: string, quoteNumber?: string) => {
    if (!confirm(`Are you sure you want to permanently delete Quote ${quoteNumber || id}?`)) {
      return;
    }
    setIsUpdating(true);
    const res = await deleteAdminQuoteApi(token, id);
    if (res.success) {
      setQuotes((prev) => prev.filter((q) => q._id !== id));
      if (selectedQuote && selectedQuote._id === id) {
        setSelectedQuote(null);
      }
    } else {
      alert(res.message || "Failed to delete quote");
    }
    setIsUpdating(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
              Commercial Quotes &amp; RFQs
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
              Collection: quotes
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Price estimates, contractor bills of quantities (BOQ), and trade counter orders.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st.value}
              onClick={() => setStatusFilter(st.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold uppercase transition-all ${
                statusFilter === st.value
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm mb-6">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
              progress_activity
            </span>
            <span className="text-xs font-mono uppercase">Loading Quotes from Database...</span>
          </div>
        ) : quotes.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-[48px] text-slate-300">request_quote</span>
            <p className="mt-2 text-sm text-slate-600 font-medium">
              {statusFilter !== "all"
                ? `No quotes found with status "${statusFilter}".`
                : "No quotes found in the quotes collection."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Quote # &amp; Date</th>
                  <th className="p-4">Customer / Contractor</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Requirements Preview</th>
                  <th className="p-4">Quote Stage</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {quotes.map((q) => {
                  const customerName = q.contact?.name || q.name || "Customer";
                  const customerCompany = q.contact?.company || q.company;
                  const customerPhone = q.contact?.phone || q.phone;
                  const customerEmail = q.contact?.email || q.email;
                  const customerCity = q.contact?.city || q.city;
                  const quoteNo = q.quoteNumber || q._id.slice(-6);
                  const parsedData = extractQuoteItems(q);

                  return (
                    <tr key={q._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Quote # & Date */}
                      <td className="p-4">
                        <div className="font-mono font-bold text-slate-900 text-sm">{quoteNo}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {new Date(q.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Customer / Contractor */}
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{customerName}</div>
                        {customerCompany && (
                          <div className="text-[11px] text-slate-500 font-medium">{customerCompany}</div>
                        )}
                        {customerCity && (
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">{customerCity}</div>
                        )}
                      </td>

                      {/* Phone & Email */}
                      <td className="p-4 font-mono">
                        <div className="font-bold text-slate-800 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-secondary">call</span>
                          <a href={`tel:${customerPhone}`} className="hover:underline">
                            {customerPhone}
                          </a>
                        </div>
                        {customerEmail && (
                          <div className="text-slate-500 text-[11px] truncate max-w-[160px]">
                            {customerEmail}
                          </div>
                        )}
                      </td>

                      {/* Requirements Preview */}
                      <td className="p-4 max-w-sm">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                            {parsedData.items.length} item{parsedData.items.length !== 1 ? "s" : ""}
                          </span>
                          {parsedData.division && (
                            <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-900 font-mono text-[9px] font-bold uppercase truncate max-w-[180px]">
                              {parsedData.division}
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-2 text-slate-700 text-xs leading-relaxed">
                          {parsedData.items
                            .map((it) => `${it.quantity} ${it.unit} x ${it.name}`)
                            .join(", ")}
                        </p>
                      </td>

                      {/* Status Dropdown */}
                      <td className="p-4">
                        <select
                          value={q.status}
                          disabled={isUpdating}
                          onChange={(e) => handleStatusChange(q._id, e.target.value)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold uppercase border bg-white focus:outline-none focus:ring-1 focus:ring-secondary ${
                            q.status === "quoted"
                              ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                              : q.status === "received"
                              ? "border-amber-300 text-amber-800 bg-amber-50"
                              : q.status === "confirmed"
                              ? "border-indigo-300 text-indigo-800 bg-indigo-50"
                              : q.status === "delivered"
                              ? "border-sky-300 text-sky-800 bg-sky-50"
                              : "border-slate-300 text-slate-700"
                          }`}
                        >
                          <option value="received">RECEIVED</option>
                          <option value="quoted">QUOTED</option>
                          <option value="confirmed">CONFIRMED</option>
                          <option value="delivered">DELIVERED</option>
                          <option value="cancelled">CANCELLED</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedQuote(q)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 hover:border-secondary hover:text-secondary text-xs font-bold transition-all"
                            title="View quote details & specification table"
                          >
                            <span>Details</span>
                            <span className="material-symbols-outlined text-[14px]">visibility</span>
                          </button>

                          <button
                            onClick={() => handleDeleteQuote(q._id, quoteNo)}
                            disabled={isUpdating}
                            className="h-8 w-8 rounded-full border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 flex items-center justify-center transition-all cursor-pointer"
                            title="Delete Quote"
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

      {/* Quote Detail Drawer / Modal with Requirement Specification Table */}
      {selectedQuote && (() => {
        const customerName = selectedQuote.contact?.name || selectedQuote.name || "Customer";
        const customerCompany = selectedQuote.contact?.company || selectedQuote.company;
        const customerPhone = selectedQuote.contact?.phone || selectedQuote.phone || "";
        const customerEmail = selectedQuote.contact?.email || selectedQuote.email;
        const customerCity = selectedQuote.contact?.city || selectedQuote.city;
        const quoteNo = selectedQuote.quoteNumber || selectedQuote._id;

        const reqData = extractQuoteItems(selectedQuote);
        const cleanPhone = customerPhone.replace(/[^0-9]/g, "");
        const waNumber = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

        const internalNotesList = selectedQuote.internalNotes || selectedQuote.notesList || [];

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end">
            <div className="w-full max-w-2xl bg-white h-full shadow-2xl p-6 sm:p-7 overflow-y-auto flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                        Quote Details
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                          selectedQuote.status === "quoted"
                            ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                            : selectedQuote.status === "received"
                            ? "border-amber-300 text-amber-800 bg-amber-50"
                            : selectedQuote.status === "confirmed"
                            ? "border-indigo-300 text-indigo-800 bg-indigo-50"
                            : selectedQuote.status === "delivered"
                            ? "border-sky-300 text-sky-800 bg-sky-50"
                            : "border-slate-300 text-slate-700 bg-slate-50"
                        }`}
                      >
                        {selectedQuote.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400 font-mono">
                      <span>Ref: <strong>{quoteNo}</strong></span>
                      {selectedQuote.createdAt && (
                        <>
                          <span>•</span>
                          <span>{new Date(selectedQuote.createdAt).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedQuote(null)}
                    className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>

                <div className="space-y-5 text-xs font-body-md">
                  {/* Contractor / Contact Information Card */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="font-mono text-slate-400 uppercase text-[10px] block mb-1">
                      Contractor / Contact
                    </span>
                    <div className="font-bold text-slate-900 text-sm">{customerName}</div>
                    {customerCompany && (
                      <div className="text-slate-600 mt-0.5 font-medium">{customerCompany}</div>
                    )}
                    <div className="font-mono text-slate-700 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px] text-secondary">call</span>
                        <a href={`tel:${customerPhone}`} className="hover:text-secondary font-bold">
                          {customerPhone}
                        </a>
                      </div>
                      {customerCity && (
                        <div className="flex items-center gap-1 text-slate-500">
                          <span className="material-symbols-outlined text-[14px]">location_on</span>
                          <span>{customerCity}</span>
                        </div>
                      )}
                    </div>
                    {customerEmail && (
                      <div className="font-mono text-slate-500 mt-1.5">{customerEmail}</div>
                    )}
                  </div>

                  {/* REQUIREMENT SPECIFICATIONS TABLE */}
                  <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                    {/* Table Title Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-50 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-secondary">
                          table_view
                        </span>
                        <div>
                          <h4 className="font-headline-sm text-xs font-bold uppercase tracking-wider text-slate-900">
                            Requirement Specifications
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {reqData.items.length} line item{reqData.items.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>

                      {reqData.division && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-900">
                          <span className="material-symbols-outlined text-[12px]">domain</span>
                          <span>{reqData.division}</span>
                        </span>
                      )}
                    </div>

                    {/* Specification Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100/70 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3 w-10 text-center">#</th>
                            <th className="py-2.5 px-3">Product Name</th>
                            <th className="py-2.5 px-3">Brand</th>
                            <th className="py-2.5 px-3">Quantity</th>
                            <th className="py-2.5 px-3">Specs / Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-body-md">
                          {reqData.items.map((item, idx) => (
                            <tr key={idx} className="hover:bg-amber-50/20 transition-colors">
                              <td className="py-3 px-3 font-mono text-slate-400 text-center font-bold">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-3 font-bold text-slate-900 text-sm">
                                <div>{item.name}</div>
                                {item.code && (
                                  <span className="text-[10px] font-mono font-normal text-slate-400">
                                    SKU: {item.code}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                {item.brand && item.brand !== "—" ? (
                                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-900 text-white shadow-xs">
                                    {item.brand}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 font-mono text-xs">—</span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                <span className="font-mono font-bold text-slate-900 text-xs px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 whitespace-nowrap">
                                  {item.quantity} {item.unit}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-600 text-[11px]">
                                {item.specs || <span className="text-slate-300 italic">None</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Customer Project Notes if present */}
                    {reqData.customerNotes && (
                      <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-xs">
                        <span className="font-mono text-slate-400 uppercase text-[10px] block mb-1 font-semibold">
                          Special Instructions / Customer Notes
                        </span>
                        <p className="text-slate-800 text-xs leading-relaxed whitespace-pre-wrap font-sans">
                          {reqData.customerNotes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Internal Notes */}
                  <div>
                    <span className="font-mono text-slate-400 uppercase text-[10px] block mb-2">
                      Internal Staff Notes
                    </span>
                    <div className="space-y-2 mb-3">
                      {internalNotesList && internalNotesList.length > 0 ? (
                        internalNotesList.map((note: any, i: number) => (
                          <div key={i} className="p-3 rounded-xl bg-slate-100 text-xs text-slate-700">
                            <div>{note.text}</div>
                            <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                              {note.byName ? `${note.byName} • ` : ""}
                              {note.at ? new Date(note.at).toLocaleString() : ""}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No notes logged yet.</p>
                      )}
                    </div>

                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add pricing quotation or dispatch note..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-secondary focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-bold uppercase hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Log Note
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-5 border-t border-slate-100 mt-6 flex flex-col sm:flex-row items-center gap-2.5">
                <a
                  href={`tel:${customerPhone}`}
                  className="flex-1 w-full rounded-full bg-secondary text-slate-950 font-bold py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>Call ({customerPhone})</span>
                </a>

                {waNumber && (
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                      `Hello ${customerName}, this is Beacon Trade regarding your quote inquiry ${quoteNo}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-5 rounded-full border border-emerald-500 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px] text-emerald-600">chat</span>
                    <span>WhatsApp</span>
                  </a>
                )}

                <button
                  onClick={() => handleDeleteQuote(selectedQuote._id, quoteNo)}
                  className="w-full sm:w-auto px-4 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Delete Quote"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
