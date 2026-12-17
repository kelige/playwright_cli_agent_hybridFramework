#!/usr/bin/env node
/**
 * Applies the checked-in platform endpoints on top of the CI `.env`.
 *
 * The Jenkins credential holds the platform admin email/password, but its URL
 * fields can go stale when the platform host changes. `ci-platform.env` carries
 * only the current non-secret endpoints and overrides those keys in `.env`.
 *
 * Usage:
 *   node scripts/ci-apply-platform.mjs
 *   node scripts/ci-apply-platform.mjs --env=.env.ci --file=ci-platform.env
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const argOf = (name, fallback) =>
  args.find((argument) => argument.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? fallback;

const envPath = path.resolve(process.cwd(), argOf("env", ".env"));
const overridePath = path.resolve(process.cwd(), argOf("file", "ci-platform.env"));

if (!fs.existsSync(envPath)) {
  console.error(`✖ ${envPath} not found. Seed .env from the Jenkins credential first.`);
  process.exit(1);
}

if (!fs.existsSync(overridePath)) {
  console.log(`✔ No ${path.basename(overridePath)} override; keeping .env platform values.`);
  process.exit(0);
}

const overrides = fs
  .readFileSync(overridePath, "utf-8")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => {
    const index = line.indexOf("=");
    return index === -1 ? null : { key: line.slice(0, index).trim(), value: line.slice(index + 1).trim() };
  })
  .filter(Boolean);

const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
const updated = [];

for (const { key, value } of overrides) {
  const index = lines.findIndex((line) => line.split("=")[0]?.trim() === key);
  if (index >= 0) {
    lines[index] = `${key}=${value}`;
  } else {
    lines.push(`${key}=${value}`);
  }
  updated.push(key);
}

fs.writeFileSync(envPath, lines.join("\n"));
console.log(`✔ Applied platform override(s): ${updated.join(", ")} (${path.basename(overridePath)}).`);
