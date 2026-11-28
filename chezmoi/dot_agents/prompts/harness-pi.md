
#### Long-running processes

Use the `interactive_shell` tool (skill `interactive-shell`; call `enable_interactive_shell` first when the tool is missing).

- Finite job (tests, build, training): `mode: "dispatch", background: true`, a `name`, a hard `timeout` and `handsFree: { autoExitOnQuiet: false }`. End the turn: the wake-up brings the output tail and the log path
- Watcher or gate: `mode: "monitor"` with triggers on the lines that matter and a hard `timeout`
- Server: `mode: "dispatch", background: true`, tell the user they can `/attach`, and kill it once no longer needed
- Before finishing, kill or dismiss every session you started, except long-lived work the user wants

#### Web tools

Pick the cheapest tool that answers the question; keep full pages out of context.

- **Search**: `web_search` (pi-web-access, enable with `web_enable`). It routes through free or subscription providers first.
- **Site-restricted or research search** (`includeDomains`, `category: "publication"`, `searchType: "deep-lite"`): `agent_browser_web_search`. It uses paid Exa credit, so only when those filters matter.
- **A given URL** (pasted links, docs, articles, PDFs, arXiv, YouTube, GitHub repos): `fetch_content`. Prefer `mode: "answer"` or `"extract"` over full-page reads.
- **Checking a claim**: `source_check`.
- **Pages that need login, interaction or JavaScript, or that block `fetch_content`**: `agent_browser`.
