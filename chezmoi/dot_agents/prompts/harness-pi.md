
### Long-running processes

Use the `agent_terminal` tool (wraps `agent-proc`: tmux session `<repo>`, window `agent-<name>`).

- Finite job (tests, build, training): `start` with a `name`, then end the turn: you are woken with the exit code and output tail. Never poll
- Server or watcher: `start` with `notify` set to a regex for the lines that matter (e.g. `listening|error`). Tell the user they can `tmux attach -t <repo>`. `stop` it once no longer needed
- Inspect with `logs` plus `grep` or `lines`. Interactive programs: `send` text, `keys` for named keys
- Before finishing, stop every process you started, except long-lived work the user wants

### Web tools

Pick the cheapest tool that answers the question; keep full pages out of context.

- **Search**: `web_search` (pi-web-access, enable with `web_enable`). It routes through free or subscription providers first
- **Site-restricted or research search** (`includeDomains`, `category: "publication"`, `searchType: "deep-lite"`): `agent_browser_web_search`. It uses paid Exa credit, so only when those filters matter
- **A given URL** (pasted links, docs, articles, PDFs, arXiv, YouTube, GitHub repos): `fetch_content`. Prefer `mode: "answer"` or `"extract"` over full-page reads
- **Checking a claim**: `source_check`
- **Pages that need login, interaction or JavaScript, or that block `fetch_content`**: `agent_browser`
