import express from "express";
import cors from "cors";
import { withTenant } from "./middleware/tenant";
import employeesRouter from "./routes/employees";
import leaveRouter from "./routes/leave";
import tenantsRouter from "./routes/tenants";
import { initSchema } from "./db";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/", (_req, res) => {
  res.status(200).json({ name: "HR SaaS API" });
});

app.use(tenantsRouter);
app.use(withTenant, employeesRouter);
app.use(withTenant, leaveRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
initSchema();
app.listen(port, () => {});
