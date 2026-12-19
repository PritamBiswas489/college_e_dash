import test from "node:test";
import assert from "node:assert/strict";
import { accessVersion, canUseAction, isProxyAction, resources } from "../lib/resources.js";

function action(resourceId, label) {
  const found = resources.find((resource) => resource.id === resourceId)?.actions.find((item) => item.label === label);
  assert.ok(found, `Missing ${resourceId}: ${label}`);
  return found;
}

test("Super Super Admin can access every dashboard operation", () => {
  const user = { roles: ["Super Super Admin"], permissions: [] };
  for (const resource of resources) {
    for (const operation of resource.actions) {
      assert.equal(canUseAction(user, operation), true, `${resource.id}: ${operation.label}`);
    }
  }
});

test("permission and role restrictions both control available actions", () => {
  const teacher = { roles: ["Teacher"], permissions: ["attendance.view", "attendance.create", "students.view"] };
  assert.equal(canUseAction(teacher, action("students", "List students")), true);
  assert.equal(canUseAction(teacher, action("students", "Create student")), false);
  assert.equal(canUseAction(teacher, action("attendance", "Record bulk attendance")), true);
  assert.equal(canUseAction(teacher, action("access", "Update role permissions")), false);
  assert.equal(canUseAction(teacher, action("attendance", "Record my attendance")), true);
  assert.equal(canUseAction({ roles: ["Teacher"], permissions: ["districts.create"] }, action("organization", "Create districts")), false);
  assert.equal(canUseAction({ roles: ["Organization"], permissions: [] }, action("organization", "Create districts")), false);
  const mixed = { roles: ["Organization", "Teacher"], permissions: ["districts.create"], rolePermissions: [{ role: "Teacher", permission: "districts.create" }] };
  assert.equal(canUseAction(mixed, action("organization", "Create districts")), false);
  mixed.rolePermissions.push({ role: "Organization", permission: "districts.create" });
  assert.equal(canUseAction(mixed, action("organization", "Create districts")), true);
});

test("proxy accepts only declared methods and route shapes", () => {
  assert.equal(isProxyAction("GET", ["users"]), true);
  assert.equal(isProxyAction("PUT", ["roles", "some-id", "permissions"]), true);
  assert.equal(isProxyAction("DELETE", ["roles", "some-id", "permissions"]), false);
  assert.equal(isProxyAction("GET", ["unknown"]), false);
});

test("access changes invalidate displayed data, but ordering changes do not", () => {
  const session = {
    user: { id: "user-a" }, roles: ["Teacher", "Teaching Staff"],
    permissions: ["attendance.view", "students.view"],
    rolePermissions: [{ role: "Teacher", permission: "students.view" }, { role: "Teacher", permission: "attendance.view" }],
    roleAssignments: [{ role_id: "teacher", org_unit_id: "org-a" }, { role_id: "staff", org_unit_id: "org-b" }],
  };
  const version = accessVersion(session);
  assert.equal(accessVersion({ ...session, roles: [...session.roles].reverse(), permissions: [...session.permissions].reverse(), rolePermissions: [...session.rolePermissions].reverse(), roleAssignments: [...session.roleAssignments].reverse() }), version);
  assert.notEqual(accessVersion({ ...session, permissions: ["attendance.view"] }), version);
  assert.notEqual(accessVersion({ ...session, roleAssignments: [{ role_id: "teacher", org_unit_id: "org-b" }] }), version);
});
