import fs from "node:fs";
import path from "node:path";
import { scanSecrets } from "./scan-secrets.mjs";

const root = process.cwd();
const migrationsDir = path.join(root, "supabase", "migrations");
const functionsDir = path.join(root, "supabase", "functions");
const configPath = path.join(root, "supabase", "config.toml");

const userTables = [
  "profiles",
  "habits",
  "workouts",
  "food_logs",
  "weight_logs",
  "reminders",
  "reflections",
  "check_ins",
  "favorite_foods",
];

const readAllMigrations = () =>
  fs.readdirSync(migrationsDir).map((file) => fs.readFileSync(path.join(migrationsDir, file), "utf8")).join("\n");

const fail = (message) => {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
};

const pass = (message) => {
  console.log(`PASS: ${message}`);
};

const run = () => {
  const sql = readAllMigrations();

  userTables.forEach((table) => {
    const rlsPattern = new RegExp(`ALTER TABLE\\s+public\\.${table}\\s+ENABLE ROW LEVEL SECURITY`, "i");
    if (!rlsPattern.test(sql)) {
      fail(`RLS missing for table ${table}`);
    }
  });

  const permissivePatterns = [/USING\s*\(\s*true\s*\)/i, /WITH CHECK\s*\(\s*true\s*\)/i, /TO\s+public/i];
  if (permissivePatterns.some((pattern) => pattern.test(sql))) {
    fail("Permissive policy detected (public access or USING/WITH CHECK true)");
  } else {
    pass("No permissive policies detected");
  }

  userTables.forEach((table) => {
    const triggerPattern = new RegExp(
      `CREATE TRIGGER\\s+set_owner_${table}\\s+BEFORE\\s+INSERT\\s+OR\\s+UPDATE\\s+ON\\s+public\\.${table}`,
      "i"
    );
    if (!triggerPattern.test(sql)) {
      fail(`Ownership trigger missing for table ${table}`);
    }
  });

  const secrets = scanSecrets();
  if (secrets.length > 0) {
    fail("Secret scan failed");
  } else {
    pass("Secret scan clean");
  }

  const configText = fs.existsSync(configPath) ? fs.readFileSync(configPath, "utf8") : "";
  if (/verify_jwt\s*=\s*false/i.test(configText)) {
    fail("Edge Functions configured with verify_jwt = false");
  } else {
    pass("Edge Functions verify_jwt enabled");
  }

  const functionDirs = fs
    .readdirSync(functionsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "_shared")
    .map((entry) => entry.name);

  functionDirs.forEach((fn) => {
    const fnPath = path.join(functionsDir, fn, "index.ts");
    if (!fs.existsSync(fnPath)) {
      fail(`Edge Function missing index.ts: ${fn}`);
      return;
    }
    const content = fs.readFileSync(fnPath, "utf8");
    if (!content.includes("requireAuth")) {
      fail(`Edge Function missing requireAuth: ${fn}`);
    }
    if (!content.includes("rateLimit")) {
      fail(`Edge Function missing rateLimit: ${fn}`);
    }
  });

  if (!process.exitCode) {
    pass("Security gate checks passed");
  }
};

run();
