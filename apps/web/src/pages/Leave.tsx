import React, { useEffect, useState } from "react";
import { createLeaveRequest, createLeaveType, getLeaveTypes } from "../lib/api";

export default function Leave({ tenantId, employeeId }: { tenantId: number | null; employeeId: number | null }) {
  const [types, setTypes] = useState<any[]>([]);
  const [form, setForm] = useState<any>({ leave_type_id: "", start_date: "", end_date: "", duration_days: "", reason: "" });

  useEffect(() => {
    if (!tenantId) return;
    getLeaveTypes(tenantId).then(setTypes);
  }, [tenantId]);

  if (!tenantId || !employeeId) return <div className="text-gray-600">กรุณาเข้าสู่ระบบและระบุ Employee ID</div>;

  const noTypes = types.length === 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-white rounded shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">ยื่นคำขอลา</h2>
        {noTypes && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <div className="text-sm mb-2">ยังไม่มีประเภทลา สร้างประเภทลาเริ่มต้น</div>
            <button className="bg-brand-600 hover:bg-brand-500 text-white rounded px-3 py-1"
              onClick={async () => {
                await createLeaveType(tenantId!, { code: "ANNUAL", name: "Annual", unit: "day", default_allocation: 12, carry_over: true });
                await createLeaveType(tenantId!, { code: "SICK", name: "Sick", unit: "day", default_allocation: 30, carry_over: false });
                const d = await getLeaveTypes(tenantId!);
                setTypes(d);
              }}
            >สร้างประเภทลาเริ่มต้น</button>
          </div>
        )}
        <div className="space-y-3">
          <div>
            <label className="block text-sm mb-1">ประเภทลา</label>
            <select className="w-full border rounded px-3 py-2" value={form.leave_type_id} onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })}>
              <option value="">เลือกประเภทลา</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">วันที่เริ่ม</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm mb-1">วันที่สิ้นสุด</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1">จำนวนวัน</label>
            <input className="w-full border rounded px-3 py-2" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: e.target.value })} placeholder="เช่น 1" />
          </div>
          <div>
            <label className="block text-sm mb-1">เหตุผล</label>
            <input className="w-full border rounded px-3 py-2" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <button className="bg-brand-600 hover:bg-brand-500 text-white rounded px-4 py-2"
            onClick={async () => {
              if (!form.leave_type_id || !form.start_date || !form.end_date || !form.duration_days) return alert("กรุณากรอกข้อมูลให้ครบ");
              const body = {
                employee_id: employeeId,
                leave_type_id: Number(form.leave_type_id),
                start_date: form.start_date,
                end_date: form.end_date,
                duration_days: Number(form.duration_days),
                reason: form.reason || null
              };
              const r = await createLeaveRequest(tenantId!, body);
              if (r && r.id) {
                alert("ส่งคำขอลาสำเร็จ");
                setForm({ leave_type_id: "", start_date: "", end_date: "", duration_days: "", reason: "" });
              } else {
                alert("ไม่สามารถยื่นคำขอลาได้");
              }
            }}
          >ส่งคำขอลา</button>
        </div>
      </div>
      <div className="bg-white rounded shadow-sm p-6">
        <div className="text-sm text-gray-600">Employee ID: {employeeId}</div>
      </div>
    </div>
  );
}
