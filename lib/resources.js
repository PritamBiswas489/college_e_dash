const field = (name, label, type = "text", required = false, location = "body") => ({ name, label, type, required, location });
const id = field("id", "Record ID", "text", true, "path");
const datePath = field("date", "Date", "date", true, "path");
const org = field("org_unit_id", "Institute / organization ID", "text", true);
const session = field("academic_session_id", "Academic session ID", "text", true);
const classId = field("class_id", "Class ID", "text", true);
const sectionId = field("section_id", "Section ID", "text", true);
const pagination = [field("page", "Page", "number", false, "query"), field("limit", "Page size (max 100)", "number", false, "query")];
const search = field("search", "Search", "text", false, "query");
const active = field("active", "Active", "boolean");

const op = (label, method, path, permission, fields = [], extra = {}) => ({ label, method, path, permission, fields, ...extra });
const list = (label, path, permission, searchable = false) => op(label, "GET", path, permission, searchable ? [...pagination, search] : pagination);
const crud = (path, label, prefix, fields) => [
  list(`List ${label}`, path, `${prefix}.view`),
  op(`Create ${label}`, "POST", path, `${prefix}.create`, fields),
  op(`Update ${label}`, "PUT", `${path}/:id`, `${prefix}.update`, [id, ...fields.map((item) => ({ ...item, required: false }))]),
  op(`Delete ${label}`, "DELETE", `${path}/:id`, `${prefix}.delete`, [id], { confirm: true }),
];
const orgFields = [field("name", "Name", "text", true), field("code", "Code", "text", true), field("address", "Address"), active];
const orgCrud = (path, label, prefix, parentLabel, createRoles, updateRoles) => [
  list(`List ${label}`, path, `${prefix}.view`, true),
  ...(path === "districts" ? [op("Get district", "GET", "districts/:id", "districts.view", [id])] : []),
  op(`Create ${label}`, "POST", path, `${prefix}.create`, [
    ...orgFields,
    ...(parentLabel ? [field("parent_id", parentLabel, "text", true)] : []),
  ], { roles: createRoles }),
  op(`Update ${label}`, "PUT", `${path}/:id`, `${prefix}.update`, [id, ...orgFields.map((item) => ({ ...item, required: false }))], { roles: updateRoles }),
];
const profileFields = [
  field("full_name", "Full name", "text", true), field("email", "Email", "email", true),
  field("mobile", "Mobile", "text", true), field("role_id", "Role ID", "text", true),
  field("org_unit_id", "Organization ID"), field("profile", "Profile JSON", "json"),
  field("profilePicture", "Profile picture (JPEG, PNG or WebP)", "file"),
];
const studentFields = [
  field("admission_number", "Admission number", "text", true), field("full_name", "Full name", "text", true),
  field("date_of_birth", "Date of birth", "date"), field("gender", "Gender"),
  field("guardian_name", "Guardian name"), field("guardian_mobile", "Guardian mobile"), field("address", "Address"), active,
];
const studentAttendance = [
  field("student_id", "Student ID", "text", true), org, session, classId, sectionId,
  field("attendance_date", "Attendance date", "date", true), field("status", "Status", "attendanceStatus", true),
  field("remarks", "Remarks"),
];
const report = (label, path, fields = []) => op(label, "GET", `reports/${path}`, path === "export" ? "reports.export" : "reports.view", fields);

