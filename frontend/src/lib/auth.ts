import "server-only";

import Database from "better-sqlite3";
import pg from "pg";
import { betterAuth } from "better-auth";
import fs from "node:fs";
import path from "node:path";

const isImageBuild = process.env.AUTH_BUILD_PHASE === "1";
const databasePath = process.env.AUTH_DB_PATH || path.join(process.cwd(), "data", "auth.sqlite");
if (!isImageBuild) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
}

const sqlite = process.env.AUTH_DATABASE_URL ? null : new Database(isImageBuild ? ":memory:" : databasePath);
if (sqlite) {
  sqlite.pragma("busy_timeout = 30000");
  if (!isImageBuild) {
    sqlite.pragma("journal_mode = WAL");
  }
  sqlite.pragma("foreign_keys = ON");
}

const postgres = process.env.AUTH_DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL, max: Number(process.env.AUTH_DB_POOL_SIZE || 5) })
  : null;
const authDatabase = postgres || sqlite;
if (!authDatabase) throw new Error("No Better Auth database connection is configured.");

const appUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || appUrl)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Next.js evaluates route modules while collecting build-time page data.
// The image builder sets AUTH_BUILD_PHASE=1 for that phase only. A temporary
// build-only secret lets the route be analysed without embedding the real
// runtime credential in the image. The runtime container does not inherit this
// flag and must receive BETTER_AUTH_SECRET from docker-compose/.env.
const authSecret =
  process.env.BETTER_AUTH_SECRET ||
  (isImageBuild
    ? "build-only-secret-not-for-runtime-32chars"
    : process.env.NODE_ENV === "production"
      ? undefined
      : "local-only-secret-replace-before-deployment-32chars");

if (!authSecret) {
  throw new Error("BETTER_AUTH_SECRET must be set in the runtime environment.");
}

export const auth = betterAuth({
  appName: "Vivoki Cybersecurity Sandbox",
  baseURL: appUrl,
  secret: authSecret,
  database: authDatabase,
  trustedOrigins,
  user: {
    deleteUser: {
      enabled: true,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
  },
  advanced: {
    cookiePrefix: "vivoki",
    useSecureCookies: appUrl.startsWith("https://"),
    defaultCookieAttributes: { sameSite: "lax", httpOnly: true, secure: appUrl.startsWith("https://") },
  },
});
