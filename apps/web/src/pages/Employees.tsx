import React, { useEffect, useState } from "react";
import { createEmployee, getEmployees } from "../lib/api";

export default function Employees({ tenantId }: { tenantId: number | null }) {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState<any>({ first_name: "", last_name: "", email: "", salary_base: "", manager_id: "" });

  useEffect(() => {
    if (!tenantId) return;
    getEmployees(tenantId).then(setList);
  }, [tenantId]);

  if (!tenantId) return <div className="text-gray-600">กรุณาเข้าสู่ระบบ</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-white rounded shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">รายการพนักงาน</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">ชื่อ</th>
              <th className="py-2">อีเมล</th>
              <th className="py-2">เงินเดือนฐาน</th>
              <th className="py-2">ผู้จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id} className="border-b">
                <td className="py-2">{e.first_name} {e.last_name}</td>
                <td className="py-2">{e.email}</td>
                <td className="py-2">{e.salary_base ?? 0}</td>
                <td className="py-2">{(list.find((m) => m.id === e.manager_id)?.first_name) || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-white rounded shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">เพิ่มพนักงาน</h2>
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="ชื่อ" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <input className="w-full border rounded px-3 py-2" placeholder="นามสกุล" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          <input className="w-full border rounded px-3 py-2" placeholder="อีเมล" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="w-full border rounded px-3 py-2" placeholder="เงินเดือนฐาน" value={form.salary_base} onChange={(e) => setForm({ ...form, salary_base: e.target.value })} />
          <div>
            <label className="block text-sm mb-1">ผู้จัดการ (ไม่บังคับ)</label>
            <select className="w-full border rounded px-3 py-2" value={form.manager_id} onChange={(e) => setForm({ ...form, manager_id: e.target.value })}>
              <option value="">-- ไม่ระบุ --</option>
              {list.map((m) => (
                <option key={m.id} value={m.id}>{m.first_name} {m.last_name}</option>
              ))}
            </select>
          </div>
          <button className="w-full bg-brand-600 hover:bg-brand-500 text-white rounded px-4 py-2"
            onClick={async () => {
              if (!form.first_name || !form.last_name || !form.email) return alert("กรุณากรอกข้อมูลให้ครบ");
              const body = { ...form, salary_base: Number(form.salary_base) || 0, manager_id: form.manager_id ? Number(form.manager_id) : null };
              const r = await createEmployee(tenantId!, body);
              if (r && r.id) {
                setForm({ first_name: "", last_name: "", email: "", salary_base: "", manager_id: "" });
                getEmployees(tenantId!).then(setList);
              } else {
                alert("ไม่สามารถเพิ่มพนักงานได้");
              }
            }}
          >บันทึก</button>
        </div>
      </div>
    </div>
  );
}
