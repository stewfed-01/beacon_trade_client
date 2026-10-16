"use client";

import React, { useState, useEffect } from "react";
import {
  fetchAdminLeadsApi,
  updateAdminLeadStatusApi,
  addAdminLeadNoteApi,
  deleteAdminLeadApi,
} from "@/lib/api";

interface Props {
  token: string;
}

interface ParsedLeadMessage {
  division: string | null;
  subject: string | null;
  body: string;
}

function parseLeadMessage(rawMessage?: string): ParsedLeadMessage {
  if (!rawMessage) return { division: null, subject: null, body: "" };

  let text = rawMessage.trim();
  let division: string | null = null;
  let subject: string | null = null;

  const divisionMatch = text.match(/\[Division:\s*([^\]]+)\]/i);
  if (divisionMatch) {
    division = divisionMatch[1].trim();
    text = text.replace(divisionMatch[0], "").trim();
  }

  const subjectMatch = text.match(/\[Subject:\s*([^\]]+)\]/i);
  if (subjectMatch) {
    subject = subjectMatch[1].trim();
    text = text.replace(subjectMatch[0], "").trim();
  }

  return { division, subject, body: text };
}

export default function LeadsTab({ token }: Props) {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [newNoteText, setNewNoteText] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete State
  const [deletingLead, setDeletingLead] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    loadLeads();
  }, [statusFilter]);

  async function loadLeads() {
    setIsLoading(true);
    const params: Record<string, string> = {};
    if (statusFilter !== "all") params.status = statusFilter;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    const res = await fetchAdminLeadsApi(token, params);
    if (res.success) {
      setLeads(res.data);
    }
    setIsLoading(false);
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadLeads();
  };

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    setIsUpdating(true);
    const res = await updateAdminLeadStatusApi(token, leadId, newStatus);
    if (res.success) {
      setLeads((prev) =>
        prev.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l))
      );
      if (selectedLead && selectedLead._id === leadId) {
        setSelectedLead((prev: any) => ({ ...prev, status: newStatus }));
      }
    }
    setIsUpdating(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedLead) return;

    const res = await addAdminLeadNoteApi(token, selectedLead._id, newNoteText.trim());
    if (res.success && res.data) {
      setSelectedLead((prev: any) => ({ ...prev, notes: res.data }));
      setNewNoteText("");
    }
  };

  const handleDeleteLead = async () => {
    if (!deletingLead) return;
    setIsDeleting(true);
    setActionError(null);

    const res = await deleteAdminLeadApi(token, deletingLead._id);
    if (res.success) {
      setLeads((prev) => prev.filter((l) => l._id !== deletingLead._id));
      if (selectedLead && selectedLead._id === deletingLead._id) {
        setSelectedLead(null);
      }
      setDeletingLead(null);
    } else {
      setActionError(res.message || "Failed to delete lead inquiry.");
    }
    setIsDeleting(false);
  };

  return (
    <div>
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Leads &amp; Customer Inquiries
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total {leads.length} inquiries captured across public forms and direct taps.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-sm w-full">
          <input
            type="text"
            placeholder="Search by name, phone, company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {["all", "new", "contacted", "quoted", "won", "lost", "spam"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold uppercase transition-all ${
              statusFilter === st
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
              progress_activity
            </span>
            <span className="text-xs font-mono uppercase">Loading Inquiries...</span>
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-[48px] text-slate-300">inbox</span>
            <p className="mt-2 text-sm text-slate-600 font-medium">
              {statusFilter !== "all" || searchQuery.trim()
                ? "No inquiries found matching this filter."
                : "No customer inquiries found in the database."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Contact &amp; Location</th>
                  <th className="p-4">Message / Requirements</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 text-sm">{lead.name}</div>
                      {lead.company && (
                        <div className="text-[11px] text-slate-500">{lead.company}</div>
                      )}
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {new Date(lead.createdAt).toLocaleString()}
                      </div>
                    </td>

                    <td className="p-4 font-mono">
                      <div className="font-bold text-slate-800 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-secondary">call</span>
                        <span>{lead.phone}</span>
                      </div>
                      {lead.email && <div className="text-slate-500 text-[11px] mt-0.5">{lead.email}</div>}
                      {lead.city && <div className="text-slate-400 text-[10px]">{lead.city}</div>}
                    </td>

                    <td className="p-4 max-w-xs">
                      <p className="line-clamp-2 text-slate-600 text-xs">
                        {lead.message || <span className="italic text-slate-400">No message provided</span>}
                      </p>
                    </td>

                    <td className="p-4 font-mono">
                      <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                        {lead.source}
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={lead.status}
                        disabled={isUpdating}
                        onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold uppercase border bg-white focus:outline-none focus:ring-1 focus:ring-secondary ${
                          lead.status === "new"
                            ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                            : lead.status === "contacted"
                            ? "border-sky-300 text-sky-800 bg-sky-50"
                            : lead.status === "quoted"
                            ? "border-amber-300 text-amber-800 bg-amber-50"
                            : lead.status === "won"
                            ? "border-emerald-500 text-emerald-900 bg-emerald-100"
                            : "border-slate-300 text-slate-700"
                        }`}
                      >
                        <option value="new">NEW</option>
                        <option value="contacted">CONTACTED</option>
                        <option value="quoted">QUOTED</option>
                        <option value="won">WON</option>
                        <option value="lost">LOST</option>
                        <option value="spam">SPAM</option>
                      </select>
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          onClick={() => {
                            setActionError(null);
                            setDeletingLead(lead);
                          }}
                          title="Delete Inquiry"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                        <button
                          onClick={() => setSelectedLead(lead)}
                          title="View Details"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-[11px] uppercase tracking-wider transition-all"
                        >
                          <span>Details</span>
                          <span className="material-symbols-outlined text-[14px]">visibility</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details & Notes Modal Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-headline-sm text-xl font-bold uppercase text-slate-900">
                  {selectedLead.name}
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Lead ID: {selectedLead._id}
                </span>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="my-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 font-bold uppercase block mb-0.5">Phone</span>
                  <a href={`tel:${selectedLead.phone}`} className="font-mono font-bold text-slate-900 hover:text-secondary">
                    {selectedLead.phone}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block mb-0.5">Email</span>
                  <span className="font-mono text-slate-800">{selectedLead.email || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block mb-0.5">Company</span>
                  <span className="font-medium text-slate-800">{selectedLead.company || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block mb-0.5">Location</span>
                  <span className="font-medium text-slate-800">{selectedLead.city || "—"}</span>
                </div>
              </div>

              {(() => {
                const parsed = parseLeadMessage(selectedLead.message);
                return (
                  <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[11px] text-slate-900 tracking-wider">
                        <span className="material-symbols-outlined text-[17px] text-secondary">assignment</span>
                        <span>Customer Requirements</span>
                      </div>

                      {parsed.division && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-900">
                          <span className="material-symbols-outlined text-[12px]">domain</span>
                          <span>{parsed.division}</span>
                        </span>
                      )}
                    </div>

                    {parsed.subject && (
                      <div className="mb-2 text-xs font-semibold text-slate-700">
                        Subject: {parsed.subject}
                      </div>
                    )}

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-slate-800 text-[13px] leading-relaxed whitespace-pre-wrap font-sans">
                        {parsed.body || (
                          <span className="italic text-slate-400">No message entered.</span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Internal Notes Section */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-slate-700 font-bold uppercase block mb-2">Staff Notes &amp; Follow-ups</span>
                {selectedLead.notes && selectedLead.notes.length > 0 ? (
                  <div className="space-y-2 mb-3">
                    {selectedLead.notes.map((n: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <p className="text-slate-800">{n.text}</p>
                        <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                          {n.byName || "Staff"} • {new Date(n.at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 mb-3">No staff notes added yet.</p>
                )}

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add follow-up note..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs uppercase hover:bg-slate-800"
                  >
                    Add
                  </button>
                </form>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  setDeletingLead(selectedLead);
                  setActionError(null);
                }}
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[15px]">delete</span>
                <span>Delete</span>
              </button>

              <button
                onClick={() => setSelectedLead(null)}
                className="px-5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold text-xs uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="h-10 w-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">delete_forever</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                  Delete Inquiry
                </h3>
                <span className="text-[11px] font-mono text-slate-400">Irreversible Action</span>
              </div>
            </div>

            {actionError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{actionError}</span>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently delete this customer inquiry from{" "}
              <strong className="text-slate-900 font-bold">{deletingLead.name}</strong> ({deletingLead.phone})?
              All associated notes and communication history will be removed.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingLead(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteLead}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 font-bold text-xs uppercase flex items-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {isDeleting && (
                  <span className="material-symbols-outlined text-[16px] animate-spin">
                    progress_activity
                  </span>
                )}
                <span>{isDeleting ? "Deleting..." : "Delete Permanently"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
