// db.js
// ============================================================================
// This file creates ONE shared Prisma client instance that every part of our
// server uses. By keeping it in its own file, we make sure we never create
// multiple connections to the database by accident.
// ============================================================================

// Prisma generates the client code in the `generated` folder.
import { PrismaClient } from "./generated/prisma/client.ts";
// Prisma 7 needs a "driver adapter" to connect to the database.
// `better-sqlite3` is a beginner-friendly library that reads/writes SQLite files.
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Load environment variables (DATABASE_URL, PORT, etc.) from the .env file.
import "dotenv/config";

// Read the SQLite file path from .env (falls back to ./dev.db if not set).
// For SQLite we only need a file path - no server, username or password.
const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";

// Create the adapter that tells Prisma HOW to connect to SQLite.
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });

// Create the Prisma client and export it.
// `export default` lets other files write:  import prisma from "./db.js";
export default new PrismaClient({ adapter });