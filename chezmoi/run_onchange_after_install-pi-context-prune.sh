#!/bin/bash
# pi-context-prune, forked (github.com/patrickab/pi-context-prune): context_prune takes a summary the session model
# writes itself, so no summarizer model runs. Pi loads the clone ~/git/pi-context-prune as a local package
# (dot_pi/agent/modify_settings.json); this builds its dist/ and leaves only its runtime dependency in node_modules.
# Pi provides @earendil-works/* and typebox itself: a copy of them next to the extension makes Pi warn about
# duplicate modules, so the dev install is replaced after the build. Re-run it after changing the fork.
set -euo pipefail

dir="$HOME/git/pi-context-prune"
if [[ ! -d "$dir/.git" ]]; then
    mkdir -p "$HOME/git"
    git clone https://github.com/patrickab/pi-context-prune "$dir"
fi
cd "$dir"
npm install --no-audit --no-fund
npm run build
rm -rf node_modules
npm install --omit=dev --legacy-peer-deps --no-audit --no-fund
