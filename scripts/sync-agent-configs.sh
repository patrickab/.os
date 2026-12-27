#!/usr/bin/env bash
# Sync ~/.agents canonical config to cursor, codex, opencode, and claude.
#
# Source of truth: chezmoi/dot_agents/  (deploys to ~/.agents/)
#   Step 0: chezmoi apply (force) of dot_agents -> ~/.agents, skipped when run from chezmoi's own hook.
#           Ends with a summary of added/updated/removed ~/.agents entries.
#   prompts/      -> one AGENTS.md per harness (shared fragments + harness-<name>.md)
#                    -> agentsync -> AGENTS.md, CLAUDE.md, .cursor/rules/, ~/.pi/agent/AGENTS.md
#   skills/       -> agent-auto skills on all tools (incl. opencode skills/)
#   commands/     -> user-only: opencode command/*.md; others get flagged skills
#
# OpenCode-only: chezmoi/dot_config/opencode/opencode.jsonc (JSON slash commands)

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${CYAN}[INFO]${NC} $*"; }
ok()    { echo -e "${GREEN}[OK]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }

DOTFILES_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="$DOTFILES_DIR/chezmoi/dot_agents"
OPENCODE_CONFIG="$DOTFILES_DIR/chezmoi/dot_config/opencode/opencode.jsonc"
PROMPTS_DIR="$SOURCE_DIR/prompts"
# Fragments every harness gets, in order. harness-<name>.md follows them.
SHARED_FRAGMENTS=(user-communication story-format agent-communication core documentation)
# Pi gets code-quality on demand: pi --append-system-prompt ~/.agents/prompts/code-quality.md
GENERIC_ONLY_FRAGMENTS=(code-quality)
HARNESSES=(generic pi)
CHEZMOI_SOURCE="$DOTFILES_DIR/chezmoi"
AGENTS_TARGET="$HOME/.agents"
AGENTS_CHANGES=""

DRY_RUN=0
STATUS_ONLY=0

usage() {
    cat <<EOF
Usage: $(basename "$0") [OPTIONS]

Sync .agents skills, commands, and AGENTS.md to cursor, codex, opencode, and claude.

Source: chezmoi/dot_agents/
Edit there, then run this script (or setup-lite.sh).

Options:
  --dry-run   Preview changes without writing files
  --status    Show sync status and exit
  -h, --help  Show this help

Requires: rulesync (uv tool install rulesync)
EOF
}

while [[ $# -gt 0 ]]; do
    case "$1" in
        --dry-run) DRY_RUN=1; shift ;;
        --status)  STATUS_ONLY=1; shift ;;
        -h|--help) usage; exit 0 ;;
        *) err "Unknown option: $1"; usage; exit 1 ;;
    esac
done

ensure_rulesync() {
    if command -v rulesync &>/dev/null; then
        return 0
    fi
    if command -v uv &>/dev/null; then
        info "Installing rulesync via uv..."
        uv tool install rulesync
        return 0
    fi
    err "rulesync not found. Install with: uv tool install rulesync"
    exit 1
}

agentsync_python() {
    local uv_py="$HOME/.local/share/uv/tools/rulesync/bin/python3"
    if [[ -x "$uv_py" ]]; then
        echo "$uv_py"
        return 0
    fi
    if python3 -c "import agentsync" 2>/dev/null; then
        echo "python3"
        return 0
    fi
    err "agentsync Python module not found. Run: uv tool install rulesync"
    exit 1
}

require_source() {
    if [[ ! -d "$SOURCE_DIR" ]]; then
        err "Canonical .agents dir not found: $SOURCE_DIR"
        exit 1
    fi
    local fragment
    for fragment in "${SHARED_FRAGMENTS[@]}" "${GENERIC_ONLY_FRAGMENTS[@]}" "${HARNESSES[@]/#/harness-}"; do
        if [[ ! -f "$PROMPTS_DIR/$fragment.md" ]]; then
            err "Missing prompt fragment $PROMPTS_DIR/$fragment.md"
            exit 1
        fi
    done
}

# Print the AGENTS.md of a harness (generic|pi): its fragments, one blank line between.
build_rules() {
    local harness="$1" fragment
    local fragments=("${SHARED_FRAGMENTS[@]}")
    [[ $harness == generic ]] && fragments+=("${GENERIC_ONLY_FRAGMENTS[@]}")
    for fragment in "${fragments[@]}" "harness-$harness"; do
        # $(...) drops trailing newlines, so every fragment ends the same way
        printf '%s\n\n' "$(cat "$PROMPTS_DIR/$fragment.md")"
    done | sed '$d'
}

