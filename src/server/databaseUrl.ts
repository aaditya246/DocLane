// Works with no .env file, so a fresh clone runs straight away. Tests override it.
export const DATABASE_URL = process.env.DATABASE_URL ?? "file:./papertrail.db";
