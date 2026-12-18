"use client";

import { useMemo, useState } from "react";
import DashboardShell from "../../components/DashboardShell";
import { ChevronLeft, ChevronRight, Download, Edit3, Filter, MoreHorizontal, Plus, Search, Trash2, UploadCloud, X } from "lucide-react";
import { Toaster, toast } from "sonner";

const initialStudents = [
  { id: "CST24001", name: "Aarav Mehta", email: "aarav.mehta@edutrack.edu", phone: "+91 98765 43210", department: "Computer Science", course: "B.Tech", className: "CS-IV A", status: "Active", gender: "Male" },
  { id: "CST24002", name: "Ishita Sharma", email: "ishita.sharma@edutrack.edu", phone: "+91 98765 43211", department: "Computer Science", course: "B.Tech", className: "CS-IV A", status: "Active", gender: "Female" },
  { id: "ENG24018", name: "Rohan Patel", email: "rohan.patel@edutrack.edu", phone: "+91 98765 43212", department: "Engineering", course: "B.E.", className: "ME-II B", status: "Active", gender: "Male" },
  { id: "BUS24007", name: "Ananya Das", email: "ananya.das@edutrack.edu", phone: "+91 98765 43213", department: "Business", course: "BBA", className: "BBA-II", status: "Inactive", gender: "Female" },
  { id: "SCI24022", name: "Kabir Singh", email: "kabir.singh@edutrack.edu", phone: "+91 98765 43214", department: "Science", course: "B.Sc", className: "PHY-III", status: "Active", gender: "Male" },
  { id: "ART24011", name: "Meera Iyer", email: "meera.iyer@edutrack.edu", phone: "+91 98765 43215", department: "Arts", course: "BA", className: "ENG-II", status: "Active", gender: "Female" },
  { id: "CST24031", name: "Vihaan Roy", email: "vihaan.roy@edutrack.edu", phone: "+91 98765 43216", department: "Computer Science", course: "BCA", className: "BCA-I", status: "Active", gender: "Male" },
  { id: "ENG24026", name: "Saanvi Nair", email: "saanvi.nair@edutrack.edu", phone: "+91 98765 43217", department: "Engineering", course: "B.E.", className: "CE-III A", status: "Active", gender: "Female" },
  { id: "BUS24019", name: "Aditya Rao", email: "aditya.rao@edutrack.edu", phone: "+91 98765 43218", department: "Business", course: "MBA", className: "MBA-I", status: "Active", gender: "Male" },
  { id: "SCI24035", name: "Diya Kapoor", email: "diya.kapoor@edutrack.edu", phone: "+91 98765 43219", department: "Science", course: "B.Sc", className: "CHEM-II", status: "Inactive", gender: "Female" },
  { id: "CST24042", name: "Arjun Verma", email: "arjun.verma@edutrack.edu", phone: "+91 98765 43220", department: "Computer Science", course: "MCA", className: "MCA-II", status: "Active", gender: "Male" },
];