export const resources = [
  {
    id: "organization", label: "Organizations",
    actions: [
      ...orgCrud("districts", "districts", "districts", null, ["Organization"], ["Organization"]),
      ...orgCrud("circles", "circles", "circles", "Parent district ID", ["District Admin", "Organization"]),
      ...orgCrud("institutes", "institutes", "institutes", "Parent circle ID", ["Circle Admin", "District Admin", "Organization"]),
    ],
  },
  {
    id: "users", label: "Users",
    actions: [
      list("List users", "users", "users.view", true),
      op("Get user", "GET", "users/:id", "users.view", [id]),
      op("Create user", "POST", "users", "users.create", profileFields, { multipart: true }),
      op("Update user and profile", "PUT", "users/:id", "users.update", [id, ...profileFields.filter((item) => item.name !== "role_id" && item.name !== "org_unit_id").map((item) => ({ ...item, required: false })), active], { multipart: true }),
      op("Change user status", "PATCH", "users/:id/status", "users.update", [id, { ...active, required: true }]),
      op("Deactivate user", "DELETE", "users/:id", "users.delete", [id], { confirm: true }),
    ],
  },
  {
    id: "academics", label: "Academics",
    actions: [
      ...crud("academic-sessions", "academic sessions", "academic", [field("name", "Name", "text", true), field("start_date", "Start date", "date", true), field("end_date", "End date", "date", true), active]),
      ...crud("classes", "classes", "academic", [session, org, field("name", "Name", "text", true), field("level", "Level", "number", true), active]),
      ...crud("sections", "sections", "academic", [classId, field("name", "Name", "text", true), field("room", "Room"), active]),
      ...crud("subjects", "subjects", "academic", [org, field("name", "Name", "text", true), field("code", "Code", "text", true), active]),
      ...crud("teacher-assignments", "teacher assignments", "academic", [field("teacher_id", "Teacher user ID", "text", true), session, org, classId, sectionId, field("subject_id", "Subject ID", "text", true)]),
    ],
  },
  {
    id: "students", label: "Student tools",
    actions: [
      list("List students", "students", "students.view", true),
      op("Get student", "GET", "students/:id", "students.view", [id]),
      op("Create student", "POST", "students", "students.create", studentFields),
      op("Update student", "PUT", "students/:id", "students.update", [id, ...studentFields.map((item) => ({ ...item, required: false }))]),
      op("Change student status", "PATCH", "students/:id/status", "students.update", [id, { ...active, required: true }]),
      op("Enroll student", "POST", "students/:id/enroll", "students.update", [id, session, org, classId, sectionId, field("roll_number", "Roll number"), field("status", "Enrollment status")]),
      op("List student enrollments", "GET", "students/:id/enrollments", "students.view", [id]),
    ],
  },
  {
    id: "attendance", label: "Attendance",
    actions: [
      list("List attendance", "attendance", "attendance.view"),
      op("Attendance summary", "GET", "attendance/summary", "attendance.view"),
      op("Student attendance", "GET", "attendance/student/:id", "attendance.view", [id]),
      op("Class attendance", "GET", "attendance/class/:id", "attendance.view", [id]),
      op("Attendance by date", "GET", "attendance/date/:date", "attendance.view", [datePath]),
      op("Get attendance record", "GET", "attendance/:id", "attendance.view", [id]),
      op("Record attendance", "POST", "attendance", "attendance.create", studentAttendance),
      op("Record bulk attendance", "POST", "attendance/bulk", "attendance.create", [org, session, classId, sectionId, field("attendance_date", "Attendance date", "date", true), field("records", "Records JSON array", "json", true)], { hint: 'Records example: [{"student_id":"5","status":"Present"}]. Use IDs from your database.' }),
      op("Update attendance", "PUT", "attendance/:id", "attendance.update", [id, field("status", "Status", "attendanceStatus"), field("remarks", "Remarks")]),
      op("My assigned institutes", "GET", "staff-attendance/institutes", null, [], { roles: ["Teacher", "Teaching Staff"] }),
      op("Record my attendance", "POST", "staff-attendance", null, [org, field("latitude", "Latitude", "number", true), field("longitude", "Longitude", "number", true)], { roles: ["Teacher", "Teaching Staff"], hint: "Location is supplied by the device; the API accepts one check-in per day." }),
    ],
  },
  { id: "holidays", label: "Holidays", actions: crud("holidays", "holidays", "holidays", [org, field("name", "Name", "text", true), field("holiday_date", "Holiday date", "date", true), field("recurring", "Recurring", "boolean")]) },
  {
    id: "reports", label: "Reports",
    actions: [
      report("Dashboard report", "dashboard"), report("Attendance report", "attendance"),
      report("Student attendance report", "student-attendance", [field("student_id", "Student ID", "text", false, "query")]),
      report("Teacher attendance report", "teacher-attendance", [field("teacher_id", "Teacher ID", "text", false, "query")]),
      report("Institute summary", "institute-summary"), report("District summary", "district-summary"),
      report("Circle summary", "circle-summary"), report("Export attendance CSV", "export"),
    ],
  },
  {
    id: "access", label: "Roles & permissions",
    actions: [
      op("Assignable roles", "GET", "roles/assignable", "users.create"),
      op("List roles", "GET", "roles", "roles.view"),
      op("List permissions", "GET", "permissions", "permissions.view"),
      op("Role permissions", "GET", "roles/:id/permissions", "permissions.view", [id]),
      op("Update role permissions", "PUT", "roles/:id/permissions", null, [id, field("permission_ids", "Permission IDs JSON array", "json", true)], { superOnly: true, confirm: true, hint: "This changes the role globally for all assigned users." }),
      op("User role assignments", "GET", "users/:id/roles", null, [id], { superOnly: true }),
      op("Replace user roles", "PUT", "users/:id/roles", null, [id, field("assignments", "Assignments JSON array", "json", true)], { superOnly: true, confirm: true, hint: 'Example: [{"role_id":"5","org_unit_id":"2"}]. Use IDs from your database; this replaces all existing assignments.' }),
    ],
  },
  {
    id: "sessions", label: "Sessions",
    actions: [
      op("List my sessions", "GET", "auth/sessions", null),
      op("Revoke a session", "DELETE", "auth/sessions/:id", null, [id], { confirm: true }),
      op("Sign out all sessions", "POST", "auth/logout-all", null, [], { confirm: true }),
    ],
  },
];

export function canUseAction(session, action) {
  const isSuperAdmin = session.roles.includes("Super Super Admin");
  if (isSuperAdmin) return true;
  if (action.superOnly) return false;
  if (action.roles?.length && !action.roles.some((role) => session.roles.includes(role))) return false;
  if (action.roles?.length && action.permission) {
    return session.rolePermissions?.some(({ role, permission }) => action.roles.includes(role) && permission === action.permission) || false;
  }
  return !action.permission || session.permissions.includes(action.permission);
}

export function accessVersion(session) {
  return JSON.stringify([
    session.user.id,
    [...session.roles].sort(),
    [...session.permissions].sort(),
    (session.rolePermissions || []).map(({ role, permission }) => JSON.stringify([role, permission])).sort(),
    (session.roleAssignments || []).map(({ role_id, org_unit_id }) => JSON.stringify([role_id, org_unit_id])).sort(),
  ]);
}

export function isProxyAction(method, segments) {
  return resources.some((resource) => resource.actions.some((action) => {
    const parts = action.path.split("/");
    return action.method === method && parts.length === segments.length &&
      parts.every((part, index) => part.startsWith(":") || part === segments[index]);
  }));
}
