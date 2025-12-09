import React, { useEffect, useState } from "react";
import { getTenants, createTenant } from "../lib/tenants";

export default function Login({ onLogin }: { onLogin: (tenantId: number, employeeId: number) => void }) {
  const [tenantId, setTenantId] = useState<string>(localStorage.getItem("tenantId") || "");
  const [employeeId, setEmployeeId] = useState<string>(localStorage.getItem("employeeId") || "");
  const [tenants, setTenants] = useState<any[]>([]);

  useEffect(() => {
    getTenants().then(setTenants);
  }, []);

  return (
    <div className="max-w-md mx-auto bg-white shadow-sm rounded p-6">
      <h2 className="text-2xl font-semibold mb-4">เข้าสู่ระบบ</h2>
      <p className="text-sm text-gray-600 mb-4">เลือก Tenant และระบุ Employee ID สำหรับการใช้งานแบบจำลอง</p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm mb-1">เลือก Tenant</label>
          <div className="flex gap-2">
            <select className="flex-1 border rounded px-3 py-2" value={tenantId} onChange={(e) => setTenantId(e.target.value)}>
              <option value="">-- เลือก --</option>
              {tenants.map((t) => <option key={t.id} value={t.id}>{t.name} (#{t.id})</option>)}
            </select>
            <button className="bg-gray-100 border rounded px-3" onClick={async () => {
              const name = prompt("ตั้งชื่อบริษัท/tenant");
              if (!name) return;
              const r = await createTenant({ name });
              setTenantId(String(r.id));
              const d = await getTenants();
              setTenants(d);
            }}>สร้างใหม่</button>
          </div>
        </div>
        <div>
          <label className="block text-sm mb-1">Tenant ID</label>
          <input className="w-full border rounded px-3 py-2" value={tenantId} onChange={(e) => setTenantId(e.target.value)} placeholder="เช่น 1" />
        </div>
        <div>
          <label className="block text-sm mb-1">Employee ID (สำหรับยื่นลา)</label>
          <input className="w-full border rounded px-3 py-2" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} placeholder="เช่น 101" />
        </div>
        <button
          className="w-full bg-brand-600 hover:bg-brand-500 text-white rounded px-4 py-2"
          onClick={() => {
            const t = Number(tenantId);
            const e = Number(employeeId);
            if (!t || Number.isNaN(t)) return alert("กรุณาระบุ Tenant ID ที่ถูกต้อง");
            if (!e || Number.isNaN(e)) return alert("กรุณาระบุ Employee ID ที่ถูกต้อง");
            onLogin(t, e);
          }}
        >เข้าสู่ระบบ</button>
      </div>
    </div>
  );
}