# Sync directory contents: copy src/* into dest/, remove dest entries absent from src.
sync_dir() {
    local src="$1" dest="$2"
    local base item

    if [[ $DRY_RUN -eq 1 ]]; then
        info "[dry-run] would sync $src -> $dest"
        return 0
    fi

    mkdir -p "$dest"

    shopt -s dotglob nullglob
    for item in "$dest"/*; do
        [[ -e "$item" ]] || continue
        base="$(basename "$item")"
        if [[ ! -e "$src/$base" ]]; then
            rm -rf "$item"
        fi
    done

    for item in "$src"/*; do
        [[ -e "$item" ]] || continue
        base="$(basename "$item")"
        if [[ -d "$item" ]]; then
            rm -rf "$dest/$base"
            cp -a "$item" "$dest/$base"
        else
            cp -a "$item" "$dest/$base"
        fi
    done
    shopt -u dotglob nullglob
}

copy_file() {
    local src="$1" dest="$2"
    if [[ $DRY_RUN -eq 1 ]]; then
        info "[dry-run] would copy $src -> $dest"
        return 0
    fi
    mkdir -p "$(dirname "$dest")"
    cp "$src" "$dest"
}

strip_frontmatter() {
    local file="$1"
    awk 'BEGIN{fm=0; done=0}
         /^---$/ && !done { fm++; if (fm==2) {done=1; next} next }
         done || fm==0 { print }' "$file"
}

frontmatter_field() {
    local file="$1" field="$2"
    awk -v want="$field" '
        /^---$/ { n++; next }
        n == 1 && $0 ~ "^" want ":" {
            sub("^" want ":[[:space:]]*", "")
            print
            exit
        }
    ' "$file"
}

# Resolve commands/*/SKILL.md (or legacy *.md) for a command name directory.
command_source_file() {
    local dir="$1"
    if [[ -f "$dir/SKILL.md" ]]; then
        echo "$dir/SKILL.md"
    elif [[ -f "$dir/COMMAND.md" ]]; then
        echo "$dir/COMMAND.md"
    fi
}

# OpenCode command/*.md — description frontmatter only (no skill index pollution).
command_to_opencode() {
    local src="$1" dest="$2" name="$3"
    local desc body
    desc="$(frontmatter_field "$src" description)"
    body="$(strip_frontmatter "$src")"
    [[ -n "$desc" ]] || desc="$name"

    local content
    content=$(cat <<EOF
---
description: $desc
---

$body
EOF
)
    if [[ $DRY_RUN -eq 1 ]]; then
        info "[dry-run] would write opencode command $dest"
        return 0
    fi
    mkdir -p "$(dirname "$dest")"
    printf '%s' "$content" > "$dest"
}

# Cursor / Codex / Claude slash command as flagged skill.
command_to_skill() {
    local src="$1" skill_dir="$2" name="$3"
    local desc body
    desc="$(frontmatter_field "$src" description)"
    body="$(strip_frontmatter "$src")"
    [[ -n "$desc" ]] || desc="$name"

    local content
    content=$(cat <<EOF
---
name: $name
description: $desc
disable-model-invocation: true
user-invocable: true
---

$body
EOF
)
    if [[ $DRY_RUN -eq 1 ]]; then
        info "[dry-run] would write skill command $skill_dir/SKILL.md"
        return 0
    fi
    mkdir -p "$skill_dir"
    printf '%s' "$content" > "$skill_dir/SKILL.md"
}

# Claude command/*.md — same shape as opencode (description + body).
command_to_claude() {
    local src="$1" dest="$2" name="$3"
    command_to_opencode "$src" "$dest" "$name"
}

sync_opencode() {
    info "Mapping .agents -> opencode (~/.config/opencode)..."
    local global="$HOME/.config/opencode"
    mkdir -p "$global"

    if [[ -d "$SOURCE_DIR/skills" ]]; then
        sync_dir "$SOURCE_DIR/skills/" "$global/skills/"
        ok "skills -> opencode skills/"
    else
        rm -rf "$global/skills" 2>/dev/null || true
    fi

    local cmd_src="$SOURCE_DIR/commands"
    local cmd_dest="$global/command"
    if [[ -d "$cmd_src" ]]; then
        mkdir -p "$cmd_dest"
        if [[ $DRY_RUN -eq 0 ]]; then
            shopt -s nullglob
            for existing in "$cmd_dest"/*.md; do
                rm -f "$existing"
            done
            shopt -u nullglob
        fi
        for cmd_dir in "$cmd_src"/*; do
            [[ -d "$cmd_dir" ]] || continue
            local name src
            name="$(basename "$cmd_dir")"
            src="$(command_source_file "$cmd_dir")"
            [[ -n "$src" ]] || continue
            command_to_opencode "$src" "$cmd_dest/${name}.md" "$name"
            ok "command -> opencode command/${name}.md"
        done
    else
        rm -rf "$cmd_dest" 2>/dev/null || true
    fi

    if [[ -f "$OPENCODE_CONFIG" ]]; then
        copy_file "$OPENCODE_CONFIG" "$global/opencode.jsonc"
    fi
    ok "opencode (~/.config/opencode)"
}

sync_skills() {
    local src="$SOURCE_DIR/skills"
    [[ -d "$src" ]] || { warn "No skills at $src"; return 0; }

    info "Syncing agent-auto skills to cursor, codex, claude..."
    local -a targets=(
        "$HOME/.cursor/skills"
        "$HOME/.codex/skills"
        "$HOME/.claude/skills"
    )
    for dest in "${targets[@]}"; do
        sync_dir "$src/" "$dest/"
        ok "skills -> $dest"
    done
}

sync_commands() {
    local cmd_src="$SOURCE_DIR/commands"
    [[ -d "$cmd_src" ]] || { warn "No commands at $cmd_src"; return 0; }

    info "Syncing user commands to cursor, codex, claude..."
    mkdir -p "$HOME/.claude/commands"

    for cmd_dir in "$cmd_src"/*; do
        [[ -d "$cmd_dir" ]] || continue
        local name src
        name="$(basename "$cmd_dir")"
        src="$(command_source_file "$cmd_dir")"
        [[ -n "$src" ]] || continue

        command_to_claude "$src" "$HOME/.claude/commands/${name}.md" "$name"
        ok "command -> ~/.claude/commands/${name}.md"

        command_to_skill "$src" "$HOME/.cursor/skills/${name}" "$name"
        ok "command -> ~/.cursor/skills/${name}/SKILL.md"

        command_to_skill "$src" "$HOME/.codex/skills/${name}" "$name"
        ok "command -> ~/.codex/skills/${name}/SKILL.md"
    done
}

sync_rules() {
    info "Building AGENTS.md per harness and syncing via agentsync..."

    local py build_dir harness
    py="$(agentsync_python)"
    build_dir="$(mktemp -d)"
    for harness in "${HARNESSES[@]}"; do
        build_rules "$harness" > "$build_dir/$harness.md"
    done

    BUILD_DIR="$build_dir" DRY_RUN="$DRY_RUN" "$py" <<'PY'
import os
import sys
from pathlib import Path

dry_run = os.environ.get("DRY_RUN") == "1"
build_dir = Path(os.environ["BUILD_DIR"])

try:
    from agentsync.tools import get_tool
except ImportError:
    print("ERROR: agentsync not found. Install: uv tool install rulesync", file=sys.stderr)
    sys.exit(1)

home = Path.home()
targets = [
    ("generic", "agents_md", home / ".agents/AGENTS.md"),
    ("generic", "agents_md", home / ".config/opencode/AGENTS.md"),
    ("generic", "agents_md", home / ".codex/AGENTS.md"),
    ("generic", "claude_md", home / ".claude/CLAUDE.md"),
    ("generic", "cursor_mdc", home / ".cursor/rules/global-agents.mdc"),
    ("pi", "agents_md", home / ".pi/agent/AGENTS.md"),
]

for harness, tool_id, dest in targets:
    tool = get_tool(tool_id)
    generated = tool.generate((build_dir / f"{harness}.md").read_text(encoding="utf-8"))
    if dry_run:
        action = "exists" if dest.exists() and dest.read_text(encoding="utf-8") == generated else "would update"
        print(f"[dry-run] {action}: {dest}")
    else:
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(generated, encoding="utf-8")
        print(f"OK: {dest}")
PY
    rm -rf "$build_dir"
}

show_status() {
    require_source
    ensure_rulesync

    echo -e "${CYAN}Agent config sync status${NC}"
    echo "Source: $SOURCE_DIR"
    echo ""

    local -a checks=(
        "$HOME/.agents/AGENTS.md"
        "$HOME/.config/opencode/AGENTS.md"
        "$HOME/.codex/AGENTS.md"
        "$HOME/.claude/CLAUDE.md"
        "$HOME/.cursor/rules/global-agents.mdc"
        "$HOME/.pi/agent/AGENTS.md"
        "$HOME/.agents/skills"
        "$HOME/.config/opencode/skills"
        "$HOME/.config/opencode/command"
        "$HOME/.cursor/skills"
        "$HOME/.codex/skills"
        "$HOME/.claude/skills"
        "$HOME/.claude/commands"
    )

    local harness
    for path in "${checks[@]}"; do
        harness=generic
        [[ "$path" == "$HOME/.pi/"* ]] && harness=pi
        if [[ -e "$path" ]]; then
            if [[ -d "$path" ]]; then
                local count
                count=$(find "$path" -mindepth 1 -maxdepth 1 2>/dev/null | wc -l)
                echo -e "  ${GREEN}ok${NC}  $path ($count entries)"
            elif cmp -s "$path" <(build_rules "$harness") 2>/dev/null; then
                echo -e "  ${GREEN}ok${NC}  $path (matches $harness build)"
            elif [[ "$path" == *"CLAUDE.md" ]] || [[ "$path" == *"global-agents.mdc" ]]; then
                echo -e "  ${YELLOW}??${NC}  $path (agentsync-generated)"
            else
                echo -e "  ${YELLOW}stale${NC}  $path"
            fi
        else
            echo -e "  ${RED}missing${NC}  $path"
        fi
    done
}

# Print "<added|updated|removed><TAB><entry>" per ~/.agents item that differs from the chezmoi source.
pending_agents_changes() {
    local -a targets
    mapfile -t targets < <(agents_chezmoi_targets)
    chezmoi -S "$CHEZMOI_SOURCE" status "${targets[@]}" 2>/dev/null | awk '
        {
            action = substr($0, 2, 1)
            n = split(substr($0, 4), part, "/")
            grouped = (part[2] == "skills" || part[2] == "commands") && n >= 3
            entry = grouped ? part[2] "/" part[3] : part[2]
            if (n == (grouped ? 3 : 2))
                kind[entry] = action == "A" ? "added" : action == "D" ? "removed" : "updated"
            else if (!(entry in kind))
                kind[entry] = "updated"
        }
        END { for (entry in kind) print kind[entry] "\t" entry }
    ' | sort -t$'\t' -k2
}

# Deployable ~/.agents entries. AGENTS.md is excluded: sync_rules writes it via agentsync.
agents_chezmoi_targets() {
    local item
    for item in "$SOURCE_DIR"/*; do
        [[ "$(basename "$item")" == "AGENTS.md" ]] || echo "$AGENTS_TARGET/$(basename "$item")"
    done
}

# Deploy chezmoi source -> ~/.agents (skipped inside chezmoi apply, which already did it).
deploy_agents_dir() {
    info "Deploying chezmoi source -> $AGENTS_TARGET..."
    AGENTS_CHANGES=""
    if [[ -n "${CHEZMOI:-}" ]]; then
        ok "~/.agents already applied by the running chezmoi"
        return 0
    fi
    if ! command -v chezmoi &>/dev/null; then
        err "chezmoi not found, cannot deploy $AGENTS_TARGET"
        exit 1
    fi

    AGENTS_CHANGES="$(pending_agents_changes)"
    if [[ $DRY_RUN -eq 1 ]]; then
        info "[dry-run] would apply chezmoi source -> $AGENTS_TARGET"
        return 0
    fi

    local -a targets
    mapfile -t targets < <(agents_chezmoi_targets)
    chezmoi -S "$CHEZMOI_SOURCE" apply --force "${targets[@]}"
    ok "$AGENTS_TARGET"
}

# Summarize what was (or would be) added/updated/removed in ~/.agents.
report_agents_changes() {
    echo ""
    if [[ -n "${CHEZMOI:-}" ]]; then
        echo -e "${CYAN}Changes in ~/.agents${NC}: applied by chezmoi (see its output)"
        return 0
    fi
    echo -e "${CYAN}$([[ $DRY_RUN -eq 1 ]] && echo "Would change" || echo "Changes") in ~/.agents${NC}"
    if [[ -z "$AGENTS_CHANGES" ]]; then
        echo "  (none)"
        return 0
    fi

    local kind entry
    while IFS=$'\t' read -r kind entry; do
        case "$kind" in
            added)   echo -e "  ${GREEN}+ added${NC}    $entry" ;;
            removed) echo -e "  ${RED}- removed${NC}  $entry" ;;
            *)       echo -e "  ${YELLOW}~ updated${NC}  $entry" ;;
        esac
    done <<< "$AGENTS_CHANGES"
}

main() {
    require_source

    if [[ $STATUS_ONLY -eq 1 ]]; then
        show_status
        exit 0
    fi

    ensure_rulesync

    echo -e "${CYAN}====================================================${NC}"
    echo -e "${CYAN}  Agent Config Sync (.agents -> all tools)${NC}"
    echo -e "${CYAN}====================================================${NC}"
    echo ""

    deploy_agents_dir
    sync_opencode
    sync_skills
    sync_commands
    sync_rules
    report_agents_changes

    echo ""
    ok "Agent config sync complete."
    if [[ $DRY_RUN -eq 0 ]]; then
        echo "Edit: $SOURCE_DIR"
        echo "Restart agent sessions to pick up changes."
    fi
}

main "$@"
