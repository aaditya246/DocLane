import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

/** Tests get their own empty database, built from the real migrations. */
export default function setup() {
  rmSync("test.db", { force: true });
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "pipe",
  });
  return () => rmSync("test.db", { force: true });
}
