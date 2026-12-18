"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell, BookOpen, Building2, ChevronDown, ChevronLeft, ChevronRight,
  GraduationCap, LayoutDashboard, LogOut, Menu, Search, Settings,
  Users, ClipboardCheck, BarChart3, X,
} from "lucide-react";

const menu = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Students", href: "/students", icon: Users },
  { name: "Teachers", href: "/dashboard", icon: GraduationCap },
  { name: "Departments", href: "/dashboard", icon: Building2 },
  { name: "Courses", href: "/dashboard", icon: BookOpen },
  { name: "Classes", href: "/dashboard", icon: ClipboardCheck },
  { name: "Attendance", href: "/dashboard", icon: ClipboardCheck },
  { name: "Reports", href: "/dashboard", icon: BarChart3 },
];

export default function DashboardShell({ children, title = "Dashboard", breadcrumb = "Overview" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  function logout() {
    router.push("/login");
  }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`${mobile ? "fixed inset-y-0 left-0 z-50 w-[250px]" : "sticky top-0 hidden h-screen md:flex"} flex-col border-r border-slate-200 bg-white transition-all ${collapsed && !mobile ? "md:w-[76px]" : "md:w-[232px]"}`}>
      <div className="flex h-[68px] shrink-0 items-center border-b border-slate-100 px-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#1d4e89] text-white"><GraduationCap size={21} /></div>
        {(!collapsed || mobile) && <div className="ml-3"><div className="text-[15px] font-bold text-[#17365d]">EduTrack</div><div className="text-[10px] font-semibold text-slate-400">ADMINISTRATION</div></div>}
        {mobile && <button onClick={() => setMobileOpen(false)} className="ml-auto grid h-8 w-8 place-items-center text-slate-500"><X size={18} /></button>}
      </div>
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menu.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} onClick={() => setMobileOpen(false)} title={collapsed ? item.name : undefined} className={`flex h-10 items-center rounded-lg px-3 text-[13px] font-semibold transition ${active ? "bg-[#edf3fb] text-[#1d4e89]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"} ${collapsed && !mobile ? "justify-center" : "gap-3"}`}>
              <Icon size={18} strokeWidth={active ? 2.4 : 1.8} /><span className={collapsed && !mobile ? "hidden" : ""}>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <Link href="/dashboard" className={`mb-1 flex h-10 items-center rounded-lg px-3 text-[13px] font-semibold text-slate-500 hover:bg-slate-50 ${collapsed ? "justify-center" : "gap-3"}`}><Settings size={18} /><span className={collapsed ? "hidden" : ""}>Settings</span></Link>
        <button onClick={logout} className={`flex h-10 w-full items-center rounded-lg px-3 text-[13px] font-semibold text-red-500 hover:bg-red-50 ${collapsed ? "justify-center" : "gap-3"}`}><LogOut size={18} /><span className={collapsed ? "hidden" : ""}>Logout</span></button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f7fb]">
      <Sidebar />
      {mobileOpen && <div className="fixed inset-0 z-40 bg-slate-950/35 md:hidden" onClick={() => setMobileOpen(false)} />}
      {mobileOpen && <Sidebar mobile />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center border-b border-slate-200 bg-white px-4 md:px-7">
          <button onClick={() => setMobileOpen(true)} className="mr-3 grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 md:hidden"><Menu size={18} /></button>
          <button onClick={() => setCollapsed((value) => !value)} className="mr-4 hidden h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-slate-100 md:grid">{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-bold text-[#1e2b40]">{title}</div>
            <div className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">Administration / <span className="text-slate-600">{breadcrumb}</span></div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden lg:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input placeholder="Search..." className="h-9 w-52 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-[#7fa1c9]" />
            </div>
            <button className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-50"><Bell size={18} /><span className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" /></button>
            <div className="relative">
              <button onClick={() => setProfileOpen((value) => !value)} className="flex h-9 items-center gap-2 rounded-lg px-1.5 hover:bg-slate-50">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-[#dce7f4] text-xs font-bold text-[#1d4e89]">AK</div>
                <div className="hidden text-left sm:block"><div className="text-xs font-bold text-slate-700">A. Kumar</div><div className="text-[10px] text-slate-400">Administrator</div></div>
                <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
              </button>
              {profileOpen && <div className="absolute right-0 top-12 w-44 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl"><button className="w-full rounded-md px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50">My Profile</button><button className="w-full rounded-md px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50">Account Settings</button><button onClick={logout} className="w-full rounded-md px-3 py-2 text-left text-xs text-red-500 hover:bg-red-50">Sign out</button></div>}
            </div>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
