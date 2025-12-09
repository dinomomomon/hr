import { Router } from "express";
import { all, run } from "../db";

const router = Router();

router.get("/tenants", async (_req, res) => {
  const rows = await all(`SELECT id, name, created_at FROM tenants ORDER BY id DESC`);
  res.json(rows);
});

router.post("/tenants", async (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: "name is required" });
  const info = await run(`INSERT INTO tenants(name) VALUES (?)`, [name]);
  res.status(201).json({ id: Number(info.lastID) });
});

export default router;
