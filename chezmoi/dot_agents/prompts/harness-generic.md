### Long-running processes

Use `agent-proc`, which runs in tmux session `<repo>`, window `agent-<name>`.

- `agent-proc start <name> '<cmd>'`, then tell the user: `tmux attach -t <repo>`
- `agent-proc logs <name> [lines] [grep ERE]` to inspect, while running and after: logs stay on disk
- `agent-proc wait <name> [timeout_s]` blocks until the process ends: prints the output tail, exits with the process's code. 124 = still running (call again), 2 = vanished without exit code
- `agent-proc stop <name>` for servers and watchers once no longer needed. Sends C-c, 3s grace, closes the window
- `agent-proc ls` lists this repo's runs with running/exit status
- NEVER use raw tmux for agent processes
