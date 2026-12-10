#!/bin/bash
# The agent factory (github.com/patrickab/agent-factory): a clone, published as a release under
# ~/.pi/agent/factory/releases. Pi loads `releases/current` as a package (dot_pi/agent/modify_settings.json) and the
# binaries in ~/.local/bin point into it. A landing or `bun src/release.ts <clone> <commit>` moves `current`; an
# existing release is left as it is.
set -euo pipefail

dir="$HOME/git/agent-factory"
if [[ ! -d "$dir/.git" ]]; then
    mkdir -p "$HOME/git"
    git clone https://github.com/patrickab/agent-factory "$dir"
fi
(cd "$dir" && "$HOME/.local/bin/mise" exec -- bun install --frozen-lockfile)
current="$HOME/.pi/agent/factory/releases/current"
if [[ ! -e "$current" ]]; then
    (cd "$dir" && "$HOME/.local/bin/mise" exec -- bun src/release.ts promote "$dir")
fi
mkdir -p "$HOME/.local/bin"
ln -sfn "$current/src/cli.ts" "$HOME/.local/bin/factory"
ln -sfn "$current/src/mcp.ts" "$HOME/.local/bin/factory-mcp"
