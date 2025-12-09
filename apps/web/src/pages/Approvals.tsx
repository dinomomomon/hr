import React, { useEffect, useMemo, useState } from "react";
import { getEmployees, getLeaveRequests } from "../lib/api";
import { approveLeave, rejectLeave } from "../lib/approvals";

export default function Approvals({ tenantId, employeeId }: { tenantId: number | null; employeeId: number | null }) {
  const [employees, setEmployees] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    if (!tenantId) return;
    getEmployees(tenantId).then(setEmployees);
    getLeaveRequests(tenantId, "pending").then(setRequests);
  }, [tenantId]);

  const byId = useMemo(() => {
    const m: Record<number, any> = {};
    for (const e of employees) m[e.id] = e;
    return m;
  }, [employees]);

  const myTeamRequests = useMemo(() => {
    if (!employeeId) return [] as any[];
    return requests.filter((r) => {
      const emp = byId[r.employee_id];
      return emp && emp.manager_id === employeeId;
    });
  }, [requests, byId, employeeId]);

  if (!tenantId || !employeeId) return <div className="text-gray-600">กรุณาเข้าสู่ระบบเป็นผู้จัดการ (มี Employee ID)</div>;

  return (
    <div className="bg-white rounded shadow-sm p-6">
      <h2 className="text-lg font-semibold mb-4">คำขอลารออนุมัติของทีม</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">พนักงาน</th>
            <th className="py-2">ช่วงลา</th>
            <th className="py-2">วัน</th>
            <th className="py-2">เหตุผล</th>
            <th className="py-2">การจัดการ</th>
          </tr>
        </thead>
        <tbody>
          {myTeamRequests.map((r) => {
            const emp = byId[r.employee_id];
            return (
              <tr key={r.id} className="border-b">
                <td className="py-2">{emp?.first_name} {emp?.last_name}</td>
                <td className="py-2">{r.start_date} - {r.end_date}</td>
                <td className="py-2">{r.duration_days}</td>
                <td className="py-2">{r.reason || "-"}</td>
                <td className="py-2">
                  <div className="flex gap-2">
                    <button className="bg-green-600 hover:bg-green-500 text-white rounded px-3 py-1"
                      onClick={async () => {
                        const ok = await approveLeave(tenantId!, r.id, employeeId!);
                        if (ok) {
                          const d = await getLeaveRequests(tenantId!, "pending");
                          setRequests(d);
                        } else alert("ไม่สามารถอนุมัติได้");
                      }}>อนุมัติ</button>
                    <button className="bg-red-600 hover:bg-red-500 text-white rounded px-3 py-1"
                      onClick={async () => {
                        const ok = await rejectLeave(tenantId!, r.id, employeeId!);
                        if (ok) {
                          const d = await getLeaveRequests(tenantId!, "pending");
                          setRequests(d);
                        } else alert("ไม่สามารถปฏิเสธได้");
                      }}>ปฏิเสธ</button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
