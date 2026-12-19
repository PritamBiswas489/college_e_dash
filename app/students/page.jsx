"use client";

import { useEffect, useState } from "react";
import DashboardShell, { useAuth } from "../../components/DashboardShell";
import { apiRequest, jsonRequest } from "../../lib/api";

function StudentContent() {
  const { can } = useAuth();
  const canView = can("students.view");
  const canUpdate = can("students.update");
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!canView) return;
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "20", search: query });
    apiRequest(`students?${params}`).then((result) => {
      if (active) setData(result);
    }).catch((failure) => {
      if (active) setError(failure.message);
    });
    return () => { active = false; };
  }, [canView, page, query, revision]);

  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      await apiRequest(`students/${encodeURIComponent(editing.id)}`, jsonRequest("PUT", {
        admission_number: form.get("admission_number"),
        full_name: form.get("full_name"),
        guardian_name: form.get("guardian_name"),
        guardian_mobile: form.get("guardian_mobile"),
        address: form.get("address"),
      }));
      setEditing(null);
      setData(null);
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  if (!canView) return <p role="alert" className="text-sm text-red-700">You do not have permission to view students.</p>;

  return (
    <>
      <div className="mb-4"><h1 className="text-xl font-bold text-[#34251f]">Student Management</h1><p className="mt-1 text-sm text-slate-500">Students enrolled in your authorized organizations.</p></div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form onSubmit={(event) => { event.preventDefault(); if (page !== 1 || search !== query) { setData(null); setError(""); setPage(1); setQuery(search); } }} className="mb-4 flex gap-2">
          <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search students" placeholder="Search name or admission number" className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm" />
          <button className="rounded-lg bg-[#a64c27] px-4 text-sm font-bold text-white">Search</button>
        </form>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        {!data && !error ? <p className="text-sm text-slate-500">Loading students...</p> : data && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="p-3">Name</th><th className="p-3">Admission no.</th><th className="p-3">Guardian</th><th className="p-3">Status</th>{canUpdate && <th className="p-3">Actions</th>}</tr></thead>
                <tbody>{data.data.map((student) => <tr key={student.id} className="border-b border-slate-100"><td className="p-3 font-semibold">{student.full_name}</td><td className="p-3">{student.admission_number}</td><td className="p-3">{student.guardian_name || "—"}</td><td className="p-3">{student.active ? "Active" : "Inactive"}</td>{canUpdate && <td className="p-3"><button type="button" onClick={() => setEditing(student)} className="font-semibold text-[#a64c27]">Edit</button></td>}</tr>)}</tbody>
              </table>
            </div>
            {!data.data.length && <p className="p-6 text-center text-sm text-slate-500">No students found.</p>}
            <div className="mt-4 flex items-center justify-between text-sm text-slate-600"><span>{data.pagination.total} students</span><div className="flex items-center gap-3"><button disabled={page <= 1} onClick={() => { setData(null); setError(""); setPage((value) => value - 1); }} className="disabled:opacity-40">Previous</button><span>Page {page} of {Math.max(data.pagination.pages, 1)}</span><button disabled={page >= data.pagination.pages} onClick={() => { setData(null); setError(""); setPage((value) => value + 1); }} className="disabled:opacity-40">Next</button></div></div>
          </>
        )}
      </div>
      {editing && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
        <div role="dialog" aria-modal="true" aria-labelledby="student-edit-title" className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
          <h2 id="student-edit-title" className="text-lg font-bold text-[#34251f]">Edit student</h2>
          <form onSubmit={save} className="mt-4 space-y-3">
            {[["full_name", "Name", true], ["admission_number", "Admission number", true], ["guardian_name", "Guardian name", false], ["guardian_mobile", "Guardian mobile", false], ["address", "Address", false]].map(([name, label, required]) => (
              <label key={name} className="block text-sm font-semibold text-slate-700">{label}<input name={name} required={required} defaultValue={editing[name] || ""} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 font-normal" /></label>
            ))}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="rounded-lg bg-[#a64c27] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : "Save"}</button></div>
          </form>
        </div>
      </div>}
    </>
  );
}

export default function StudentsPage() {
  return <DashboardShell title="Students" breadcrumb="Student Management"><StudentContent /></DashboardShell>;
}
