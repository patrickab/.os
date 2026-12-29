# `scripts`

?

## Parent

- [`.`](../module-map.md)

## Contents

| Name                                                                                  | Description |
| ------------------------------------------------------------------------------------- | --- |
| [`chezmoi-watch-apply.sh`](scripts/chezmoi-watch-apply.sh.md)                         | Applies chezmoi when the source tree changes, and keeps the watch list covering the whole tree. |
| [`gate-omarchy-skills.sh`](scripts/gate-omarchy-skills.sh.md)                         | Makes Omarchy's bundled agent skills load on demand only (/skill:&lt;name>) instead of being listed in every pi session's… |
| [`git-worktree.sh`](scripts/git-worktree.sh.md)                                       | Prints the selected worktree. The worktree shell function performs the cd. |
| [`manage-agent-configs.sh`](scripts/manage-agent-configs.sh.md)                       | Interactive TUI for managing agent configs. Canonical source: chezmoi/dot_agents/ — edit here, then sync to all tools. |
| [`meeting-transcribe.py`](scripts/meeting-transcribe.py.md)                           | Transcribe a meeting recording with speaker turns, runs on the GPU box. |
| [`nextcloud-sync.exclude`](scripts/nextcloud-sync.exclude.md)                         | ? |
| [`nextcloud-sync.sh`](scripts/nextcloud-sync.sh.md)                                   | Set up and run a bidirectional Nextcloud sync with nextcloudcmd. |
| [`pix-models-newest-first.patch`](scripts/pix-models-newest-first.patch.md)           | ? |
| [`record.sh`](scripts/record.sh.md)                                                   | Record a meeting (mic + system audio), transcript with speaker turns from WhisperX on the GPU box Usage: record.sh… |
| [`setup-cc-clip.sh`](scripts/setup-cc-clip.sh.md)                                     | cc-clip setup: paste images from the local clipboard into remote AI coding agents (Claude Code, opencode, Codex) over… |
| [`setup-eduroam.sh`](scripts/setup-eduroam.sh.md)                                     | ? |
| [`setup-obsidian-opacity-hyprland.sh`](scripts/setup-obsidian-opacity-hyprland.sh.md) | setup-obsidian-opacity-hyprland.sh Sets up the Obsidian-side CSS snippet for glassy transparency on Hyprland (Omarchy).… |
| [`setup-pi.sh`](scripts/setup-pi.sh.md)                                               | ? |
| [`setup-repomix.sh`](scripts/setup-repomix.sh.md)                                     | One-shot bootstrap of the Repomix-driven context pipeline for a repo. |
| [`setup-ssh-key.sh`](scripts/setup-ssh-key.sh.md)                                     | Installs one embedded SSH key and configures a persistent user ssh-agent. Intended for systemd-based Arch, Debian,… |
| [`setup-ssh-permissions.sh`](scripts/setup-ssh-permissions.sh.md)                     | ? |
| [`setup-ssh.sh`](scripts/setup-ssh.sh.md)                                             | One entry point for the full remote-SSH dev stack across two machines. Role is chosen explicitly by flag — no hostname… |
| [`setup-surface-linux.sh`](scripts/setup-surface-linux.sh.md)                         | Linux Surface setup for Omarchy (Arch) and Debian/Ubuntu Run as normal user (sudo will be prompted as needed) |
| [`setup-tailscale.sh`](scripts/setup-tailscale.sh.md)                                 | Tailscale setup for any Linux distro (uses official universal installer). Run as normal user; sudo will be prompted as… |
| [`setup-voxtype.sh`](scripts/setup-voxtype.sh.md)                                     | Set up voxtype on this machine, transcribing either locally or on a GPU box. |
| [`setup-whisperx.sh`](scripts/setup-whisperx.sh.md)                                   | Meeting transcription with speaker turns on the GPU box, used by scripts/record.sh |
| [`setup-wsl-fonts.sh`](scripts/setup-wsl-fonts.sh.md)                                 | WSL only: make the JetBrainsMono Nerd Font (installed on the Linux side via Homebrew) available to Windows Terminal,… |
| [`setup-wsl-kitty.sh`](scripts/setup-wsl-kitty.sh.md)                                 | WSL only: launch WSL straight into kitty (via WSLg) instead of Windows Terminal. |
| [`setup-wsl-tailscale.sh`](scripts/setup-wsl-tailscale.sh.md)                         | WSL: install Tailscale and enable tailscaled via systemd (wsl.conf has systemd=true), so the daemon starts on every WSL… |
| [`setup-zen.sh`](scripts/setup-zen.sh.md)                                             | Opt-in Zen browser setup: install Zen, make it the default browser, and disable Local Network Access blocking (lets… |
| [`sync-agent-configs.sh`](scripts/sync-agent-configs.sh.md)                           | Sync ~/.agents canonical config to cursor, codex, opencode, and claude. |
| [`sync-bitwarden-secrets.sh`](scripts/sync-bitwarden-secrets.sh.md)                   | Regenerates ~/.secrets from Bitwarden Secrets Manager. Run at login via bws-secrets-sync.service, or manually (alias:… |
| [`sync-vibe-models.mjs`](scripts/sync-vibe-models.mjs.md)                             | Sync the Mistral Vibe plan's model catalog into Pi. Consumes: ~/.pi/agent/auth.json (`mistral` api_key), GET… |
