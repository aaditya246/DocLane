import type { NextConfig } from "next";

const config: NextConfig = {
  // The Prisma adapter loads a native SQLite module, which can't be bundled.
  serverExternalPackages: ["@prisma/adapter-better-sqlite3", "better-sqlite3"],
  devIndicators: false,

};

export default config;
