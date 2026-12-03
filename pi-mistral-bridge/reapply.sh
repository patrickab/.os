#!/usr/bin/env bash
# Re-apply (or restore) all pi-mistral-bridge patches after a pi/vibe update.
# Usage: ./reapply.sh            -> re-apply patched versions
#        ./reapply.sh --restore  -> restore pristine originals
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PKG_DIST="$HOME/.pi/agent/npm/node_modules/@anierbeck/pi-mistral-bridge/dist/index.js"
VIBE_SP="$HOME/.local/share/uv/tools/mistral-vibe/lib/python3.14/site-packages"

if [ "${1:-}" = "--restore" ]; then
  cp -p "$HERE/backups/bridge-dist-index.js.orig" "$PKG_DIST"
  cp -p "$HERE/backups/models.json.orig" "$HOME/.pi/agent/models.json"
  cp -p "$HERE/backups/vibe-_runtime.py.orig" "$VIBE_SP/vibe/app_server/_runtime.py"
  cp -p "$HERE/backups/vibe-_host.py.orig" "$VIBE_SP/mistralai_vibe_local_harness/vibe/_host.py"
  cp -p "$HERE/backups/vibe-_storage.py.orig" "$VIBE_SP/mistralai_vibe_local_harness/vibe/_storage.py"
  cp -p "$HERE/backups/vibe-config.toml.orig" "$HOME/.vibe/config.toml"
  rm -f "$HOME/.vibe/agents/bridge.toml" "$HOME/.vibe/prompts/bridge.md" "$HOME/.pi/agent/mistral-bridge.json"
  echo "restored pristine files"
else
  cp -p "$HERE/patched/bridge-dist-index.js" "$PKG_DIST"
  cp -p "$HERE/patched/vibe-_runtime.py" "$VIBE_SP/vibe/app_server/_runtime.py"
  cp -p "$HERE/patched/vibe-_host.py" "$VIBE_SP/mistralai_vibe_local_harness/vibe/_host.py"
  cp -p "$HERE/patched/vibe-_storage.py" "$VIBE_SP/mistralai_vibe_local_harness/vibe/_storage.py"
  cp -p "$HERE/config/mistral-bridge.json" "$HOME/.pi/agent/mistral-bridge.json"
  cp -p "$HERE/config/models.json" "$HOME/.pi/agent/models.json"
  mkdir -p "$HOME/.vibe/agents" "$HOME/.vibe/prompts"
  cp -p "$HERE/config/bridge.toml" "$HOME/.vibe/agents/bridge.toml"
  cp -p "$HERE/config/bridge.md" "$HOME/.vibe/prompts/bridge.md"
  echo "re-applied patched files + config"
fi
