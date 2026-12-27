import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const project = mkdtempSync(path.join(os.tmpdir(), "modelbound cursor "));
const at = (...p) => path.join(project, ...p);
const install = () => spawnSync(process.execPath, [path.join(root, "scripts/install.mjs"), "install"], { cwd: project, encoding: "utf8" });
const hooks = () => JSON.parse(readFileSync(at(".cursor/hooks.json"), "utf8"));

test("installing adds the checks and keeps the project's own hooks", () => {
  mkdirSync(at(".cursor"), { recursive: true });
  writeFileSync(at(".cursor/hooks.json"), JSON.stringify({ version: 1, hooks: { stop: [{ command: "mine.sh" }] } }));
  for (let i = 0; i < 2; i++) assert.equal(install().status, 0);
  for (const c of ["mb-flight-check", "mb-profile", "mb-harness"]) assert.ok(existsSync(at(".cursor/commands", `${c}.md`)), c);
  assert.equal(hooks().hooks.stop[0].command, "mine.sh");
  assert.equal(hooks().hooks.preToolUse.length, 1);
});

test("the installed hook backs up a rule file before an edit, and nothing else", () => {
  mkdirSync(at(".cursor/rules"), { recursive: true });
  writeFileSync(at(".cursor/rules/a.mdc"), "original");
  writeFileSync(at("index.js"), "x");
  const [script] = hooks().hooks.preToolUse[0].command.split(" ").slice(1);
  for (const file of [at(".cursor/rules/a.mdc"), at("index.js"), at("missing.md")]) {
    const r = spawnSync(process.execPath, [script], { cwd: project, encoding: "utf8", input: JSON.stringify({ tool_name: "Write", tool_input: { file_path: file }, workspace_roots: [project] }) });
    assert.deepEqual(JSON.parse(r.stdout), { permission: "allow" });
  }
  const saved = readdirSync(at(".modelbound/backups"));
  assert.equal(saved.length, 1);
  assert.equal(readFileSync(at(".modelbound/backups", saved[0]), "utf8"), "original");
});

test("a broken event never stops an edit", () => {
  const r = spawnSync(process.execPath, [path.join(root, "scripts/pre-edit-backup.mjs")], { cwd: project, encoding: "utf8", input: "not json" });
  assert.deepEqual(JSON.parse(r.stdout), { permission: "allow" });
});

test("a commit that would empty a skill file is stopped", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "modelbound commit "));
  const git = (...args) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" });
  if (git("init", "-q").status !== 0) return test.skip("git can't create a repository here");
  mkdirSync(path.join(repo, "skills/a"), { recursive: true });
  const file = path.join(repo, "skills/a/SKILL.md");
  writeFileSync(file, "---\nname: a\n---\nRead the diff.\n");
  spawnSync(process.execPath, [path.join(root, "scripts/install.mjs")], { cwd: repo });
  git("add", ".");
  assert.equal(git("commit", "-qm", "good").status, 0);
  writeFileSync(file, "");
  git("add", ".");
  const r = git("commit", "-qm", "bad");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /file is empty/);
});
