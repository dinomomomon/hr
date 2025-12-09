import { Router } from "express";
import { all, run } from "../db";

const router = Router();

router.get("/leave/types", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const rows = await all(
    `SELECT id, code, name, unit, default_allocation, carry_over FROM leave_types WHERE tenant_id = ? ORDER BY id DESC`,
    [tenantId]
  );
  res.json(rows);
});

router.post("/leave/types", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const { code, name, unit, default_allocation, carry_over } = req.body || {};
  if (!code || !name || !unit) {
    return res.status(400).json({ error: "code, name, unit are required" });
  }
  try {
    const info = await run(
      `INSERT INTO leave_types(tenant_id, code, name, unit, default_allocation, carry_over)
       VALUES (?,?,?,?,?,?)`,
      [tenantId, code, name, unit, default_allocation || 0, !!carry_over ? 1 : 0]
    );
    res.status(201).json({ id: Number(info.lastID) });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/leave/requests", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const { status } = (req.query || {}) as any;
  const params: any[] = [tenantId];
  let where = "tenant_id = ?";
  if (status) {
    where += " AND status = ?";
    params.push(status);
  }
  const rows = await all(
    `SELECT lr.id, lr.employee_id, lr.leave_type_id, lr.start_date, lr.end_date, lr.duration_days,
            lr.status, lr.reason, lr.approver_employee_id, lr.approved_at
     FROM leave_requests lr WHERE ${where} ORDER BY lr.id DESC`,
    params
  );
  res.json(rows);
});

router.post("/leave/requests", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const { employee_id, leave_type_id, start_date, end_date, duration_days, reason } = req.body || {};
  if (!employee_id || !leave_type_id || !start_date || !end_date || !duration_days) {
    return res.status(400).json({ error: "employee_id, leave_type_id, start_date, end_date, duration_days are required" });
  }
  try {
    const info = await run(
      `INSERT INTO leave_requests(tenant_id, employee_id, leave_type_id, start_date, end_date, duration_days, reason)
       VALUES (?,?,?,?,?,?,?)`,
      [tenantId, employee_id, leave_type_id, start_date, end_date, duration_days, reason || null]
    );
    res.status(201).json({ id: Number(info.lastID) });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/leave/requests/:id/approve", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const id = Number(req.params.id);
  const actorId = Number(req.header("x-actor-employee-id"));
  if (!actorId) return res.status(400).json({ error: "x-actor-employee-id header is required" });

  // Check manager relationship
  const reqRows = await all(
    `SELECT employee_id FROM leave_requests WHERE tenant_id = ? AND id = ?`,
    [tenantId, id]
  );
  const lr = reqRows[0];
  if (!lr) return res.status(404).json({ error: "Not found" });

  const empRows = await all(
    `SELECT manager_id FROM employees WHERE tenant_id = ? AND id = ?`,
    [tenantId, lr.employee_id]
  );
  const emp = empRows[0];
  if (!emp) return res.status(404).json({ error: "Employee not found" });
  if (emp.manager_id !== actorId) {
    return res.status(403).json({ error: "Only the manager can approve" });
  }

  const info = await run(
    `UPDATE leave_requests SET status = 'approved', approver_employee_id = ?, approved_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE tenant_id = ? AND id = ? AND status = 'pending'`,
    [actorId, tenantId, id]
  );
  if (!info.changes) return res.status(400).json({ error: "Cannot approve" });
  res.json({ ok: true });
});

router.post("/leave/requests/:id/reject", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const id = Number(req.params.id);
  const actorId = Number(req.header("x-actor-employee-id"));
  if (!actorId) return res.status(400).json({ error: "x-actor-employee-id header is required" });

  const reqRows2 = await all(
    `SELECT employee_id FROM leave_requests WHERE tenant_id = ? AND id = ?`,
    [tenantId, id]
  );
  const lr2 = reqRows2[0];
  const lr = lr2;
  if (!lr) return res.status(404).json({ error: "Not found" });

  const empRows2 = await all(
    `SELECT manager_id FROM employees WHERE tenant_id = ? AND id = ?`,
    [tenantId, lr.employee_id]
  );
  const emp = empRows2[0];
  if (!emp) return res.status(404).json({ error: "Employee not found" });
  if (emp.manager_id !== actorId) {
    return res.status(403).json({ error: "Only the manager can reject" });
  }

  const info2 = await run(
    `UPDATE leave_requests SET status = 'rejected', approver_employee_id = ?, approved_at = NULL, updated_at = CURRENT_TIMESTAMP
     WHERE tenant_id = ? AND id = ? AND status = 'pending'`,
    [actorId, tenantId, id]
  );
  if (!info2.changes) return res.status(400).json({ error: "Cannot reject" });
  res.json({ ok: true });
});

export default router;
