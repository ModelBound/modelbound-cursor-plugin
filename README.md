# ModelBound for Cursor

Check agent skills and rules before the agent follows them. Free and open source. Works in Cursor, which is now called Grok Build.

## Install

In your project folder:

```bash
npx modelbound-cursor-plugin@latest install
```

Then reload the editor. Needs Node 20 or later. Running it again updates the plugin and keeps your own hooks.

## Works with no account

| Command | What it does |
|---|---|
| `/mb-flight-check [path]` | Find unsafe commands, leaked keys, hidden instructions and endless retries. |
| `/mb-profile [folder]` | List every skill and rule by size, with its problems. |
| `/mb-harness <file>` | Is this skill safe to run while nobody is watching? |
| `/mb-lint`, `/mb-validate` | Check one file's format. |
| `/mb-new`, `/mb-init` | Start a skill, or set limits for how much a task may change. |

The plugin also protects your work automatically:

- **Backups.** A skill or rule file is copied to `.modelbound/backups/` before the agent edits it. Turn off with `MODELBOUND_DISABLE_BACKUP=1`.
- **Commits.** A commit that would empty a skill file or remove its header is stopped. Skip it once with `git commit --no-verify`.

## With the ModelBound platform

Sync, tests, versions and live runs use the hosted [ModelBound platform](https://modelbound.co/platform), a separate paid product. Sign in with `/mb-login`, or set `MODELBOUND_API_KEY`.

| Command | What it does |
|---|---|
| `/mb-sync` | Send a skill to your library. |
| `/mb-optimize <file or skill>` | Suggest a shorter version. |
| `/mb-pipeline`, `/mb-test`, `/mb-benchmark` | Run a skill's checks and tests. |
| `/mb-versions`, `/mb-diff`, `/mb-restore` | Work with earlier versions. |
| `/mb-report`, `/mb-reliability`, `/mb-trace` | Record how a skill did in real work. |

## Contribute

```bash
npm test
```

The tests install the plugin into an empty project and run its hooks. Checks themselves live in [modelbound-cli](https://github.com/ModelBound/modelbound-cli).

## License

MIT
