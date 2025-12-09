import React, { useEffect, useState } from "react";
import { createTenant, getTenants } from "../lib/tenants";

export default function Tenants({ onUse }: { onUse: (tenantId: number) => void }) {
  const [list, setList] = useState<any[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    getTenants().then(setList);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-white rounded shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">Tenants</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">ID</th>
              <th className="py-2">Name</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id} className="border-b">
                <td className="py-2">{t.id}</td>
                <td className="py-2">{t.name}</td>
                <td className="py-2">
                  <button className="bg-brand-600 hover:bg-brand-500 text-white rounded px-3 py-1" onClick={() => onUse(t.id)}>ใช้ Tenant นี้</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-white rounded shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">สร้าง Tenant</h2>
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="ชื่อบริษัท" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="w-full bg-brand-600 hover:bg-brand-500 text-white rounded px-4 py-2"
            onClick={async () => {
              if (!name.trim()) return alert("กรุณากรอกชื่อบริษัท");
              const r = await createTenant({ name });
              setName("");
              const d = await getTenants();
              setList(d);
            }}
          >บันทึก</button>
        </div>
      </div>
    </div>
  );
}
