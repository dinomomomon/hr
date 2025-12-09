import React, { useEffect, useState } from "react";
import { getEmployees, getLeaveRequests } from "../lib/api";

export default function Dashboard({ tenantId }: { tenantId: number | null }) {
  const [employeeCount, setEmployeeCount] = useState<number>(0);
  const [pendingLeaves, setPendingLeaves] = useState<number>(0);

  useEffect(() => {
    if (!tenantId) return;
    getEmployees(tenantId).then((d) => setEmployeeCount(Array.isArray(d) ? d.length : 0));
    getLeaveRequests(tenantId, "pending").then((d) => setPendingLeaves(Array.isArray(d) ? d.length : 0));
  }, [tenantId]);

  if (!tenantId) return <div className="text-gray-600">กรุณาเข้าสู่ระบบ</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded shadow-sm p-6">
        <div className="text-sm text-gray-500">Employees</div>
        <div className="text-3xl font-semibold mt-2">{employeeCount}</div>
      </div>
      <div className="bg-white rounded shadow-sm p-6">
        <div className="text-sm text-gray-500">Pending Leave Requests</div>
        <div className="text-3xl font-semibold mt-2">{pendingLeaves}</div>
      </div>
    </div>
  );
}
