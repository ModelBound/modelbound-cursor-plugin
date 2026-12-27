#!/usr/bin/env node
/** Validate modelbound-cursor-plugin structure, commands, and hook smoke tests. */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const smoke = process.argv.includes("--smoke");

let failed = 0;
function ok(msg) {
  console.log(`✓ ${msg}`);
}
function bad(msg) {
  console.error(`✗ ${msg}`);
  failed++;
}

const cursorCmd = path.join(root, ".cursor/commands");
const required = [
  ".cursor-plugin/plugin.json",
  "hooks/hooks.json",
  "scripts/mb.mjs",
  "scripts/install.mjs",
  "README.md",
];

for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) bad(`missing ${rel}`);
  else ok(rel);
}

if (!fs.existsSync(cursorCmd)) {
  bad("missing .cursor/commands");
} else {
  const mbCommands = fs.readdirSync(cursorCmd).filter((f) => f.startsWith("mb-") && f.endsWith(".md"));
  if (mbCommands.length < 20) bad(`expected many mb-*.md commands, found ${mbCommands.length}`);
  else ok(`${mbCommands.length} mb-* slash command files`);

  for (const name of [
    "mb-flight-check.md",
    "mb-profile.md",
    "mb-report.md",
    "mb-reliability.md",
    "mb-harness.md",
    "mb-trace.md",
    "mb-health.md",
    "mb-init.md",
    "mb-new.md",
    "mb-checks.md",
  ]) {
    if (!fs.existsSync(path.join(cursorCmd, name))) bad(`missing .cursor/commands/${name}`);
    else ok(`.cursor/commands/${name}`);
  }
}

const hooks = JSON.parse(fs.readFileSync(path.join(root, "hooks/hooks.json"), "utf8"));
// Events the editor sends, from cursor.com/docs/hooks. An unknown name is silently never run.
const EVENTS = ["sessionStart", "sessionEnd", "preToolUse", "postToolUse", "beforeShellExecution", "afterFileEdit", "beforeReadFile", "stop"];
if (hooks.version !== 1 || !hooks.hooks?.preToolUse?.length) bad("hooks.json needs version 1 and a preToolUse hook");
else ok("hooks.json format");
for (const event of Object.keys(hooks.hooks ?? {})) if (!EVENTS.includes(event)) bad(`unknown hook event ${event}`);

if (smoke) {
  const mbHelp = spawnSync(process.execPath, [path.join(root, "scripts/mb.mjs"), "--help"], {
    encoding: "utf8",
    env: { ...process.env, PATH: process.env.PATH },
  });
  if (mbHelp.status !== 0 && !`${mbHelp.stdout}${mbHelp.stderr}`.includes("Usage")) {
    bad("mb.mjs --help (needs modelbound CLI on PATH or npx)");
  } else {
    ok("mb.mjs launcher runs");
  }
}

if (failed) process.exit(1);
console.log("\nPlugin validation passed.");
