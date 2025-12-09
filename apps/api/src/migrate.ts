import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { exec } from "./db";

async function run() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const file = path.join(__dirname, "migrations", "001_init.sql");
  const sql = readFileSync(file, "utf8");
  await exec(sql);
  console.log("Migration applied: 001_init.sql");
  process.exit(0);
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
