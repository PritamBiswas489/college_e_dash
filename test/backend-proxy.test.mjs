import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server.js";
import { forwardBackend } from "../lib/backend.js";

const origin = "http://localhost:3000";
const refreshToken = `header.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.signature`;

function request(path, { method = "GET", cookie, body, requestOrigin = origin } = {}) {
  const headers = { origin: requestOrigin };
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  return new NextRequest(`${origin}/api/backend/${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}

test("login keeps tokens in HttpOnly cookies and out of JSON", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.match(url, /\/auth\/login$/);
    assert.deepEqual(JSON.parse(options.body), { email: "person@example.com", password: "example" });
    return Response.json({ success: true, data: { accessToken: "access-value", refreshToken, expiresIn: 900, roles: ["Teacher"], mustChangePassword: true } });
  });
  const response = await forwardBackend(request("auth/login", { method: "POST", body: { email: "person@example.com", password: "example", remember: true } }), ["auth", "login"]);
  const body = await response.json();
  assert.deepEqual(body.data, { roles: ["Teacher"], mustChangePassword: true });
  assert.equal(response.cookies.get("attendance_access").value, "access-value");
  assert.equal(response.cookies.get("attendance_refresh").value, refreshToken);
  assert.match(response.headers.get("set-cookie"), /HttpOnly/i);
  assert.doesNotMatch(JSON.stringify(body), /access-value|signature/);
});

test("proxy sends bearer access tokens and forwards API errors", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.match(url, /\/students\?page=2$/);
    assert.equal(options.headers.get("Authorization"), "Bearer access-value");
    assert.equal(options.headers.get("X-Refresh-Token"), null);
    return Response.json({ success: false, message: "Forbidden" }, { status: 403 });
  });
  const response = await forwardBackend(request("students?page=2", { cookie: "attendance_access=access-value" }), ["students"]);
  assert.equal(response.status, 403);
  assert.equal((await response.json()).message, "Forbidden");
});

test("refresh uses only the refresh header and rotates cookies", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.equal(options.headers.get("X-Refresh-Token"), refreshToken);
    assert.equal(options.headers.get("Authorization"), null);
    return Response.json({ success: true, data: { accessToken: "new-access", refreshToken, expiresIn: 900, mustChangePassword: false } });
  });
  const response = await forwardBackend(request("auth/refresh-token", { method: "POST", cookie: `attendance_refresh=${refreshToken}; attendance_remember=1` }), ["auth", "refresh-token"]);
  assert.equal(response.cookies.get("attendance_access").value, "new-access");
  assert.equal((await response.json()).data.mustChangePassword, false);
});

test("cross-origin writes and unintegrated endpoints are rejected before reaching the API", async (t) => {
  t.mock.method(globalThis, "fetch", async () => assert.fail("backend must not be called"));
  const crossOrigin = await forwardBackend(request("auth/login", { method: "POST", requestOrigin: "http://other.example", body: {} }), ["auth", "login"]);
  assert.equal(crossOrigin.status, 403);
  const unavailable = await forwardBackend(request("unregistered", { cookie: "attendance_access=access-value" }), ["unregistered"]);
  assert.equal(unavailable.status, 404);
});

test("successful password change clears the session cookies", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, data: null }));
  const response = await forwardBackend(request("auth/change-password", { method: "POST", cookie: "attendance_access=access-value", body: { currentPassword: "old", newPassword: "newpassword" } }), ["auth", "change-password"]);
  assert.equal(response.cookies.get("attendance_access").value, "");
  assert.equal(response.cookies.get("attendance_refresh").value, "");
});
