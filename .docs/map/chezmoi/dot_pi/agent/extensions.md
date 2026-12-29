# `chezmoi/dot_pi/agent/extensions`

?

## Parent

- [`chezmoi/dot_pi/agent/`](../agent.md)

## Contents

| Name                                                     | Description |
| -------------------------------------------------------- | --- |
| [`btw/`](extensions/btw.md)                              | ? |
| [`context-usage/`](extensions/context-usage.md)          | ? |
| [`omp-ui/`](extensions/omp-ui.md)                        | ? |
| [`pi-rtk-optimizer/`](extensions/pi-rtk-optimizer.md)    | ? |
| [`subagent/`](extensions/subagent.md)                    | ? |
| [`agent-proc.ts`](extensions/agent-proc.ts.md)           | agent_terminal tool: long-running and interactive processes in tmux, through the `agent-proc` CLI. |
| [`chips.ts`](extensions/chips.ts.md)                     | Paste chips in the prompt and sent messages ("image #1", "video #2", "text N chars") from pix-pretty, plus video chips. |
| [`intercom-gate.ts`](extensions/intercom-gate.ts.md)     | Gate the `intercom` tool behind the `pi-intercom` skill (same behavior as the factory tool's skill gate in… |
| [`markdown-copy.ts`](extensions/markdown-copy.ts.md)     | Copying a selection of the transcript (fullscreen mode) puts the messages' markdown on the clipboard, not the rendered… |
| [`minimal-ui.ts`](extensions/minimal-ui.ts.md)           | omp-style minimal input bar: a `❯` prompt without borders and one status line below it. |
| [`mistral-vibe.ts`](extensions/mistral-vibe.ts.md)       | Gives the built-in `mistral` provider a /login that signs in through the browser (the Mistral Vibe flow, same as OMP… |
| [`models-picker.ts`](extensions/models-picker.ts.md)     | `/models`: pix-models' enhanced picker with a provider pane, under a new name. |
| [`session-holder.ts`](extensions/session-holder.ts.md)   | Announces the session this Pi process holds, so gigachad-bot opens it read-only instead of starting a second process on… |
| [`session-titles.ts`](extensions/session-titles.ts.md)   | Names new interactive sessions: after one of the first user messages, the tiny model writes a 3-6 word title and… |
| [`sessions-picker.ts`](extensions/sessions-picker.ts.md) | `pi --sessions` and `/sessions`: full-screen session picker with a rendered, scrollable transcript preview. |
| [`video-paste.ts`](extensions/video-paste.ts.md)         | Video paste: a video in a prompt reaches the model as up to 8 readable frames picked at scene changes, plus a metadata… |
| [`worktree.ts`](extensions/worktree.ts.md)               | `/worktree`: the `agent-worktree` CLI from inside Pi, no model involved. |
