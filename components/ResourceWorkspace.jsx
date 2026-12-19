"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, jsonRequest } from "../lib/api";
import { canUseAction } from "../lib/resources";
import { useAuth } from "./DashboardShell";

function Result({ value, csv }) {
  const data = value?.data ?? value;
  if (Array.isArray(data) && data.every((item) => item && typeof item === "object" && !Array.isArray(item)) && data.length) {
    const columns = [...new Set(data.flatMap((item) => Object.keys(item)))];
    return <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{columns.map((column) => <th key={column} className="border-b border-slate-200 p-2 text-xs text-slate-500">{column}</th>)}</tr></thead><tbody>{data.map((row, index) => <tr key={row.id || index}>{columns.map((column) => <td key={column} className="border-b border-slate-100 p-2 align-top">{typeof row[column] === "object" && row[column] !== null ? JSON.stringify(row[column]) : String(row[column] ?? "")}</td>)}</tr>)}</tbody></table></div>;
  }
  if (csv && typeof value === "string") {
    return <div><button type="button" className="mb-3 rounded-lg bg-[#a64c27] px-4 py-2 text-sm font-bold text-white" onClick={() => {
      const url = URL.createObjectURL(new Blob([value], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "attendance-report.csv";
      link.click();
      URL.revokeObjectURL(url);
    }}>Download CSV</button><pre className="overflow-auto whitespace-pre-wrap text-xs">{value}</pre></div>;
  }
  return <pre className="overflow-auto whitespace-pre-wrap break-words text-xs">{JSON.stringify(value, null, 2)}</pre>;
}

function Input({ item }) {
  const common = { id: item.name, name: item.name, required: item.required, className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-800" };
  if (item.type === "boolean") {
    return <select {...common} defaultValue=""><option value="">Select</option><option value="true">Yes</option><option value="false">No</option></select>;
  }
  if (item.type === "attendanceStatus") {
    return <select {...common} defaultValue=""><option value="">Select status</option>{["Present", "Absent", "Late", "Leave"].map((status) => <option key={status}>{status}</option>)}</select>;
  }
  if (item.type === "json") return <textarea {...common} rows={4} spellCheck={false} />;
  if (item.type === "file") return <input {...common} type="file" accept="image/jpeg,image/png,image/webp" />;
  return <input {...common} type={item.type} {...(item.type === "number" ? { step: "any" } : {})} />;
}

export default function ResourceWorkspace({ resource }) {
  const auth = useAuth();
  const router = useRouter();
  const available = resource.actions.filter((action) => canUseAction(auth, action));
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const formRef = useRef(null);
  const action = available.find((item) => item.label === selected) || available[0];

  if (!action) return <p role="alert" className="text-sm text-red-700">You do not have permission to access these functions.</p>;

  async function submit(event) {
    event.preventDefault();
    if (action.confirm && !window.confirm(`Confirm: ${action.label}?`)) return;
    setError("");
    setResult(null);
    setWorking(true);
    try {
      const values = new FormData(event.currentTarget);
      const body = {};
      const multipart = new FormData();
      const query = new URLSearchParams();
      let path = action.path;
      for (const item of action.fields) {
        const value = values.get(item.name);
        if (value === null || value === "" || (item.type === "file" && !value.size)) continue;
        if (item.location === "path") {
          path = path.replace(`:${item.name}`, encodeURIComponent(value));
        } else if (item.location === "query") {
          query.set(item.name, value);
        } else {
          if (item.type === "file") {
            if (!["image/jpeg", "image/png", "image/webp"].includes(value.type) || value.size > 5 * 1024 * 1024) throw new Error("Profile pictures must be JPEG, PNG or WebP and at most 5 MB.");
            multipart.append(item.name, value);
          } else {
            let parsed = value;
            if (item.type === "json") {
              try { parsed = JSON.parse(value); } catch { throw new Error(`${item.label} must be valid JSON.`); }
            }
            if (item.type === "number") {
              parsed = Number(value);
              if (!Number.isFinite(parsed)) throw new Error(`${item.label} must be a number.`);
            }
            if (item.type === "boolean") parsed = value === "true";
            body[item.name] = parsed;
            multipart.append(item.name, typeof parsed === "object" ? JSON.stringify(parsed) : String(parsed));
          }
        }
      }
      if (query.size) path += `?${query}`;
      const options = action.method === "GET" || action.method === "DELETE"
        ? { method: action.method }
        : action.multipart ? { method: action.method, body: multipart } : jsonRequest(action.method, body);
      const response = await apiRequest(path, options);
      if (path === "auth/logout-all") {
        router.replace("/login");
        return;
      }
      setResult(response);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setWorking(false);
    }
  }

  function useLocation() {
    if (!navigator.geolocation) {
      setError("Location is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
      if (!formRef.current) return;
      formRef.current.elements.namedItem("latitude").value = position.coords.latitude;
      formRef.current.elements.namedItem("longitude").value = position.coords.longitude;
      setError("");
    }, (failure) => setError(`Unable to get location: ${failure.message}`));
  }

  return (
    <>
      <div className="mb-5"><h1 className="text-xl font-bold text-[#34251f]">{resource.label}</h1><p className="mt-1 text-sm text-slate-500">Choose an available action. Access and organization scope are checked by the API.</p>
        {resource.id === "students" && auth.can("students.view") && <Link href="/students" className="mt-2 inline-block text-sm font-semibold text-[#a64c27] underline">Open student table</Link>}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <label htmlFor="resource-action" className="block text-sm font-semibold text-slate-700">Action</label>
        <select id="resource-action" value={action.label} onChange={(event) => { setSelected(event.target.value); setError(""); setResult(null); }} className="mt-1 w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          {available.map((item) => <option key={item.label}>{item.label}</option>)}
        </select>
        {action.hint && <p className="mt-3 text-sm text-slate-600">{action.hint}</p>}
        {resource.id === "students" && action.label === "Create student" && <p className="mt-3 text-sm text-slate-600">After creating a student, use the returned ID to enroll them; enrollment makes the student visible in the institute&apos;s list.</p>}
        <form key={action.label} ref={formRef} onSubmit={submit} className="mt-4">
          <div className="grid gap-3 md:grid-cols-2">
            {action.fields.map((item) => <label htmlFor={item.name} key={item.name} className="block text-sm font-semibold text-slate-700">{item.label}{item.required && " *"}<Input item={item} /></label>)}
          </div>
          {action.path === "staff-attendance" && <button type="button" onClick={useLocation} className="mt-4 mr-3 rounded-lg border border-[#a64c27] px-4 py-2 text-sm font-semibold text-[#a64c27]">Use current location</button>}
          <button disabled={working} className="mt-4 rounded-lg bg-[#a64c27] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{working ? "Working..." : action.label}</button>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      </section>
      {result !== null && <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-3 text-sm font-bold text-[#34251f]">Result</h2><Result value={result} csv={action.path === "reports/export"} /></section>}
    </>
  );
}
