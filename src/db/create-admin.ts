import { existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, getPool } from "./index";
import { admins } from "./schema";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

async function createOrUpdateAdmin() {
  const email = (process.argv[2] ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.argv[3] ?? process.env.ADMIN_PASSWORD ?? "";
  const name = process.argv[4] ?? process.env.ADMIN_NAME ?? "D PRIME Admin";

  if (!email || !password || password.length < 8) {
    console.error(
      "Usage: pnpm admin:create <email> <password (min 8 chars)> [name]\nOr set ADMIN_EMAIL and ADMIN_PASSWORD in .env."
    );
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(admins)
      .set({ name, passwordHash, updatedAt: new Date() })
      .where(eq(admins.id, existing[0].id));
    console.log(`Updated existing admin password/details for ${email}`);
  } else {
    await db.insert(admins).values({
      email,
      name,
      passwordHash,
    });
    console.log(`Created new admin account: ${email}`);
  }
}

createOrUpdateAdmin()
  .catch((error) => {
    console.error("Failed to create admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getPool().end();
  });
