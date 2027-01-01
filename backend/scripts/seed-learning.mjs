#!/usr/bin/env node

/**
 * seed-learning.mjs
 *
 * Writes the built-in Learn catalog (courses + learning tracks) into MongoDB.
 *
 * Usage:
 *   npm run seed:learning                 # add courses/paths whose slug is missing
 *   npm run seed:learning -- --overwrite  # DESTRUCTIVE: replace existing documents
 *   npm run seed:learning -- --sync-content  # update only course content fields
 *   npm run seed:learning -- --sync-content --dry-run  # print the changes, write nothing
 *   npm run seed:learning -- --sync-content --slug computing-fundamentals  # one course only
 *
 * The server also runs the same seed at boot, but only when the collections are
 * empty. This script is for adding content later, or for a local database.
 */

import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { connectMongoose, disconnectMongoose } from "../src/config/mongoose.mjs";
import { seedLearningContent } from "../src/seed/seedLearningContent.mjs";

const __scriptDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__scriptDir, "..", ".env") });
dotenv.config({ path: path.resolve(__scriptDir, "..", "..", ".env") });

const main = async () => {
  const args = process.argv.slice(2);
  const overwrite = args.includes("--overwrite");
  const syncContent = args.includes("--sync-content");
  const dryRun = args.includes("--dry-run");
  const slugArgIndex = args.findIndex((arg) => arg === "--slug" || arg.startsWith("--slug="));
  const slug =
    slugArgIndex === -1
      ? ""
      : args[slugArgIndex].startsWith("--slug=")
        ? args[slugArgIndex].slice("--slug=".length)
        : String(args[slugArgIndex + 1] || "");
  const mode = syncContent ? "sync-content" : "upsert-missing";

  if (!process.env.MONGODB_URI) {
    console.error("[seed-learning] FATAL: MONGODB_URI is not set. Point it at the database you want to seed.");
    process.exit(1);
  }
  if (overwrite) {
    console.warn("[seed-learning] --overwrite is on: existing course and track documents will be replaced.");
  }
  if (syncContent) {
    console.log("[seed-learning] --sync-content is on: only course content fields will be updated.");
  }
  if (dryRun) {
    console.log("[seed-learning] --dry-run is on: nothing will be written.");
  }
  if (slug) {
    console.log(`[seed-learning] --slug is on: only course "${slug}" is targeted.`);
  }

  try {
    await connectMongoose({ maxRetries: 1, exitOnFailure: false });
  } catch (error) {
    console.error(`[seed-learning] FATAL: could not connect to MongoDB. ${error?.message || error}`);
    process.exit(1);
  }

  const result = await seedLearningContent({ mode, overwrite, dryRun, slug });
  await disconnectMongoose();

  const failed = Number(result?.courses?.failed || 0) + Number(result?.paths?.failed || 0);
  console.log(`[seed-learning] done ${JSON.stringify(result)}`);
  if (result?.backupPath) {
    console.log(`[seed-learning] backup file: ${result.backupPath}`);
  }
  process.exit(failed > 0 || result?.validationFailed ? 1 : 0);
};

main().catch((error) => {
  console.error("[seed-learning] FATAL", error);
  process.exit(1);
});
