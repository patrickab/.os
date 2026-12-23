---
# Global place file (harness-bridge `places`): what every agent thread on this machine gets, gigachad threads and
# factory agents alike, below the role, project and thread layers. Paths: `~` to home, `workspace:` against the
# thread's cwd (left out when absent). Read at thread start; a change reaches running threads at their next turn.
skills:
  - ~/.pi/agent/skills
contextFiles:
  - workspace:AGENTS.md
harness:
  claude-bare:
    contextFiles:
      - role:~/.claude/CLAUDE.md
  pi-bare:
    contextFiles:
      - role:~/.pi/agent/AGENTS.md
    # User-scope extensions in Pi's load order, minus the UI-only ones (chips, minimal-ui, models-picker, omp-ui,
    # sessions-picker, markdown-copy): those need the terminal UI, which a thread has not.
    extensions:
      - ~/.pi/agent/extensions/video-paste.ts
      - ~/.pi/agent/extensions/worktree.ts
      - ~/.pi/agent/extensions/btw/index.ts
      - ~/.pi/agent/extensions/mistral-vibe.ts
      - ~/.pi/agent/extensions/context-usage/index.ts
      - ~/.pi/agent/extensions/session-titles.ts
      - ~/.pi/agent/npm/node_modules/pi-rtk-optimizer/index.ts
      # fold and prune
      - ~/.pi/agent/git/github.com/patrickab/pi-context-prune/index.ts
      - ~/.pi/agent/factory/releases/current/src/pi/index.ts
      - ~/.pi/agent/npm/node_modules/pi-vibe-attribution/extensions/vibe-attribution.ts
    # Copied into the thread's own agent dir at start (pi-context-prune refuses symlinked settings): prune settings,
    # context-usage's learned chars-per-token store, rtk config.
    agentDirCopies:
      - context-prune
      - context-usage-ratios.json
      - extensions/pi-rtk-optimizer
    # Linked: the factory extension's home, shared with the terminal Pi.
    agentDirEntries:
      - factory
    settingsKeys:
      - tinyModel
---
