#### Long-running processes

Use `agent-proc`, which runs in tmux session `<repo>`, window `agent-<name>`.

- `agent-proc start <name> '<cmd>'`, then tell the user: `tmux attach -t <repo>`
- `agent-proc logs <name> [lines]` to inspect while running
- `agent-proc wait <name> [timeout_s]` blocks until the process ends: prints the output tail, closes the window, exits with the process's code. 124 = still running (call again), 2 = window vanished
- `agent-proc stop <name>` for servers and watchers once no longer needed. Sends C-c, 3s grace, closes the window
- `agent-proc ls` lists agent windows with running/exit status
- NEVER use raw tmux for agent processes
