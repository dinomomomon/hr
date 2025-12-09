import { Router } from "express";
import { all, run } from "../db";

const router = Router();

router.get("/employees", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const rows = await all(
    `SELECT e.id, e.first_name, e.last_name, e.email, e.salary_base,
            e.department_id, e.position_id, e.manager_id
     FROM employees e WHERE e.tenant_id = ? ORDER BY e.id DESC`,
    [tenantId]
  );
  res.json(rows);
});

router.get("/employees/:id", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const id = Number(req.params.id);
  const rows = await all(
    `SELECT e.id, e.first_name, e.last_name, e.email, e.salary_base,
            e.department_id, e.position_id, e.manager_id
     FROM employees e WHERE e.tenant_id = ? AND e.id = ?`,
    [tenantId, id]
  );
  const row = rows[0];
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});

router.post("/employees", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const {
    first_name,
    last_name,
    email,
    department_id,
    position_id,
    manager_id,
    salary_base,
  } = req.body || {};

  if (!first_name || !last_name || !email) {
    return res.status(400).json({ error: "first_name, last_name, email are required" });
  }

  try {
    const info = await run(
      `INSERT INTO employees(tenant_id, first_name, last_name, email, department_id, position_id, manager_id, salary_base)
       VALUES (?,?,?,?,?,?,?,?)`,
      [tenantId, first_name, last_name, email, department_id || null, position_id || null, manager_id || null, salary_base || 0]
    );
    res.status(201).json({ id: Number(info.lastID) });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/employees/:id", async (req, res) => {
  const tenantId = (req as any).tenantId as number;
  const id = Number(req.params.id);
  const {
    first_name,
    last_name,
    email,
    department_id,
    position_id,
    manager_id,
    salary_base,
  } = req.body || {};

  const info = await run(
    `UPDATE employees SET
       first_name = COALESCE(?, first_name),
       last_name = COALESCE(?, last_name),
       email = COALESCE(?, email),
       department_id = COALESCE(?, department_id),
       position_id = COALESCE(?, position_id),
       manager_id = COALESCE(?, manager_id),
       salary_base = COALESCE(?, salary_base),
       updated_at = CURRENT_TIMESTAMP
     WHERE tenant_id = ? AND id = ?`,
    [first_name, last_name, email, department_id, position_id, manager_id, salary_base, tenantId, id]
  );
  if (!info.changes) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

export default router;
