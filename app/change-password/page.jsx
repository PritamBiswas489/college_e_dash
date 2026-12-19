"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell, { useAuth } from "../../components/DashboardShell";
import { apiRequest, jsonRequest } from "../../lib/api";

function PasswordForm() {
  const { mustChangePassword } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = form.get("newPassword");
    if (newPassword !== form.get("confirmPassword")) {
      setError("New passwords do not match.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await apiRequest("auth/change-password", jsonRequest("POST", {
        currentPassword: form.get("currentPassword"),
        newPassword,
      }));
      router.replace("/login?passwordChanged=1");
    } catch (failure) {
      setError(failure.message);
      setSaving(false);
    }
  }

  return (
    <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-[#71341f]">Change password</h1>
      <p className="mt-2 text-sm text-slate-600">{mustChangePassword ? "Change your temporary password before continuing." : "Changing your password signs you out on all devices."}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Current password<input name="currentPassword" type="password" autoComplete="current-password" required className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3" /></label>
        <label className="block text-sm font-semibold">New password<input name="newPassword" type="password" autoComplete="new-password" minLength={8} required className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3" /></label>
        <label className="block text-sm font-semibold">Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3" /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={saving} className="h-10 rounded-lg bg-[#a64c27] px-4 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : "Change password"}</button>
      </form>
    </div>
  );
}

export default function ChangePasswordPage() {
  return <DashboardShell title="Change password" breadcrumb="Account"><PasswordForm /></DashboardShell>;
}