export default function StudentsPage() {
  const [students, setStudents] = useState(initialStudents);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const filtered = useMemo(() => {
    const result = students.filter((student) =>
      (department === "All" || student.department === department) &&
      `${student.name} ${student.id} ${student.email}`.toLowerCase().includes(search.toLowerCase())
    );
    return result.sort((a, b) => {
      const left = String(a[sortKey] || "").toLowerCase();
      const right = String(b[sortKey] || "").toLowerCase();
      return sortAsc ? left.localeCompare(right) : right.localeCompare(left);
    });
  }, [students, search, department, sortKey, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function sortBy(key) {
    if (sortKey === key) setSortAsc((value) => !value);
    else { setSortKey(key); setSortAsc(true); }
  }

  function toggleAll() {
    const ids = visible.map((item) => item.id);
    setSelected((current) => ids.every((id) => current.includes(id)) ? current.filter((id) => !ids.includes(id)) : [...new Set([...current, ...ids])]);
  }

  function openForm(student = null) {
    setModal(student || { id: "", name: "", email: "", phone: "", department: "Computer Science", course: "B.Tech", className: "", gender: "Male", status: "Active", dateOfBirth: "", address: "" });
    setImagePreview("");
  }

  function saveStudent(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    if (students.some((item) => item.id === modal.id) && modal.id) {
      setStudents((items) => items.map((item) => item.id === modal.id ? { ...item, ...values } : item));
      toast.success("Student updated successfully");
    } else {
      const id = values.id || `STU${Date.now().toString().slice(-6)}`;
      setStudents((items) => [{ ...values, id }, ...items]);
      toast.success("Student added successfully");
    }
    setModal(null);
  }

  function handleImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Only JPG, PNG or WebP images are allowed"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be smaller than 5 MB"); return; }
    setImagePreview(URL.createObjectURL(file));
  }

  function deleteStudent() {
    setStudents((items) => items.filter((item) => item.id !== deleteTarget.id));
    setSelected((items) => items.filter((id) => id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("Student deleted");
  }

  function bulkDelete() {
    setStudents((items) => items.filter((item) => !selected.includes(item.id)));
    setSelected([]);
    toast.success("Selected students deleted");
  }

  return (
    <DashboardShell title="Students" breadcrumb="Student Management">
      <Toaster position="top-right" richColors />
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><h1 className="text-xl font-bold text-[#1e2b40]">Student Management</h1><p className="mt-1 text-xs text-slate-500">View and manage student records.</p></div>
        <button onClick={() => openForm()} className="flex h-9 items-center justify-center gap-2 rounded-lg bg-[#1d4e89] px-3 text-xs font-bold text-white shadow-sm hover:bg-[#173f70]"><Plus size={15} /> Add Student</button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-3 lg:flex-row lg:items-center">
          <div className="relative w-full lg:w-64"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search students..." className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-[#7fa1c9]" /></div>
          <select value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"><option>All</option><option>Computer Science</option><option>Engineering</option><option>Business</option><option>Science</option><option>Arts</option></select>
          <button className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600"><Filter size={14} /> Filters</button>
          {selected.length > 0 && <button onClick={bulkDelete} className="flex h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600"><Trash2 size={14} /> Delete ({selected.length})</button>}
          <button className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600"><Download size={14} /> Export</button>
        </div>

        <div className="max-h-[calc(100vh-245px)] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[940px] border-collapse text-left text-[12px]">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="sticky left-0 z-20 w-10 border-b border-r border-slate-200 bg-slate-50 px-3 py-2"><input type="checkbox" checked={visible.length > 0 && visible.every((item) => selected.includes(item.id))} onChange={toggleAll} className="h-3.5 w-3.5 accent-[#1d4e89]" /></th>
                {["name","id","email","department","course","className","status"].map((key) => <th key={key} onClick={() => sortBy(key)} className="border-b border-slate-200 px-3 py-2 font-bold whitespace-nowrap cursor-pointer">{key === "className" ? "Class" : key.charAt(0).toUpperCase()+key.slice(1)} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}</th>)}
                <th className="border-b border-slate-200 px-3 py-2 text-center font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((student) => (
                <tr key={student.id} className="border-b border-slate-100 hover:bg-[#f8fafc]">
                  <td className="sticky left-0 z-[5] border-r border-slate-100 bg-white px-3 py-1.5"><input type="checkbox" checked={selected.includes(student.id)} onChange={() => setSelected((items) => items.includes(student.id) ? items.filter((id) => id !== student.id) : [...items, student.id])} className="h-3.5 w-3.5 accent-[#1d4e89]" /></td>
                  <td className="px-3 py-1.5"><div className="flex items-center gap-2"><div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e8eff7] text-[9px] font-bold text-[#1d4e89]">{student.name.split(" ").map((n) => n[0]).join("")}</div><span className="font-semibold text-slate-700 whitespace-nowrap">{student.name}</span></div></td>
                  <td className="px-3 py-1.5 font-medium text-slate-500">{student.id}</td>
                  <td className="px-3 py-1.5 text-slate-500">{student.email}</td>
                  <td className="px-3 py-1.5 text-slate-600">{student.department}</td>
                  <td className="px-3 py-1.5 text-slate-600">{student.course}</td>
                  <td className="px-3 py-1.5 text-slate-600">{student.className}</td>
                  <td className="px-3 py-1.5"><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${student.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{student.status}</span></td>
                  <td className="px-3 py-1.5"><div className="flex justify-center gap-1"><button onClick={() => openForm(student)} title="Edit" className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-blue-50 hover:text-blue-700"><Edit3 size={13} /></button><button onClick={() => setDeleteTarget(student)} title="Delete" className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={13} /></button></div></td>
                </tr>
              ))}
              {visible.length === 0 && <tr><td colSpan={9} className="py-16 text-center text-sm text-slate-400">No student records found.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="flex h-12 items-center border-t border-slate-200 px-3 text-[11px] text-slate-500">
          <span>Showing <b>{filtered.length ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, filtered.length)}</b> of <b>{filtered.length}</b></span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline">Rows per page</span>
            <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="h-8 rounded-md border border-slate-200 px-2"><option>10</option><option>25</option><option>50</option><option>100</option></select>
            <button disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 disabled:opacity-40"><ChevronLeft size={14} /></button>
            <span className="px-1">Page {page} of {pageCount}</span>
            <button disabled={page === pageCount} onClick={() => setPage((value) => value + 1)} className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 disabled:opacity-40"><ChevronRight size={14} /></button>
          </div>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/35 p-4">
          <div className="max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-xl bg-white shadow-2xl scrollbar-thin">
            <div className="sticky top-0 z-10 flex h-14 items-center border-b border-slate-200 bg-white px-5"><h2 className="text-sm font-bold text-[#263449]">{students.some((item) => item.id === modal.id) ? "Edit Student" : "Add Student"}</h2><button onClick={() => setModal(null)} className="ml-auto grid h-8 w-8 place-items-center text-slate-400"><X size={18} /></button></div>
            <form onSubmit={saveStudent} className="p-5">
              <div className="mb-4 grid grid-cols-2 gap-3">
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Student Name<input name="name" defaultValue={modal.name} required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-[#7fa1c9]" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Student ID / Roll Number<input name="id" defaultValue={modal.id} required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-[#7fa1c9]" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Email<input name="email" type="email" defaultValue={modal.email} required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-[#7fa1c9]" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Phone Number<input name="phone" defaultValue={modal.phone} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-[#7fa1c9]" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Department<select name="department" defaultValue={modal.department} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"><option>Computer Science</option><option>Engineering</option><option>Business</option><option>Science</option><option>Arts</option></select></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Course<select name="course" defaultValue={modal.course} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"><option>B.Tech</option><option>B.E.</option><option>BCA</option><option>BBA</option><option>B.Sc</option><option>BA</option><option>MCA</option><option>MBA</option></select></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Class<input name="className" defaultValue={modal.className} required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-[#7fa1c9]" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Gender<select name="gender" defaultValue={modal.gender} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"><option>Male</option><option>Female</option><option>Other</option></select></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Date of Birth<input name="dateOfBirth" type="date" defaultValue={modal.dateOfBirth} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal" /></label>
                <label className="col-span-2 text-xs font-bold text-slate-600 sm:col-span-1">Status<select name="status" defaultValue={modal.status} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"><option>Active</option><option>Inactive</option></select></label>
                <label className="col-span-2 text-xs font-bold text-slate-600">Address<textarea name="address" defaultValue={modal.address} rows={2} className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none" /></label>
              </div>
              <div className="mb-5">
                <div className="mb-2 text-xs font-bold text-slate-600">Profile Image</div>
                {imagePreview ? <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"><img src={imagePreview} alt="Preview" className="h-16 w-16 rounded-lg object-cover" /><div className="text-xs text-slate-500">Image ready for upload</div><button type="button" onClick={() => setImagePreview("")} className="ml-auto text-xs font-semibold text-red-500">Remove</button></div> :
                  <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-[#7fa1c9]"><UploadCloud size={20} /><span className="mt-2 text-[11px]">Drop or browse JPG, PNG, WebP · Max 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} className="hidden" /></label>}
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModal(null)} className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600">Cancel</button><button type="submit" className="h-9 rounded-lg bg-[#1d4e89] px-4 text-xs font-bold text-white">Save Student</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/35 p-4"><div className="w-full max-w-[380px] rounded-xl bg-white p-5 shadow-2xl"><div className="grid h-10 w-10 place-items-center rounded-full bg-red-50 text-red-600"><Trash2 size={18} /></div><h2 className="mt-4 text-base font-bold text-slate-800">Delete student?</h2><p className="mt-2 text-xs leading-5 text-slate-500">This will remove <b>{deleteTarget.name}</b> from the student records.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setDeleteTarget(null)} className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600">Cancel</button><button onClick={deleteStudent} className="h-9 rounded-lg bg-red-600 px-4 text-xs font-bold text-white">Delete</button></div></div></div>
      )}
    </DashboardShell>
  );
}
