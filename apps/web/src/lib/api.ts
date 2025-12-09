const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function headers(tenantId?: number, actorEmployeeId?: number) {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (tenantId) h["x-tenant-id"] = String(tenantId);
  if (actorEmployeeId) h["x-actor-employee-id"] = String(actorEmployeeId);
  return h;
}

export async function getEmployees(tenantId: number) {
  const res = await fetch(`${API_URL}/employees`, { headers: headers(tenantId) });
  return res.json();
}

export async function createEmployee(tenantId: number, body: any) {
  const res = await fetch(`${API_URL}/employees`, { method: "POST", headers: headers(tenantId), body: JSON.stringify(body) });
  return res.json();
}

export async function getLeaveTypes(tenantId: number) {
  const res = await fetch(`${API_URL}/leave/types`, { headers: headers(tenantId) });
  return res.json();
}

export async function createLeaveType(tenantId: number, body: any) {
  const res = await fetch(`${API_URL}/leave/types`, { method: "POST", headers: headers(tenantId), body: JSON.stringify(body) });
  return res.json();
}

export async function getLeaveRequests(tenantId: number, status?: string) {
  const q = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await fetch(`${API_URL}/leave/requests${q}`, { headers: headers(tenantId) });
  return res.json();
}

export async function createLeaveRequest(tenantId: number, body: any) {
  const res = await fetch(`${API_URL}/leave/requests`, { method: "POST", headers: headers(tenantId), body: JSON.stringify(body) });
  return res.json();
}
