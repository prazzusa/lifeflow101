import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".cursor",
  ".github",
  ".vscode",
  "coverage",
]);

const SECRET_PATTERNS = [
  {
    name: "supabase_service_role_key",
    regex: /supabase_service_role_key\s*[:=]\s*["'][^"']{20,}["']/i,
  },
  {
    name: "service_role",
    regex: /service_role\s*[:=]\s*["'][^"']{20,}["']/i,
  },
  { name: "jwt_private_key", regex: /-----BEGIN (RSA|EC|PRIVATE) KEY-----/ },
  { name: "aws_access_key_id", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "google_api_key", regex: /AIza[0-9A-Za-z_-]{35}/ },
];

const shouldSkip = (filePath) => {
  const parts = filePath.split(path.sep);
  return parts.some((part) => IGNORE_DIRS.has(part));
};

const scanFile = (filePath) => {
  const content = fs.readFileSync(filePath, "utf8");
  return SECRET_PATTERNS.flatMap((pattern) =>
    pattern.regex.test(content) ? [{ file: filePath, pattern: pattern.name }] : []
  );
};

const walk = (dir, matches = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (shouldSkip(fullPath)) continue;
    if (entry.isDirectory()) {
      walk(fullPath, matches);
    } else {
      try {
        matches.push(...scanFile(fullPath));
      } catch {
        // ignore unreadable files
      }
    }
  }
  return matches;
};

export const scanSecrets = (rootDir = process.cwd()) => {
  const matches = walk(rootDir);
  return matches;
};

const matches = scanSecrets();

if (matches.length === 0) {
  console.log("PASS: No secrets detected.");
  process.exit(0);
}

console.error("FAIL: Potential secrets detected:");
matches.forEach((match) => {
  console.error(`- ${match.pattern} in ${match.file}`);
});
process.exit(1);
