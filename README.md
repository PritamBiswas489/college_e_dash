# Paschim Bango college e-attendance dashboard

Next.js dashboard for the `backCollegeEAttendance` API.

## Run locally

1. Start the Node.js backend and PostgreSQL. The dashboard defaults to
   `http://127.0.0.1:4000/api/v1`; if the backend uses another address, set
   `BACKEND_API_URL` in `.env.local` to its `/api/v1` URL.
2. Run `npm run dev` in this directory and open `http://localhost:3000`.

The backend and dashboard must use different ports. Requests go through the
Next.js server, which keeps the access and refresh tokens in HttpOnly cookies.
Use HTTPS for both the dashboard and backend in production.

## Integration status

Login, sessions, password changes, reports, and management functions use the
backend. The management workspace exposes API operations for organizations,
users, academics, students, attendance, holidays, reports, and access management.
Some forms require record IDs or JSON arrays; use list actions to find IDs.
IDs are decimal strings, including inside JSON arrays (for example `"student_id":"5"`).
Forgot-password email delivery and the reset-password screen are not implemented.

Navigation and actions are filtered using the current user's roles and permissions.
Only Super Super Admin can replace role permissions or a user's role assignments.
Parent users with `users.create` may assign lower-level roles within their authorized
organization scope. Super Super Admin can see all actions, although staff self-check-in
still requires the user to hold an eligible staff role at the selected institute.

The backend is authoritative for authorization. Restart it after updating its code
and restart or rebuild the dashboard to pick up changes. Open dashboards refresh
access when the browser regains focus and every 30 seconds while visible. Hiding a
control is not authorization.

Run the access and proxy tests with
`node --test test\resource-access.test.mjs test\backend-proxy.test.mjs`.
