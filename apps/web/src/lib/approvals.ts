const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function headers(tenantId: number, actorEmployeeId: number) {
  return {
    "Content-Type": "application/json",
    "x-tenant-id": String(tenantId),
    "x-actor-employee-id": String(actorEmployeeId)
  } as Record<string, string>;
}

export async function approveLeave(tenantId: number, requestId: number, actorEmployeeId: number) {
  const res = await fetch(`${API_URL}/leave/requests/${requestId}/approve`, { method: "POST", headers: headers(tenantId, actorEmployeeId) });
  return res.ok;
}

export async function rejectLeave(tenantId: number, requestId: number, actorEmployeeId: number) {
  const res = await fetch(`${API_URL}/leave/requests/${requestId}/reject`, { method: "POST", headers: headers(tenantId, actorEmployeeId) });
  return res.ok;
}
