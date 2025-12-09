import { Request, Response, NextFunction } from "express";

export function withTenant(req: Request, res: Response, next: NextFunction) {
  const header = req.header("x-tenant-id");
  const tenantId = header ? Number(header) : undefined;
  if (!tenantId || Number.isNaN(tenantId)) {
    return res.status(400).json({ error: "x-tenant-id header is required" });
  }
  (req as any).tenantId = tenantId;
  next();
}
