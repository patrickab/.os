#!/usr/bin/env bash
# WSL only: set up the Windows desktop around WSL from ~/.os/windows/.
#   1. Installs komorebi + whkd (tiling + hotkeys), AutoHotkey, WezTerm, Claude Code, FFmpeg (winget)
#   2. Copies komorebi.json, whkdrc, .wezterm.lua and komorebi-monitors.ahk into the Windows profile
#   3. Removes everything earlier versions installed (watchdog, helper scripts, shortcuts)
#   4. Autostart: komorebi.lnk runs "komorebic start --whkd", then touches komorebi.json;
#      komorebi-monitors.lnk starts komorebi-monitors.ahk
#   5. Starts komorebi + whkd (restarts them if their config changed) and komorebi-monitors.ahk
# Safe to re-run any time: edit configs in ~/.os/windows/, then re-run. Usage: setup-wsl-windows.sh
#
# komorebi, plus one script for the one thing it does not do:
#   komorebi.json  layouts per monitor via display_index_preferences: Scrolling with 3 visible columns
#                  on the ultrawides, 2 on the laptop; VerticalStack on the side-by-side docked
#                  screens (scrolled-off columns would show up on the neighbour screen there).
#                  A new monitor gets an entry there.
#   Undock/replug  komorebi drops the windows of a disconnected screen (they stay off-screen) and
#                  does not bring them back. komorebi-monitors.ahk, idle until the screens change,
#                  moves them to the remaining screen and back on replug (log: monitors.log).
#   Scrolling      komorebi skips it while starting with more than one monitor connected, but
#                  applies it when it re-reads komorebi.json, which it does whenever the file
#                  changes. So the autostart and Win+Shift+R update the file's timestamp.
#                  (reload-configuration only reads legacy .ahk/.ps1 configs; replace-configuration
#                  works too but un-tiles every open window.)
#   whkdrc         hotkeys call komorebic directly
#   Logs: komorebi writes %TEMP%\komorebi_plaintext.log.<date>; %LOCALAPPDATA%\komorebi\monitors.log
#   Not tiling after login? Win+R: komorebic start --whkd   Not scrolling? Win+Shift+R

set -euo pipefail

red()    { printf '\033[31m%s\033[0m\n' "$*"; }
green()  { printf '\033[32m%s\033[0m\n' "$*"; }
yellow() { printf '\033[33m%s\033[0m\n' "$*"; }

case "${1:-}" in
  "") ;;
  -h|--help) sed -n '2,26p' "$0" | sed 's/^# \?//'; exit 0 ;;
  *) red "Unknown argument: $1"; exit 1 ;;
esac

if ! grep -qi microsoft /proc/version 2>/dev/null; then
  red "Not running under WSL; nothing to do."
  exit 1
fi
DISTRO="${WSL_DISTRO_NAME:?WSL_DISTRO_NAME not set}"
SOURCE_DIR="$(cd "$(dirname "$0")" && pwd)"   # this script lives next to the configs
# cmd.exe can't use a \\wsl.localhost\ working directory (and winget list then fails)
cd /mnt/c

win_env() { cmd.exe /c "echo %$1%" 2>/dev/null | tr -d '\r'; }
WIN_HOME="$(wslpath -u "$(win_env USERPROFILE)")"
WIN_BIN="$WIN_HOME/.local/bin"
WIN_STARTUP="$(wslpath -u "$(win_env APPDATA)")/Microsoft/Windows/Start Menu/Programs/Startup"
WIN_KOMOREBI_DATA="$(wslpath -u "$(win_env LOCALAPPDATA)")/komorebi"
AHK_EXE="$(win_env LOCALAPPDATA)\\Programs\\AutoHotkey\\v2\\AutoHotkey64.exe"
MONITORS_AHK_WIN="$(win_env USERPROFILE)\\.local\\bin\\komorebi-monitors.ahk"

