import { NextResponse } from "next/server.js";
import { isProxyAction } from "./resources.js";

const accessCookie = "attendance_access";
const refreshCookie = "attendance_refresh";
const rememberCookie = "attendance_remember";

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}

function refreshLifetime(token) {
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
  if (!Number.isFinite(payload.exp)) throw new Error("Backend returned an invalid refresh token");
  return Math.max(0, Math.floor(payload.exp - Date.now() / 1000));
}

function clearSession(response) {
  for (const name of [accessCookie, refreshCookie, rememberCookie]) {
    response.cookies.set(name, "", cookieOptions(0));
  }
}

function setSession(response, data, remember) {
  if (!data?.accessToken || !data?.refreshToken || !Number.isFinite(data.expiresIn)) {
    throw new Error("Backend returned an invalid token response");
  }
  const maxAge = remember ? refreshLifetime(data.refreshToken) : undefined;
  response.cookies.set(accessCookie, data.accessToken, cookieOptions(remember ? data.expiresIn : undefined));
  response.cookies.set(refreshCookie, data.refreshToken, cookieOptions(maxAge));
  response.cookies.set(rememberCookie, remember ? "1" : "0", cookieOptions(maxAge));
}

export async function forwardBackend(request, segments) {
  if (!["GET", "HEAD"].includes(request.method) && request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ success: false, message: "Invalid request origin" }, { status: 403 });
  }

  if (!segments.length || segments.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("/") || segment.includes("\\"))) {
    return NextResponse.json({ success: false, message: "Invalid API path" }, { status: 400 });
  }

  const path = segments.join("/");
  const allowed =
    (request.method === "POST" && ["auth/login", "auth/refresh-token", "auth/logout", "auth/change-password"].includes(path)) ||
    (request.method === "GET" && path === "auth/me") ||
    isProxyAction(request.method, segments);
  if (!allowed) {
    return NextResponse.json({ success: false, message: "API endpoint is not available in the dashboard" }, { status: 404 });
  }
  const isLogin = path === "auth/login" && request.method === "POST";
  const isRefresh = path === "auth/refresh-token" && request.method === "POST";
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  if (isRefresh) {
    const token = request.cookies.get(refreshCookie)?.value;
    if (!token) return NextResponse.json({ success: false, message: "Session expired" }, { status: 401 });
    headers.set("X-Refresh-Token", token);
  } else if (!isLogin) {
    const token = request.cookies.get(accessCookie)?.value;
    if (!token) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    headers.set("Authorization", `Bearer ${token}`);
  }

  let remember = request.cookies.get(rememberCookie)?.value === "1";
  let body;
  if (!["GET", "HEAD"].includes(request.method) && !isRefresh) {
    if (isLogin) {
      let input;
      try {
        input = await request.json();
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return NextResponse.json({ success: false, message: "Invalid JSON request body" }, { status: 400 });
      }
      if (!input || typeof input.email !== "string" || typeof input.password !== "string") {
        return NextResponse.json({ success: false, message: "Email and password are required" }, { status: 400 });
      }
      remember = input.remember === true;
      body = JSON.stringify({ email: input.email, password: input.password });
      headers.set("Content-Type", "application/json");
    } else {
      body = await request.arrayBuffer();
    }
  }

  const base = (process.env.BACKEND_API_URL || "http://127.0.0.1:4000/api/v1").replace(/\/+$/, "");
  const url = `${base}/${segments.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

  try {
    const upstream = await fetch(url, { method: request.method, headers, body, cache: "no-store", redirect: "manual" });
    if ((isLogin || isRefresh) && upstream.ok) {
      const result = await upstream.json();
      const response = NextResponse.json({
        success: true,
        data: { roles: result.data?.roles, mustChangePassword: result.data?.mustChangePassword },
      });
      setSession(response, result.data, remember);
      return response;
    }

    const responseHeaders = new Headers();
    for (const name of ["content-type", "content-disposition"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    responseHeaders.set("Cache-Control", "no-store");
    const responseBody = [204, 205, 304].includes(upstream.status) ? null : await upstream.arrayBuffer();
    const response = new NextResponse(responseBody, { status: upstream.status, headers: responseHeaders });
    if ((path === "auth/logout" || path === "auth/logout-all" || path === "auth/change-password") && upstream.ok) {
      clearSession(response);
    }
    if (isRefresh && upstream.status === 401) clearSession(response);
    return response;
  } catch (error) {
    console.error("Backend API request failed:", error);
    return NextResponse.json({ success: false, message: "Unable to contact the backend API" }, { status: 502 });
  }
}
