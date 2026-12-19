"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { BarChart3, BookOpen, Building2, CalendarDays, ClipboardCheck, GraduationCap, KeyRound, LayoutDashboard, LogOut, Menu, ShieldCheck, Users, X } from "lucide-react";
import { apiRequest } from "../lib/api";
import { accessVersion, canUseAction, resources } from "../lib/resources";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

function Sidebar({ mobile, close, user, logout }) {
  const pathname = usePathname();
  const menu = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ...(user.can("students.view") ? [{ name: "Students", href: "/students", icon: Users }] : []),
    ...resources.filter((resource) => resource.actions.some((action) => canUseAction(user, action))).map((resource) => ({
      name: resource.label,
      href: `/manage/${resource.id}`,
      icon: { organization: Building2, users: Users, academics: BookOpen, students: GraduationCap, attendance: ClipboardCheck, holidays: CalendarDays, reports: BarChart3, access: ShieldCheck, sessions: KeyRound }[resource.id],
    })),
  ];

  return (
    <aside className={`${mobile ? "fixed inset-y-0 left-0 z-50 w-[250px]" : "sticky top-0 hidden h-screen w-[232px] md:flex"} flex-col border-r border-slate-200 bg-white`}>
      <div className="flex h-[68px] shrink-0 items-center border-b border-slate-100 px-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#a64c27] text-white"><GraduationCap size={21} /></div>
        <div className="ml-3 min-w-0"><div className="text-[14px] font-bold leading-tight text-[#71341f]">Paschim Bango</div><div className="text-[10px] font-semibold text-[#9a6c58]">COLLEGE E-ATTENDANCE</div></div>
        {mobile && <button type="button" onClick={close} aria-label="Close navigation" className="ml-auto text-slate-500"><X size={18} /></button>}
      </div>
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menu.map(({ name, href, icon: Icon }) => (
          <Link key={href} href={href} onClick={close} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-semibold ${pathname === href ? "bg-[#faeee3] text-[#a64c27]" : "text-slate-500 hover:bg-[#fcf5ee]"}`}>
            <Icon size={18} />{name}
          </Link>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <Link href="/change-password" onClick={close} className="mb-1 flex h-10 items-center px-3 text-[13px] font-semibold text-slate-500">Change password</Link>
        <button type="button" onClick={logout} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-semibold text-red-600 hover:bg-red-50"><LogOut size={18} />Logout</button>
      </div>
    </aside>
  );
}

export default function DashboardShell({ children, title = "Dashboard", breadcrumb = "Overview" }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    let pending = false;
    async function refreshAccess() {
      if (pending) return;
      pending = true;
      try {
        const { data } = await apiRequest("auth/me");
        if (!active) return;
        if (data.mustChangePassword && pathname !== "/change-password") {
          router.replace("/change-password");
          return;
        }
        setError("");
        setSession(data);
      } catch (failure) {
        if (!active) return;
        if (failure.status === 401) router.replace("/login");
        else setError(failure.message);
      } finally {
        pending = false;
      }
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") refreshAccess();
    }
    refreshAccess();
    const timer = window.setInterval(refreshWhenVisible, 30000);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [pathname, router]);

  async function logout() {
    try {
      await apiRequest("auth/logout", { method: "POST" });
      router.replace("/login");
    } catch (failure) {
      setError(failure.message);
    }
  }

  if (error) return <main className="p-8 text-red-700" role="alert">{error} <button type="button" className="underline" onClick={() => window.location.reload()}>Retry</button></main>;
  if (!session) return <main className="p-8 text-[#71341f]">Loading your account...</main>;

  const auth = {
    ...session,
    can: (permission) => session.roles.includes("Super Super Admin") || session.permissions.includes(permission),
  };
  const close = () => setMobileOpen(false);

  return (
    <AuthContext.Provider value={auth}>
      <div className="flex min-h-screen bg-[#faf6f0]">
        <Sidebar user={auth} logout={logout} close={close} />
        {mobileOpen && <div className="fixed inset-0 z-40 bg-slate-950/35 md:hidden" onClick={close} />}
        {mobileOpen && <Sidebar mobile user={auth} logout={logout} close={close} />}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[68px] items-center border-b border-slate-200 bg-white px-4 md:px-7">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="mr-3 grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 md:hidden"><Menu size={18} /></button>
            <div className="min-w-0"><div className="truncate text-[15px] font-bold text-[#1e2b40]">{title}</div><div className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">Administration / {breadcrumb}</div></div>
            <div className="ml-auto text-right"><div className="text-xs font-bold text-slate-700">{session.user.full_name}</div><div className="text-[10px] text-slate-500">{session.roles.join(", ")}</div></div>
          </header>
          <main className="p-4 md:p-6"><Fragment key={accessVersion(session)}>{children}</Fragment></main>
        </div>
      </div>
    </AuthContext.Provider>
  );
}
