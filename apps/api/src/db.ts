import sqlite3 from "sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const sqlite = sqlite3.verbose();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(process.cwd(), "apps", "api", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "database.sqlite");

export const db = new sqlite.Database(dbPath);

export function all(sql: string, params: any[] = []) {
  return new Promise<any[]>((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

export function run(sql: string, params: any[] = []) {
  return new Promise<{ lastID: number; changes: number }>((resolve, reject) => {
    db.run(sql, params, function (this: any, err: any) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID as number, changes: this.changes as number });
    });
  });
}

export function get(sql: string, params: any[] = []) {
  return new Promise<any>((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function exec(sql: string) {
  return new Promise<void>((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

export async function initSchema() {
  const file = path.join(__dirname, "migrations", "001_init.sql");
  const sql = fs.readFileSync(file, "utf8");
  await exec(sql);
}
