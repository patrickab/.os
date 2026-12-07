#!/bin/bash
set -e

cd ~/.os
export PATH="$HOME/.local/bin:$PATH"

echo "==> Pulling latest config..."
# Fail instead of applying a stale repo over newer local files.
git fetch --quiet && git merge --ff-only --quiet '@{u}' || { echo "!! Could not fast-forward ~/.os, resolve and re-run" >&2; exit 1; }

if [ -f /etc/debian_version ]; then
    TARGET_OS="debian"
    echo "==> Detected Debian — installing prerequisites..."
    sudo apt update
    sudo apt install -y curl git build-essential procps file

    if ! command -v uv &> /dev/null; then
        echo "==> Bootstrapping uv..."
        curl -LsSf https://astral.sh/uv/install.sh | sh
    fi

    if ! command -v ansible-playbook &> /dev/null; then
        echo "==> Installing ansible via uv..."
        uv tool install ansible
        for bin in "$HOME/.local/share/uv/tools/ansible/bin/ansible"*; do
            ln -sf "$bin" "$HOME/.local/bin/"
        done
    fi
elif [ -f /etc/fedora-release ]; then
    TARGET_OS="fedora"
    echo "==> Detected Fedora — installing prerequisites..."
    sudo dnf install -y curl git gcc make procps-ng file

    if ! command -v uv &> /dev/null; then
        echo "==> Bootstrapping uv..."
        curl -LsSf https://astral.sh/uv/install.sh | sh
    fi

    if ! command -v ansible-playbook &> /dev/null; then
        echo "==> Installing ansible via uv..."
        uv tool install ansible
        for bin in "$HOME/.local/share/uv/tools/ansible/bin/ansible"*; do
            ln -sf "$bin" "$HOME/.local/bin/"
        done
    fi
elif [ -f /etc/arch-release ]; then
    TARGET_OS="omarchy"
    echo "==> Detected Arch/Omarchy — installing prerequisites..."
    sudo pacman -Syu --noconfirm --needed ansible curl git flatpak base-devel procps-ng file ruby-erb
else
    echo "Unsupported OS"; exit 1
fi

if ! command -v chezmoi &> /dev/null; then
    echo "==> Installing chezmoi..."
    sudo sh -c "$(curl -fsLS get.chezmoi.io)" -- -b /usr/local/bin
fi

CHEZMOI_BIN="$(command -v chezmoi || true)"
if [ -z "$CHEZMOI_BIN" ] && [ -x "/usr/local/bin/chezmoi" ]; then
    CHEZMOI_BIN="/usr/local/bin/chezmoi"
fi

echo "==> Running Ansible playbook: ${TARGET_OS}.yaml"
ansible-playbook ~/.os/ansible/${TARGET_OS}.yaml --ask-become-pass

echo "==> Applying chezmoi dotfiles..."
"$CHEZMOI_BIN" init --source ~/.os/chezmoi --apply

echo "==> Configuring docker..."
sudo systemctl enable --now docker 2>/dev/null || true
sudo usermod -aG docker "$USER" 2>/dev/null || true

if ! command -v ollama &>/dev/null || ! systemctl is-active --quiet ollama 2>/dev/null; then
    echo "==> Installing Ollama (native, GPU-aware)..."
    curl -fsSL https://ollama.com/install.sh | sudo sh
fi

# WSL: Windows Terminal renders with Windows fonts, and kitty runs via WSLg.
# Runs after Ansible (installs the Nerd Font + kitty) and chezmoi (personal.conf).
if grep -qi microsoft /proc/version 2>/dev/null; then
    echo "==> WSL detected — setting up Windows fonts and kitty launcher..."
    ~/.os/scripts/setup-wsl-fonts.sh || echo "!! setup-wsl-fonts.sh failed, continuing" >&2
    ~/.os/scripts/setup-wsl-kitty.sh || echo "!! setup-wsl-kitty.sh failed, continuing" >&2
    ~/.os/scripts/setup-wsl-tailscale.sh || echo "!! setup-wsl-tailscale.sh failed, continuing" >&2
fi

if command -v omarchy &> /dev/null; then
    echo "==> Setting wallpaper..."
    omarchy theme bg set ~/.os/assets/wallpaper.png || true
fi

echo "==> Done."
