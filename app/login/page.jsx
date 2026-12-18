"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, GraduationCap, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { Toaster, toast } from "sonner";

function captchaCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState("W7K2P4");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const { register, handleSubmit, setError, clearErrors, formState: { errors } } = useForm({
    defaultValues: { email: "", password: "", captcha: "" },
  });

  const dateLabel = "December 17, 2026";

  useEffect(() => {
    setCaptcha(captchaCode());
  }, []);

  function refreshCaptcha() {
    setCaptcha(captchaCode());
  }

  async function onSubmit(values) {
    clearErrors();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setError("email", { message: "Enter a valid email address" });
      return;
    }
    if (values.password.length < 6) {
      setError("password", { message: "Password must be at least 6 characters" });
      return;
    }
    if (values.captcha.toUpperCase() !== captcha) {
      setError("captcha", { message: "The CAPTCHA code is incorrect" });
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    toast.success("Welcome back! Opening dashboard...");
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#eef2f8]">
      <Toaster position="top-right" richColors />
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden bg-[#112b55] px-16 py-10 lg:flex lg:flex-col">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #5e95d8 0, transparent 24%), radial-gradient(circle at 78% 72%, #3c78bd 0, transparent 28%)" }} />
          <div className="relative z-10 flex items-center gap-3 text-white">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20"><GraduationCap size={25} /></div>
            <div><div className="text-lg font-bold tracking-tight">EduTrack</div><div className="text-xs text-blue-200">College Attendance System</div></div>
          </div>

          <div className="relative z-10 my-auto max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
              <ShieldCheck size={14} /> Secure administrative portal
            </div>
            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-white">Smarter attendance.<br />Better outcomes.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-blue-100/80">Manage students, schedules, and attendance from one focused and reliable workspace.</p>
          </div>

          <div className="relative z-10 text-sm text-blue-100/65">{dateLabel}</div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-[420px]">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#1d4e89] text-white"><GraduationCap size={23} /></div>
              <div className="font-bold text-[#17365d]">EduTrack</div>
            </div>
            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-[#4d72a6]">ADMIN PORTAL</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#18253a]">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-500">Sign in to continue to your dashboard</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                <input {...register("email")} type="email" placeholder="admin@college.edu" className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-[#2e63a5] focus:ring-4 focus:ring-blue-100" />
                {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between"><label className="text-sm font-semibold text-slate-700">Password</label><button type="button" className="text-xs font-semibold text-[#2e63a5]">Forgot password?</button></div>
                <div className="relative">
                  <input {...register("password")} type={showPassword ? "text" : "password"} placeholder="Enter your password" className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 pr-12 text-sm outline-none transition focus:border-[#2e63a5] focus:ring-4 focus:ring-blue-100" />
                  <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Security check</label>
                <div className="flex gap-3">
                  <div className="relative flex h-12 w-36 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#f4f7fb]">
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "repeating-linear-gradient(115deg, transparent 0 8px, #95add0 9px 10px)" }} />
                    <span className="relative select-none text-lg font-black tracking-[0.28em] text-[#17365d] italic">{captcha}</span>
                  </div>
                  <input {...register("captcha")} type="text" maxLength={6} placeholder="Enter code" className="h-12 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm uppercase outline-none transition focus:border-[#2e63a5] focus:ring-4 focus:ring-blue-100" />
                  <button type="button" aria-label="Refresh CAPTCHA" onClick={refreshCaptcha} className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"><RefreshCw size={18} /></button>
                </div>
                {errors.captcha && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.captcha.message}</p>}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-[#1d4e89]" /> Remember me
              </label>

              <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1d4e89] text-sm font-bold text-white shadow-sm transition hover:bg-[#173f70] disabled:cursor-not-allowed disabled:opacity-70">
                {loading ? <><LoaderCircle size={18} className="animate-spin" /> Signing in...</> : "Sign in"}
              </button>
            </form>
            <p className="mt-8 text-center text-xs text-slate-400">Authorized personnel only. Access is monitored.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
