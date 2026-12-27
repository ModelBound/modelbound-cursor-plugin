#!/usr/bin/env node
// Copies a skill or rule file to .modelbound/backups before the agent edits it.
// Runs on the preToolUse event, which sends JSON on stdin and expects a JSON answer. It never blocks an edit.
import fs from "node:fs";
import path from "node:path";

const isSkill = (p) => /(^|\/)(SKILL\.md|CLAUDE\.md|AGENTS\.md|\.cursorrules)$|(^|\/)(\.cursor\/rules|\.kiro\/skills|\.claude|skills)\/.*\.(md|mdc)$/i.test(p.replaceAll("\\", "/"));

if (process.env.MODELBOUND_DISABLE_BACKUP !== "1") {
  try {
    let text = "";
    for await (const chunk of process.stdin) text += chunk;
    const event = JSON.parse(text);
    const target = event.tool_input?.file_path ?? event.tool_input?.path ?? event.tool_input?.target_file;
    const root = event.workspace_roots?.[0] ?? event.cwd ?? process.cwd();
    const file = target && path.resolve(root, target);
    if (file && isSkill(file) && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      const dir = path.join(root, ".modelbound", "backups");
      fs.mkdirSync(dir, { recursive: true });
      const name = path.relative(root, file).replaceAll(/[\\/]/g, "__").replace(/^(\.\.__)+/, "");
      fs.copyFileSync(file, path.join(dir, `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-${name}`));
    }
  } catch { /* a failed backup must not stop the edit */ }
}
process.stdout.write(JSON.stringify({ permission: "allow" }));
