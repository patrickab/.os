#!/bin/bash
# Makes Omarchy's bundled agent skills load on demand only (/skill:<name>)
# instead of being listed in every pi session's system prompt.
# The files are root-owned and Omarchy updates overwrite them, so this runs
# from setup-lite.sh and from the Omarchy post-update hook. Idempotent.
# Needs sudo; with SUDO_NONINTERACTIVE=1 it skips instead of prompting.

set -euo pipefail

SKILLS_DIR=/usr/share/omarchy/default/agents/skills
SKILLS=(omarchy diagnose-crash omarchy-app)

for s in "${SKILLS[@]}"; do
  f="$SKILLS_DIR/$s/SKILL.md"
  [[ -f "$f" ]] || continue
  grep -q '^disable-model-invocation:' "$f" && continue
  if [[ "${SUDO_NONINTERACTIVE:-}" == 1 ]]; then
    sudo -n sed -i '1a disable-model-invocation: true' "$f" 2>/dev/null \
      || echo "gate-omarchy-skills: sudo needs a password, run ~/.os/scripts/gate-omarchy-skills.sh" >&2
  else
    sudo sed -i '1a disable-model-invocation: true' "$f"
  fi
  echo "==> $s: on-demand only"
done
