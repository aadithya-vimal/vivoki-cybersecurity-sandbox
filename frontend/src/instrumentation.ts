/**
 * Next.js Node runtime startup hook.
 * Better Auth's built-in SQLite/Kysely adapter exposes safe schema migrations.
 * Keeping this here means both local development and Docker startup initialise
 * the authentication schema without depending on a separate database server.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const [{ auth }, { getMigrations }] = await Promise.all([
    import("./lib/auth"),
    import("better-auth/db/migration"),
  ]);

  const migrations = await getMigrations(auth.options);
  await migrations.runMigrations();
}
