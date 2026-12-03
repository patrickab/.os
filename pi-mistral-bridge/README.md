# pi-mistral-bridge setup — persistence & patches

Architecture: Pi owns the agent loop, conversation and ALL tool execution.
`vibe-acp` (spawned by the `@anierbeck/pi-mistral-bridge` Pi extension) is only
the inference pipe for Mistral models (`mistral-bridge/<model-id>`). Pi's tools
reach the model as MCP tools `tools.mcp_pi.pi__*`; Vibe's builtins are denied.

## Layout

- `config/` — live config files (also deployed via chezmoi, see below)
  - `mistral-bridge.json` → `~/.pi/agent/mistral-bridge.json`
    (`startupDiscoveryTimeoutMs: 30000`, `toolPreTimeoutMs: 86400000`)
  - `bridge.toml` → `~/.vibe/agents/bridge.toml` (chezmoi: `chezmoi/dot_vibe/agents/bridge.toml`)
  - `bridge.md` → `~/.vibe/prompts/bridge.md` (chezmoi: `chezmoi/dot_vibe/prompts/bridge.md`)
- `backups/` — pristine originals of every patched file (restore = copy back)
- `patched/` — current patched versions (reapply = copy over)
- `reapply.sh` — re-applies all patches after a `pi update` / vibe upgrade

## What is patched and why

### Bridge dist (`~/.pi/agent/npm/node_modules/@anierbeck/pi-mistral-bridge/dist/index.js`)
1. `PROVIDER_ENABLED_BUILTIN_TOOLS = []` — was `["read_file"]`; now Vibe executes NO
   builtin, all tools (incl. reads) run in Pi.
2. History preamble steering: tools only exist as `pi__<tool>`; plain names denied.
3. `buildProviderProcessEnv`: injects `VIBE_DEFAULT_AGENT=bridge`,
   `VIBE_INCLUDE_PROJECT_CONTEXT=false`, `VIBE_INCLUDE_COMMIT_SIGNATURE=false`
   into provider-mode children only → the 1-char core prompt applies ONLY to
   bridge instances; normal Vibe sessions are untouched.
4. Startup await is skipped unless a `mistral-bridge/` model is in argv →
   normal Pi sessions never wait on ACP discovery.
5. `<tools>` block + prose rules in Pi's forwarded system prompt rewritten to
   `pi__`-prefixed names → model never tries denied builtins first.
6. `toUsage`: `input = max(0, promptTokens - cachedTokens)` → faithful token
   counts (Vibe's promptTokens includes the cached portion).
7. `VIBE_TURN_BUDGET_MS = 864e5` (24h) → unlocks `toolPreTimeoutMs` > 60s.

### Installed Vibe package (`~/.local/share/uv/tools/mistral-vibe/...`)
`max_elapsed_ms` 60s → 86_400_000 (24h, effectively off) in:
- `vibe/app_server/_runtime.py` (line ~2359)
- `mistralai_vibe_local_harness/vibe/_host.py` (line ~7080, the ACP path)
- `mistralai_vibe_local_harness/vibe/_storage.py` (`_PROGRAM_TIME_LIMIT_DEFAULTS`)

### Vibe-side minimal prompt (bridge instances only)
- `~/.vibe/agents/bridge.toml` + `~/.vibe/prompts/bridge.md` (content: `-`)
- selected only for bridge children via the env vars in patch 3.
- `~/.vibe/config.toml` is UNCHANGED (original kept at `backups/vibe-config.toml.orig`).

## Verified behavior
- `pi__bash`/`pi__read`/`pi__write`/`pi__hashline_edit` execute in Pi; results
  return to the model; builtins denied before execution (`tool_denied`).
- Bridge session `core_system_instructions` = `-` (1 char); normal sessions stock.
- Normal Pi startup: no ACP wait (measured ~4.5s to model-resolution).
- `sleep 75` via `pi__bash` returns output (60s cap gone; now 24h).
- Pi session usage: `input=13116, cacheRead=1728` vs Vibe raw `promptTokens=14844`.

## Restore
Copy everything from `backups/` back over the live files, or run
`./reapply.sh --restore`.

## Project dirs (e.g. ~/git/gigachad-bot)

The bridge is installed globally (`~/.pi/agent/settings.json` packages), so it is
available in EVERY project — verified in ~/git/gigachad-bot: `pi --list-models`
shows all 4 `mistral-bridge/*` models and one-shots work there.
Do NOT add `npm:@anierbeck/pi-mistral-bridge` to a project's own `.pi/settings.json`
packages: that installs a SEPARATE UNPATCHED copy under `<project>/.pi/npm/...`
which then rejects `toolPreTimeoutMs > 60000` from the global mistral-bridge.json
and fails to load. Keep project `.pi/settings.json` as-is
(see `config/gigachad-bot-settings.example.json`).
In the TUI model selector the `mistral-bridge` models appear a few seconds after
start (background discovery; startup is intentionally not blocked).

## Catalog cache (2026-12-03, commit e46aba7)
The bridge now persists the discovered model list to
`~/.pi/agent/mistral-bridge-catalog-cache.json` on every successful discovery and
registers it synchronously at startup (`loadCatalogCache` → `applyDiscovered` in
`registerProviderWithStartup`). Effect: `mistral-bridge/*` models are visible in
Ctrl+P immediately in every project (incl. gigachad-bot), while live discovery still
refreshes the list in the background. Startup is NOT blocked (cache read is
synchronous and best-effort; no await added). Verified: `pi -p` in gigachad-bot with
project default mistral-bridge/mistral-large-4-0 succeeds without `--model`.

## Honest usage reporting (2026-12-03)
Vibe/Mistral re-report the entire prompt as `cachedTokens` on every repeat request
(cacheRead climbing 66k→363k while real content was ~30k tokens), and Pi computes
contextTokens = input + cacheRead + output, so auto-compaction fired at ~400k after
a handful of tool calls. Fix: `streamSimple` now estimates prompt tokens from the
actual messages (chars/4) into `lastPromptTokensEst`, and `mapUsageUpdate` reports
`input = est, cacheRead = 0, total = est + completion`. Compaction now tracks real
content size. Verified: fresh gigachad-bot session records
`input=15622, cacheRead=0, total=15645` (previously cacheRead alone hit 363k).

## Static model entry (2026-12-03)
`~/.pi/agent/models.json` now declares the `mistral-bridge` provider statically with
all 4 models (baseUrl `vibe-acp`, api `pi-mistral-bridge-acp`, dummy key), so static
catalog consumers (e.g. the Vibe app's "Pi" provider import) can list them. Inside Pi
the runtime `registerProvider` from the bridge still wins; verified both
`pi -p --model mistral-bridge/zai-glm-5-3` and project-default `pi -p` still work in
gigachad-bot after adding the entry.

## Reverted: static models.json entry (2026-12-03)
A static `mistral-bridge` provider in models.json made the models *selectable* in the
Vibe app's Providers/Models screen, but selecting one there fails with "Missing API
key for mistral provider" — the Vibe app calls it as a plain Mistral model and the
bridge only intercepts inside a Pi process. Reverted; bridge models are selectable
and working only in Pi's own selector (Ctrl+P), instantly via the catalog cache.
