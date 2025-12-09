import React from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Leave from "./pages/Leave";
import Tenants from "./pages/Tenants";
import Approvals from "./pages/Approvals";
import { useEffect, useState } from "react";

export default function App() {
  const [tenantId, setTenantId] = useState<number | null>(() => {
    const v = localStorage.getItem("tenantId");
    return v ? Number(v) : null;
  });
  const [employeeId, setEmployeeId] = useState<number | null>(() => {
    const v = localStorage.getItem("employeeId");
    return v ? Number(v) : null;
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!tenantId) navigate("/login");
  }, [tenantId]);

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-xl font-semibold text-brand-600">HR SaaS</div>
          <nav className="flex gap-4">
            <NavLink className={({ isActive }) => `hover:text-brand-600 ${isActive ? "text-brand-600" : "text-gray-700"}`} to="/dashboard">Dashboard</NavLink>
            <NavLink className={({ isActive }) => `hover:text-brand-600 ${isActive ? "text-brand-600" : "text-gray-700"}`} to="/employees">Employees</NavLink>
            <NavLink className={({ isActive }) => `hover:text-brand-600 ${isActive ? "text-brand-600" : "text-gray-700"}`} to="/leave">Leave</NavLink>
            <NavLink className={({ isActive }) => `hover:text-brand-600 ${isActive ? "text-brand-600" : "text-gray-700"}`} to="/tenants">Tenants</NavLink>
            <NavLink className={({ isActive }) => `hover:text-brand-600 ${isActive ? "text-brand-600" : "text-gray-700"}`} to="/approvals">Approvals</NavLink>
          </nav>
          <div className="text-sm text-gray-600">
            {tenantId ? `Tenant: ${tenantId}` : "Not logged in"}
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/login" element={<Login onLogin={(t, e) => { setTenantId(t); localStorage.setItem("tenantId", String(t)); setEmployeeId(e); localStorage.setItem("employeeId", String(e)); navigate("/dashboard"); }} />} />
          <Route path="/dashboard" element={<Dashboard tenantId={tenantId} />} />
          <Route path="/employees" element={<Employees tenantId={tenantId} />} />
          <Route path="/leave" element={<Leave tenantId={tenantId} employeeId={employeeId} />} />
          <Route path="/tenants" element={<Tenants onUse={(t) => { setTenantId(t); localStorage.setItem("tenantId", String(t)); navigate("/dashboard"); }} />} />
          <Route path="/approvals" element={<Approvals tenantId={tenantId} employeeId={employeeId} />} />
          <Route path="*" element={<Dashboard tenantId={tenantId} />} />
        </Routes>
      </main>
    </div>
  );
}
