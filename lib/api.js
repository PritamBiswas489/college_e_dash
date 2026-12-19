let refreshing;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function renewSession() {
  const renew = async () => {
    const current = await fetch("/api/backend/auth/me", { cache: "no-store" });
    if (current.ok) return;
    if (current.status !== 401) throw new ApiError("Unable to verify the current session", current.status);
    const response = await fetch("/api/backend/auth/refresh-token", { method: "POST" });
    if (!response.ok) throw new ApiError(response.status === 401 ? "Your session has expired. Please sign in again." : "Unable to refresh your session", response.status);
  };
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("attendance-session-refresh", renew);
  }
  return renew();
}

export async function apiRequest(path, options = {}) {
  const { skipRefresh = false, ...init } = options;
  const send = () => fetch(`/api/backend/${path}`, { ...init, cache: "no-store" });
  let response = await send();
  if (response.status === 401 && !skipRefresh) {
    refreshing ||= renewSession().finally(() => { refreshing = null; });
    await refreshing;
    response = await send();
  }
  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) throw new ApiError(result?.message || result?.error || `Request failed (${response.status})`, response.status);
  return result;
}

export function jsonRequest(method, body) {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}
