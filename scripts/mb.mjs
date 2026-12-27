#!/usr/bin/env node
// Runs the ModelBound command line tool for the slash commands.
// Set MODELBOUND_CLI_VERSION to use a specific version. An API key is only needed for platform commands.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const env = { ...process.env };
const read = (file) => { try { return fs.readFileSync(file, "utf8"); } catch { return ""; } };
env.MODELBOUND_API_KEY ||= read(path.join(process.cwd(), ".env")).match(/^\s*MODELBOUND_API_KEY\s*=\s*["']?([^"'\r\n]+?)["']?\s*$/m)?.[1] ?? "";
if (!env.MODELBOUND_API_KEY) delete env.MODELBOUND_API_KEY;

// npx is a .cmd file on Windows, which only runs through a shell, so quote every argument there.
const windows = process.platform === "win32";
const quote = (a) => `"${a.replaceAll('"', '\\"')}"`;
const args = ["-y", `modelbound@${process.env.MODELBOUND_CLI_VERSION || "latest"}`, ...process.argv.slice(2)];
const result = spawnSync("npx", windows ? args.map(quote) : args, { stdio: "inherit", env, shell: windows });
if (result.error) console.error(`Couldn't start npx: ${result.error.message}`);
process.exit(result.status ?? 1);
