import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";
import { DATABASE_URL } from "./databaseUrl";

// Next.js reloads modules in development. Keeping the client on globalThis avoids
// opening a new database connection on every reload.
const store = globalThis as unknown as { prisma?: PrismaClient };

export const db = (store.prisma ??= new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: DATABASE_URL }),
}));
