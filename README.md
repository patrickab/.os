# OS Setup Dotfiles

Personal, idempotent, cross-distro provisioning.

```bash
./setup.sh
```

## Stack

- **Ansible**: system packages (apt/pacman/dnf)
- **Homebrew**: CLI tools and fonts
- **Flatpak**: GUI apps
- **Chezmoi**: dotfiles (`chezmoi/`)
- **Bitwarden Secrets Manager**: secrets

## Secrets

`~/.secrets` is generated from Bitwarden at login by `bws-secrets-sync.service` and sourced by `.bashrc`. Never edit or commit it.

- New machine: `./setup-bitwarden.sh`
- Add a secret: create it in Bitwarden, then run `secrets-sync`

## Monitors

Defaults live in `chezmoi/dot_config/hypr/monitors.lua`. Local overrides go in `~/.config/hypr/hyprmon.lua` (not deployed). Use `hyprmon`: `A` applies, `S` saves.

## Agent instructions

The global `AGENTS.md`/`CLAUDE.md` of every harness (pi, Claude Code, Cursor, opencode) are generated. Edit the sources, then sync:

- Shared fragments: `chezmoi/dot_agents/prompts/*.md`
- Harness-specific part: `chezmoi/dot_agents/prompts/harness-<name>.md`
- Build and deploy: `scripts/sync-agent-configs.sh` (writes e.g. `~/.pi/agent/AGENTS.md`), then restart agent sessions
- Never edit the generated files or `.agentsync/rules.md`: they are overwritten or unused

## Modules

- [Pi coding agent](chezmoi/dot_pi/README.md)
