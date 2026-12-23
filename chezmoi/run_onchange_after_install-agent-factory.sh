#!/bin/bash
# The agent factory (packages/agent-factory of github.com/patrickab/gigachad-bot): published as a release under
# ~/.pi/agent/factory/releases. Pi loads `releases/current` as a package (dot_pi/agent/modify_settings.json) and the
# binaries in ~/.local/bin point into it. Only a promotion moves `current` (`bun run promote` in the package, or a
# gigachad landing that changes it); an existing release is left as it is.
set -euo pipefail

repo="$HOME/git/gigachad-bot"
if [[ ! -d "$repo/.git" ]]; then
    mkdir -p "$HOME/git"
    git clone https://github.com/patrickab/gigachad-bot "$repo"
fi
(cd "$repo" && "$HOME/.local/bin/mise" exec -- bun install --frozen-lockfile)
current="$HOME/.pi/agent/factory/releases/current"
if [[ ! -e "$current" ]]; then
    (cd "$repo" && "$HOME/.local/bin/mise" exec -- bun packages/agent-factory/src/release.ts promote "$repo")
fi
mkdir -p "$HOME/.local/bin"
ln -sfn "$current/src/cli.ts" "$HOME/.local/bin/factory"
ln -sfn "$current/src/mcp.ts" "$HOME/.local/bin/factory-mcp"