ps() { powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$1" | tr -d '\r'; }
running() { tasklist.exe /FI "IMAGENAME eq $1" /NH 2>/dev/null | grep -qi "$1"; }

echo "==> Installing Windows apps via winget..."
for package_id in LGUG2Z.komorebi LGUG2Z.whkd AutoHotkey.AutoHotkey wez.wezterm Anthropic.ClaudeCode Gyan.FFmpeg; do
  if cmd.exe /c winget list --id "$package_id" -e --accept-source-agreements >/dev/null 2>&1; then
    green "  $package_id already installed"
  else
    cmd.exe /c winget install --id "$package_id" -e --silent \
      --accept-package-agreements --accept-source-agreements | tr -d '\r'
  fi
done

echo "==> Copying configs from $SOURCE_DIR..."
mkdir -p "$WIN_HOME/.config" "$WIN_BIN"
install -m 644 "$SOURCE_DIR/komorebi-monitors.ahk" "$WIN_BIN/komorebi-monitors.ahk"
changed=0
cmp -s "$SOURCE_DIR/komorebi.json" "$WIN_HOME/komorebi.json" || changed=1
cmp -s "$SOURCE_DIR/whkdrc" "$WIN_HOME/.config/whkdrc" || changed=1
install -m 644 "$SOURCE_DIR/komorebi.json" "$WIN_HOME/komorebi.json"
install -m 644 "$SOURCE_DIR/whkdrc"        "$WIN_HOME/.config/whkdrc"
# WezTerm opens straight into this distro
sed "s/'WSL:[^']*'/'WSL:$DISTRO'/" "$SOURCE_DIR/wezterm.lua" >"$WIN_HOME/.wezterm.lua"
green "  Copied to $WIN_HOME"

echo "==> Removing what earlier versions installed..."
ps "Get-CimInstance Win32_Process -Filter \"Name like 'AutoHotkey%'\" | Where-Object CommandLine -match 'komorebi-(watchdog|terminal|nav)|kitty-hotkey|terminal-hotkey' | Invoke-CimMethod -MethodName Terminate | Out-Null"
rm -f "$WIN_STARTUP/komorebi-watchdog.lnk" "$WIN_STARTUP/kitty-hotkey.ahk" "$WIN_STARTUP/terminal-hotkey.ahk"
for f in komorebi-watchdog.ahk komorebi-layout.ps1 komorebi-columns.ps1 komorebi-terminal.ahk \
         komorebi-nav.ahk komorebi-smart-group.cmd komorebi-smart-group.ps1 komorebi-cycle-stack.cmd; do
  rm -f "$WIN_BIN/$f"
done
rm -rf "$WIN_KOMOREBI_DATA/layouts"
rm -f "$WIN_KOMOREBI_DATA/column-limits.json" "$WIN_KOMOREBI_DATA/watchdog.log" "$WIN_KOMOREBI_DATA/hotkeys.log" \
      "$WIN_KOMOREBI_DATA/whkd.log"
green "  Done"

echo "==> Configuring komorebi..."
# Windows-side user env var: komorebi reads komorebi.json from the user profile
ps "[Environment]::SetEnvironmentVariable('KOMOREBI_CONFIG_HOME', \$env:USERPROFILE, 'User')"
komorebic.exe fetch-asc | tr -d '\r' | head -1
# like "komorebic enable-autostart --whkd", then (after 3 s) touch komorebi.json so komorebi re-reads
# it, which turns on the scrolling layouts; conhost --headless runs this without a console window
ps "\$s = (New-Object -ComObject WScript.Shell).CreateShortcut('$(wslpath -w "$WIN_STARTUP")\\komorebi.lnk'); \$s.TargetPath = 'conhost.exe'; \$s.Arguments = '--headless cmd /c \"komorebic start --whkd && ping -n 4 127.0.0.1 >nul && copy /b %USERPROFILE%\\komorebi.json+,, %USERPROFILE%\\komorebi.json >nul\"'; \$s.Save()"
ps "\$s = (New-Object -ComObject WScript.Shell).CreateShortcut('$(wslpath -w "$WIN_STARTUP")\\komorebi-monitors.lnk'); \$s.TargetPath = '$AHK_EXE'; \$s.Arguments = '\"$MONITORS_AHK_WIN\"'; \$s.Save()"
green "  Autostart: komorebi + whkd (komorebi.lnk), komorebi-monitors.ahk (komorebi-monitors.lnk)"

echo "==> Starting komorebi + whkd..."
if running komorebi.exe && running whkd.exe && [[ "$changed" -eq 0 ]]; then
  green "  running, config unchanged"
else
  # a restart applies every config change, including which layout belongs to which monitor;
  # komorebi re-tiles the open windows when it starts
  komorebic.exe stop --whkd >/dev/null 2>&1 || true
  taskkill.exe /IM whkd.exe /F >/dev/null 2>&1 || true
  sleep 2
  komorebic.exe start --whkd >/dev/null
  sleep 3
  touch "$WIN_HOME/komorebi.json"   # komorebi re-reads it: scrolling layouts, see top of file
  green "  (re)started"
fi
# #SingleInstance Force: replaces a running copy with the new version
ps "Start-Process '$AHK_EXE' -ArgumentList '\"$MONITORS_AHK_WIN\"'"
green "  komorebi-monitors.ahk (re)started"

green "==> Done."
