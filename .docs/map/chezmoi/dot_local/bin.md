# `chezmoi/dot_local/bin`

?

## Parent

- [`chezmoi/dot_local/`](../dot_local.md)

## Contents

| Name                                                                                      | Description |
| ----------------------------------------------------------------------------------------- | --- |
| [`executable_agent-browser-scoped`](bin/executable_agent-browser-scoped.md)               | agent-browser-scoped: agent-browser in its own systemd scope (Pi's plugin calls it via PI_AGENT_BROWSER_BIN) |
| [`executable_agent-proc`](bin/executable_agent-proc.md)                                   | agent-proc: observable tmux processes for agents, with output kept on disk The API behind pi's agent_terminal tool… |
| [`executable_agent-scope`](bin/executable_agent-scope.md)                                 | agent-scope &lt;cmd...>: run an agent so that when it exits, every process it left behind is killed. |
| [`executable_agent-subvol`](bin/executable_agent-subvol.md)                               | Package folders (`node_modules`) as btrfs subvolumes, so a worktree's copy is a snapshot and its removal is one call. |
| [`executable_agent-venv`](bin/executable_agent-venv.md)                                   | Gives a linked git worktree its own `.venv` layered on the primary checkout's venv (idempotent, under a second). |
| [`executable_agent-worktree`](bin/executable_agent-worktree.md)                           | Creates, lists and removes git worktrees that are ready to work in: branch, Python overlay venv, JS packages. |
| [`executable_chrome-flatpak-launcher`](bin/executable_chrome-flatpak-launcher.md)         | Thin single-token Exec target for com.google.Chrome.desktop below. /usr/share/omarchy/bin/omarchy-launch-browser… |
| [`executable_hypr-groupbar-flash.sh`](bin/executable_hypr-groupbar-flash.sh.md)           | Flash the hidden groupbar after cycling or joining a group. A token file debounces delayed hides during rapid presses. |
| [`executable_hypr-groupbar-theme-sync.sh`](bin/executable_hypr-groupbar-theme-sync.sh.md) | Keeps the Hyprland groupbar's colors matching the active Omarchy theme, so a grouped window's tab strip reads as a… |
| [`executable_hypr-smart-group.sh`](bin/executable_hypr-smart-group.sh.md)                 | SUPER+ALT+arrow: unify group join/eject on one key (Pop!_OS style). If the active window is grouped, eject it in the… |
| [`executable_pen-mouse-bridge.py`](bin/executable_pen-mouse-bridge.py.md)                 | ? |
