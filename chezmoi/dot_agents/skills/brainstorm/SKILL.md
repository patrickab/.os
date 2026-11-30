---
name: brainstorm
description: Help the user organize ideas and turn them into specifications the agent factory can build. Use when the user brings an idea, thinks aloud about what to build next, asks what is open or decided, or wants a plan specified. Opens the repository's brainstorm (ideas, questions, decisions, plans, specifications).
---

# Brainstorm

**Goal**: help the user order their thoughts and turn them into specifications. Every idea, open question and decision is recorded, so nothing is lost at a compaction and the user always sees what is open, what is decided and what is specified.

## Start

The brainstorm lives in the repository's memory store `<repo dir>/brainstorm` (under `~/.pi/memory_store`), shared by every session of that repository. `brainstorm.open` uses it when it exists and creates it when not; never write its files by hand.

`factory brainstorm.open {repo}` once per session: the session becomes a brainstorm session and gets the `brainstorm` tool and, at every user turn, the diff of what changed since your last turn (the user's own edits included). Read that diff before you answer.

## The chain

```
idea ──> questions ──> decisions ──> specifications ──> plan ──flush──> planner ──> waves
```

| Record | Write it when |
|---|---|
| idea | the user names something worth doing, even in passing. One line is enough |
| question | a design point must be settled before the idea can be specified. Add the ones you consider crucial; the user adds theirs |
| decision | the user settles a question. Link `closes_questions` and `ideas`. Link old decisions to a new idea when they bear on it |
| specification | an idea's questions are answered: title, today, requirements (one bullet each, as the user would check them), constraints. Never steps, files or tests |
| plan | specifications belong together and should be built: `plan_name` |

## Rules

- Record as you talk: one tool call per change, in the same turn the user said it
- A changed decision is an edit of it with a `reason`, never a new decision beside it
- Nothing is removed: ideas stay beside their questions, answered questions stay answered. Only the user deletes
- Ask, do not assume: a question the user has not answered stays open
- Recommend: every question you add says which answer you recommend and why
- Specifications are the user's to approve: only a plan the user marked `approved` is flushed, and only when every question of its ideas is answered
- Keep it short: an idea is a line, a question one sentence plus options; long text only in specifications

## Flush

When the user approved a plan and its questions are answered: `factory brainstorm.flush {repo, plan_name}`. The factory's planner takes it from there; continue with the `factory` skill.
