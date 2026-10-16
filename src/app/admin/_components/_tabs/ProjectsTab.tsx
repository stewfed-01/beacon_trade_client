"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { fetchProjects, updateAdminProjectApi, deleteAdminProjectApi } from "@/lib/api";
import { routes } from "@/lib/site";
import type { ProjectCardDTO } from "@/lib/types";

interface Props {
  token: string;
}

export default function ProjectsTab({ token }: Props) {
  const [projects, setProjects] = useState<ProjectCardDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Edit project state
  const [editingProject, setEditingProject] = useState<ProjectCardDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    location: "",
    year: "",
    scope: "",
    isFeatured: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Delete project state
  const [deletingProject, setDeletingProject] = useState<ProjectCardDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    setIsLoading(true);
    const data = await fetchProjects();
    setProjects(data);
    setIsLoading(false);
  }

  const handleOpenEdit = (project: ProjectCardDTO) => {
    setEditingProject(project);
    setEditFormData({
      title: project.title || "",
      location: project.location || "",
      year: project.year ? String(project.year) : "",
      scope: project.scope || "",
      isFeatured: !!project.isFeatured,
    });
    setActionError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsSaving(true);
    setActionError(null);

    const payload: Record<string, any> = {
      title: editFormData.title.trim(),
      scope: editFormData.scope.trim(),
      isFeatured: editFormData.isFeatured,
    };
    if (editFormData.location.trim()) {
      payload["location.city"] = editFormData.location.trim();
    }
    if (editFormData.year.trim()) {
      const parsedYear = parseInt(editFormData.year.trim(), 10);
      if (!isNaN(parsedYear)) payload.year = parsedYear;
    }

    const res = await updateAdminProjectApi(token, editingProject.id, payload);
    if (res.success && res.data) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === editingProject.id
            ? {
                ...p,
                title: res.data.title,
                scope: res.data.scope,
                location: res.data.location,
                year: res.data.year,
                isFeatured: res.data.isFeatured,
              }
            : p
        )
      );
      setEditingProject(null);
    } else {
      setActionError(res.message || "Failed to update project.");
    }
    setIsSaving(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProject) return;
    setIsDeleting(true);
    setActionError(null);

    const res = await deleteAdminProjectApi(token, deletingProject.id);
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== deletingProject.id));
      setDeletingProject(null);
    } else {
      setActionError(res.message || "Failed to delete project.");
    }
    setIsDeleting(false);
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.location && p.location.toLowerCase().includes(search.toLowerCase())) ||
      (p.scope && p.scope.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Showcase Projects ({projects.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Architectural and structural landmark installations supplied by Beacon Trade.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-sm w-full">
          <input
            type="text"
            placeholder="Search project, location, or scope..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
          />
        </div>
      </div>

      {/* Global Error Banner */}
      {actionError && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px] text-rose-500">error</span>
            {actionError}
          </span>
          <button onClick={() => setActionError(null)} className="text-rose-500 hover:text-rose-700">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Projects List */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
              progress_activity
            </span>
            <span className="text-xs font-mono uppercase">Loading Projects...</span>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-[48px] text-slate-300">apartment</span>
            <p className="mt-2 text-sm text-slate-600 font-medium">
              {search.trim()
                ? "No projects found matching your search."
                : "No showcase projects found in the database."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Project Title</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Scope &amp; Sector</th>
                  <th className="p-4">Year</th>
                  <th className="p-4">Highlight</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {project.coverUrl ? (
                          <img
                            src={project.coverUrl}
                            alt={project.title}
                            className="h-10 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <span className="material-symbols-outlined text-[18px]">apartment</span>
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{project.title}</div>
                          {project.kind && (
                            <div className="text-[10px] text-slate-400 font-mono uppercase">{project.kind}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-slate-700 font-mono">
                      {project.location || "Navi Mumbai, MH"}
                    </td>

                    <td className="p-4 text-slate-600 max-w-xs">
                      <div className="line-clamp-2">{project.scope || "Façade & Structural Glazing"}</div>
                    </td>

                    <td className="p-4 font-mono font-bold text-slate-800">
                      {project.year || "Recent"}
                    </td>

                    <td className="p-4">
                      {project.isFeatured ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="material-symbols-outlined text-[12px]">star</span>
                          <span>Featured</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs font-mono">Standard</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(project)}
                          title="Edit Project"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingProject(project)}
                          title="Delete Project"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                        <Link
                          href={routes.project(project.slug)}
                          target="_blank"
                          title="Preview Live Project"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-secondary hover:border-secondary transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                  Edit Showcase Project
                </h3>
                <span className="text-xs font-mono text-slate-400">ID: {editingProject.id}</span>
              </div>
              <button
                onClick={() => setEditingProject(null)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-body-md">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={editFormData.location}
                    placeholder="e.g. Bandra Kurla Complex, Mumbai"
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Completion Year
                  </label>
                  <input
                    type="text"
                    value={editFormData.year}
                    placeholder="e.g. 2024"
                    onChange={(e) => setEditFormData({ ...editFormData, year: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Scope &amp; Material Application
                </label>
                <textarea
                  rows={3}
                  value={editFormData.scope}
                  onChange={(e) => setEditFormData({ ...editFormData, scope: e.target.value })}
                  placeholder="e.g. 18,000 sq m Unitized Glazing, 3M VHB Tape, DOWSIL 995 Structural Sealant"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="projectFeatured"
                  checked={editFormData.isFeatured}
                  onChange={(e) => setEditFormData({ ...editFormData, isFeatured: e.target.checked })}
                  className="rounded border-slate-300 text-secondary focus:ring-secondary h-4 w-4"
                />
                <label htmlFor="projectFeatured" className="font-bold text-slate-700 cursor-pointer">
                  Featured Project (Highlighted in home &amp; repair showcases)
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                >
                  {isSaving && (
                    <span className="material-symbols-outlined text-[16px] animate-spin">
                      progress_activity
                    </span>
                  )}
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center">
            <div className="h-14 w-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[32px]">warning</span>
            </div>
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
              Delete Project?
            </h3>
            <p className="text-xs text-slate-600 mt-2">
              Are you sure you want to permanently delete{" "}
              <strong className="text-slate-900">{deletingProject.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingProject(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1.5"
              >
                {isDeleting && (
                  <span className="material-symbols-outlined text-[14px] animate-spin">
                    progress_activity
                  </span>
                )}
                <span>{isDeleting ? "Deleting..." : "Confirm Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
