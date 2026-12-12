# Pi module

Pi config deployed by chezmoi to `~/.pi/agent`. Pi itself is installed by mise (`dot_config/mise/conf.d/agents.toml`).

## Layout

```text
chezmoi/
  dot_pi/agent/modify_settings.json                 pi packages (`packages`), installed by pi itself
  run_onchange_after_reconcile-pi-packages.sh.tmpl  reconcile now + the pix-models patch
  dot_config/mise/conf.d/agents.toml                pi itself and the agent-browser CLI, as mise tools
  run_onchange_after_install-omp-ui.sh.tmpl   npm install for extensions/omp-ui
  dot_pi/agent/
    modify_settings.json        theme, UI keys, defaultTools: ["+codemode"]
    modify_web-search.json      brave, then exa
    modify_models-picker.json   hidden providers in /models
    themes/                     oh-lucy-evening-custom
    agents/reviewer.md          overrides the pi-subagents builtin `reviewer`: adds `bash`, read/check only by prompt rule
    extensions/
      minimal-ui.ts       prompt + status line
      omp-ui/             omp Markdown and tool cards
      chips.ts            paste chips (image, text, video)
      models-picker.ts    /models with provider pane
      context-usage/      /context: exact chars per context part; `context_usage` event for gigachad (README)
      video-paste.ts      video → 8 scene frames (needs ffmpeg)
      worktree.ts         /worktree
  dot_omp/private_agent/themes/   omp theme, also read by omp-ui
scripts/pix-models-newest-first.patch   applied to pix-models by run_onchange_after_reconcile-pi-packages
```

## Setup

`./setup.sh` or `chezmoi apply`. Then once per machine:

- `pi auth login anthropic` (credentials stay out of the repo)
- `BRAVE_API_KEY` comes from `~/.secrets`

## Packages

| Package | Provides |
|---|---|
| `pi-subagents` | subagent delegation |
| `pi-intercom` | messages between pi sessions |
| `pi-interactive-shell` | PTY sessions for interactive/long commands |
| `pi-web-access` | `web_search`, `fetch_content` |
| `pi-agent-browser-native` | `agent_browser` tools |
| `@xynogen/pix-models` | source only, used by `models-picker.ts` |
| `pi-context-prune` (fork, `git:github.com/patrickab/pi-context-prune`) | `context_prune` with the session model's own summary, `context_tree_query` |

## Own extensions

Add a new one to the `$packages` list in `dot_pi/agent/modify_settings.json`:

| Kind | Source in the list | Edit in | Goes live |
|---|---|---|---|
| Own repo or fork | `git:github.com/<owner>/<repo>` | `~/git/<repo>` | push, then `pi update --extensions` and `/reload` |
| Small, kept in this repo | file or folder under `dot_pi/agent/extensions/` (no list entry) | here | `chezmoi apply`, then `/reload` |
| Third-party | `npm:<name>` | — | `pi update --extensions` |

- Pi runs TypeScript directly: a `git:` package needs `pi.extensions` pointing at its `.ts` entry, no build step.
- A plain Pi start does not update an installed `git:` package: `pi update --extensions` does (also run by
  `run_onchange_after_reconcile-pi-packages.sh` when the list changes).
- Try a change before pushing: `pi -ne -e ~/git/<repo>`. Without `-ne` the installed copy loads too and Pi refuses
  the duplicate tool names.
- Factory agents load their own list (`agents.extensions` in `~/.pi/agent/factory/agents.yaml`, not managed here):
  name a `git:` package there by Pi's checkout, `~/.pi/agent/git/github.com/<owner>/<repo>`.

## factory

The agent factory is its own repository: [`agent-factory`](https://github.com/patrickab/agent-factory) (core, `factory`
CLI, `factory-mcp`, Pi extension). It runs a coding task on its own in a Pi session: code, gates, review, merge queue.

- **Installed by** `run_onchange_after_install-agent-factory.sh`: clones it to `~/git/agent-factory`, the one checkout,
  publishes the first release under `~/.pi/agent/factory/releases` and links `factory` and `factory-mcp` into
  `~/.local/bin`. What runs is the release `current`: `bun run promote` in the checkout moves it, `bun run rollback`
  returns to the one before.
- **Loaded by Pi** as a package: the `releases/current` line in `agent/modify_settings.json`.
- **Used by** the `factory` skill and gigachad-bot's factory board
  ([`.docs/agent-factory.md`](https://github.com/patrickab/gigachad-bot/blob/master/.docs/agent-factory.md)).

## omp-ui

Renders assistant Markdown and the `bash`, `read`, `write`, `grep`, `find` cards with omp's `@oh-my-pi/pi-tui`. Display only; on render error it falls back to pi's row. Needs the omp theme file.

- Add a tool: map it in `OMP_TOOL_RENDERERS`, adapt args/results like `toOmpArgs` / `toOmpResult`.
- Update omp: bump the version in `package.json`, check every mapped card.

## Rules

- **One owner per tool/component.** editor → `minimal-ui.ts`, cards → omp-ui.
- **Use `modify_*` for files pi writes** so chezmoi pins keys without prompting.
- **Edit the source, never `~/.pi`.** `chezmoi-watch` fails when targets diverge.
- **Removing:** `pi remove` leaves the package in `~/.pi/agent/npm`; chezmoi never deletes removed targets.
- **Restart pi** after changes; `/reload` may keep old code.
