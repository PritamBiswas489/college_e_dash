"use client";

import DashboardShell from "../../components/DashboardShell";
import { Users, GraduationCap, Building2, School, CalendarCheck, CheckCircle2, XCircle, Clock3, MoreHorizontal } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const stats = [
  { label: "Total Students", value: "2,847", change: "+4.8%", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { label: "Total Teachers", value: "186", change: "+2.1%", icon: GraduationCap, color: "text-violet-600", bg: "bg-violet-50" },
  { label: "Departments", value: "12", change: "No change", icon: Building2, color: "text-amber-600", bg: "bg-amber-50" },
  { label: "Active Classes", value: "64", change: "+3.2%", icon: School, color: "text-cyan-600", bg: "bg-cyan-50" },
  { label: "Today's Attendance", value: "91.4%", change: "+1.6%", icon: CalendarCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
  { label: "Present Students", value: "2,602", change: "91.4%", icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
  { label: "Absent Students", value: "245", change: "8.6%", icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
];

const attendance = [
  { day: "Mon", present: 88, absent: 12 }, { day: "Tue", present: 91, absent: 9 },
  { day: "Wed", present: 89, absent: 11 }, { day: "Thu", present: 94, absent: 6 },
  { day: "Fri", present: 92, absent: 8 }, { day: "Sat", present: 87, absent: 13 },
];

const departmentData = [
  { name: "Computer Science", value: 34 }, { name: "Engineering", value: 26 },
  { name: "Business", value: 18 }, { name: "Arts", value: 12 }, { name: "Science", value: 10 },
];
const pieColors = ["#1d4e89", "#4f87c7", "#78a9db", "#a8c3e1", "#d0deef"];

const activities = [
  { title: "Attendance marked", detail: "Computer Science - Semester IV", time: "12 min ago", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
  { title: "New student enrolled", detail: "Riya Sharma · CST24-118", time: "34 min ago", icon: Users, color: "text-blue-600 bg-blue-50" },
  { title: "Report generated", detail: "Monthly attendance summary", time: "1 hr ago", icon: Clock3, color: "text-violet-600 bg-violet-50" },
  { title: "Department updated", detail: "Mechanical Engineering", time: "2 hrs ago", icon: Building2, color: "text-amber-600 bg-amber-50" },
];

export default function DashboardPage() {
  return (
    <DashboardShell title="Dashboard" breadcrumb="Overview">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><h1 className="text-xl font-bold text-[#1e2b40]">Good morning, Aditi</h1><p className="mt-1 text-xs text-slate-500">Here is what is happening with your college today.</p></div>
        <button className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm">December 17, 2026</button>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className={`mb-3 grid h-8 w-8 place-items-center rounded-lg ${item.bg} ${item.color}`}><Icon size={16} /></div>
              <div className="text-lg font-bold text-[#263449]">{item.value}</div>
              <div className="mt-1 truncate text-[11px] font-medium text-slate-500">{item.label}</div>
              <div className={`mt-2 text-[10px] font-bold ${item.change.includes("-") ? "text-red-500" : "text-emerald-600"}`}>{item.change}</div>
            </div>
          );
        })}
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-bold text-[#263449]">Attendance Overview</h2><p className="mt-1 text-[11px] text-slate-400">Weekly attendance percentage</p></div><button className="text-slate-400"><MoreHorizontal size={18} /></button></div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendance} margin={{ top: 8, right: 8, left: -25, bottom: 0 }}>
                <defs><linearGradient id="present" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#1d4e89" stopOpacity={0.22}/><stop offset="95%" stopColor="#1d4e89" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Area type="monotone" dataKey="present" stroke="#1d4e89" strokeWidth={2.5} fill="url(#present)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[#263449]">Students by Department</h2>
          <p className="mt-1 text-[11px] text-slate-400">Current distribution</p>
          <div className="mt-2 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={departmentData} dataKey="value" innerRadius={50} outerRadius={70} paddingAngle={2}>{departmentData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}</Pie><Tooltip /></PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">{departmentData.map((item, i) => <div key={item.name} className="flex items-center gap-2 text-[10px] text-slate-500"><span className="h-2 w-2 rounded-full" style={{ background: pieColors[i] }} /><span className="truncate">{item.name}</span></div>)}</div>
        </div>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-bold text-[#263449]">Present vs Absent</h2><p className="mt-1 text-[11px] text-slate-400">Daily attendance breakdown</p></div></div>
          <div className="h-[180px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={attendance} margin={{ left: -28, right: 4 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} /><Tooltip /><Bar dataKey="present" stackId="a" fill="#1d4e89" radius={[0,0,3,3]} /><Bar dataKey="absent" stackId="a" fill="#d9e3ef" radius={[3,3,0,0]} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-[#263449]">Recent Activities</h2>
          <div className="space-y-4">{activities.map((item) => { const Icon = item.icon; return <div key={item.title} className="flex items-start gap-3"><div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${item.color}`}><Icon size={15} /></div><div className="min-w-0 flex-1"><div className="text-xs font-bold text-slate-700">{item.title}</div><div className="mt-0.5 truncate text-[10px] text-slate-400">{item.detail}</div></div><div className="text-[9px] text-slate-400">{item.time}</div></div>; })}</div>
        </div>
      </section>
    </DashboardShell>
  );
}
