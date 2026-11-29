#!/usr/bin/env bash
# Disable Omarchy's agents bar plugin: its usage collectors grep every agent session file and stall the machine.
# shell.json is machine-local (.chezmoiignore), so the plugin is switched off through the CLI.
set -euo pipefail

command -v omarchy >/dev/null || exit 0
is_agents_plugin_enabled() { omarchy plugin list 2>/dev/null | grep -Eq '^omarchy\.agents +enabled'; }
if is_agents_plugin_enabled; then omarchy plugin disable omarchy.agents; fi
