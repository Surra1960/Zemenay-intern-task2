import { getDirectDatabaseUrl } from "./config.js";
import { runMigrations } from "./db.js";

async function main() {
  const url = getDirectDatabaseUrl();
  if (!url) {
    console.error(
      "Missing DATABASE_URL (or DATABASE_URL_UNPOOLED / POSTGRES_URL). Configure it in .env or Vercel environment variables before running migrations."
    );
    process.exit(1);
  }

  await runMigrations({ direct: true });
  console.log("PostgreSQL schema migration (001_init.sql) applied successfully.");
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
