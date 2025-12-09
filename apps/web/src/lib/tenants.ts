const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function getTenants() {
  const res = await fetch(`${API_URL}/tenants`);
  return res.json();
}

export async function createTenant(body: any) {
  const res = await fetch(`${API_URL}/tenants`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json();
}
