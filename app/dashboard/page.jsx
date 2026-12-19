"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, GraduationCap, Users } from "lucide-react";
import DashboardShell, { useAuth } from "../../components/DashboardShell";
import { apiRequest } from "../../lib/api";

function DashboardContent() {
  const { user, can } = useAuth();
  const canViewReports = can("reports.view");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!canViewReports) return;
    let active = true;
    apiRequest("reports/dashboard").then(({ data }) => {
      if (active) setReport(data);
    }).catch((failure) => {
      if (active) setError(failure.message);
    });
    return () => { active = false; };
  }, [canViewReports]);

  const stats = report && [
    { name: "Active enrollments", value: report.activeStudents, icon: Users },
    { name: "Attendance records", value: report.attendanceRecords, icon: ClipboardCheck },
    { name: "Teacher assignments", value: report.teacherAssignments, icon: GraduationCap },
  ];

  return (
    <>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#34251f]">Welcome, {user.full_name}</h1>
        <p className="mt-1 text-sm text-slate-500">Your college attendance overview.</p>
      </div>
      {!canViewReports && <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Your role does not have permission to view reports.</p>}
      {canViewReports && error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {canViewReports && !error && !report && <p className="text-sm text-slate-600">Loading dashboard...</p>}
      {stats && <section className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ name, value, icon: Icon }) => (
          <div key={name} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-[#faeee3] text-[#a64c27]"><Icon size={18} /></div>
            <div className="text-xl font-bold text-[#34251f]">{value}</div>
            <div className="mt-1 text-sm text-slate-500">{name}</div>
          </div>
        ))}
      </section>}
    </>
  );
}

export default function DashboardPage() {
  return <DashboardShell title="Dashboard" breadcrumb="Overview"><DashboardContent /></DashboardShell>;
}
