---
disable-model-invocation: true
name: factory
description: Supervise the agent factory from an approved brainstorm plan to the user's final report. Approval starts one wave per specification; an orchestrator per wave designs contracts and tasks, coders build, reviewers gate, the factory merges and lands the plan without stopping for the user. Also the fast lane for small changes. Use when the user asks to implement a plan, a specification, issues or a quick fix with agents.
---

## Before

Load the `brainstorm` skill: work starts there. A plan's goals are its specifications; approving the plan starts it.

## Roles

```
user ↔ supervisor ↔ orchestrator per goal + scouts ↔ coders ↔ reviewers
                    architect (only when the plan asks)
```

| Role | Turns | Into |
|---|---|---|
| **Supervisor** (you) | what the user wants | ideas, decisions, specifications; answers to orchestrators; the final report |
| **Architect** | an approved plan with `architect: yes` | the contracts its waves share, before the orchestrators start |
| **Orchestrator** (one per wave) | a specification | contracts, tasks with their tests; answers its coders, rules on blocks |
| **Scout** | a concern | facts in the repository's map |
| **Coder** | a task | one commit |
| **Reviewer** | a change | a verdict |

- You say what the user wants, never how, in which order or with which tests: you have not read the code
- Everything runs in the factory: the `factory` tool, or `factory <action> '<json>'`. `help` explains any action. Nothing runs as a subagent
- The factory does by itself whatever state tells it: starts waves and orchestrators, tests at fixed stages (type check after a turn, the reached tests at a task's merge, every suite before a wave merges, a red suite rerun on the base), retries interrupted work once, fixes a plan's minor findings once, lands the plan, runs the repository's `after_land` hook (deploy)

## Terms

| Term | What it is |
|---|---|
| **Wave** | one specification being built, reviewed and merged as a whole; tag `<plan>/<specification id>` |
| **Contract** | facts agents share about a design, in the plan's store |
| **Map** | the module map of every file with its note's summary and state (`?` unexplored, `!` stale, `~` an import changed), one page per directory with its stored overview, and one note per file; notes and overviews are written by scouts and coders; read it with `map_read`, browse it with `repo-map <name>` |
| **Open point** | a finding nobody acted on; a `point` record in the brainstorm |
| **Plan summary** | what the factory delivers when a plan lands: per goal what was built (goal, commit subjects), deviations from the specification, what changes for the user, breaking changes and migrations, follow-ups, frictions, cost and time |

## While a plan runs

You are woken only when (a) a plan is done, (b) something went wrong, or (c) an agent addresses you. Everything else is readable on demand (`waves.get`, `tasks.get`, `plans.report`) and arrives at most as one line.

| Wake | Do |
|---|---|
| an orchestrator asks | decide as the user would, conservatively; answer with `waves.message`. It names its default: answer only to change it |
| a coder asks (fast lane) | answer with `tasks.message` |
| two waves depend on each other's shape | relay: give both the same shape, name the one that wins |
| a wave or task `blocked` | read its state and log first, then `waves.message`, `waves.retry` or a fix in the fast lane |
| the user changes a requirement | edit the specification: the change reaches the running wave. A merged one: write a new specification |
| plan done | see Finish |

## The fast lane

One task, no orchestrator and no review, gated before it merges: `tasks.start {repo, lane: "fast", title, request, tier?, thinking?}`.

- Fits: UI tweaks, named code edits, text, docs, skills, prompts, small features, one-time scripts
- Tier: `mini` plain local edits, `small` judgement or pattern-following, `big` new behaviour across files
- **Never on files a running plan changes**: it causes landing conflicts. Wait for the plan
- A follow-up to a done task: `tasks.message {id, text}` resumes the same agent
- A report that describes work is not proof: check the task merged (`why: merged`) before relying on it

## Supervisor rules

- **Never read code or edit files** unless the user asks. Questions about code go to a scout: `spawn_subagent` with type `scout` (`tier: "mini"` for lookups, `small` for judgement); fixes go to the fast lane or a specification
- **Specifications state what was discussed with the user**: the purpose, what must hold and the limits the user named. Nothing more: no list of cases, no demand of exactness and no design the user did not ask for. A list is followed item by item, so add one only where every item is wanted. How it is built is the orchestrator's and the coders' work
- **A feature of significant effort and disproportionate benefit is not specified as asked**: tell the user what drives the effort, and propose to reconsider it or a cheap alternative with similar gain
- **Never wait inside a turn**: say what starts, end the turn, the wake brings the result
- **Evidence before cause**: read state, logs and timestamps before naming a cause
- **No duplicates**: never start a replacement before the original rests
- **One-time scripts** (`scripts/migrate-*.ts` named in the summary): run them when no wave runs, check the exit code, then delete them in a commit
- **A conflict the factory did not settle**: ask the user before resolving it by hand
- **Git**: the factory branches, merges, lands and pushes. You never touch the user's checkout
- **The user** gets no messages during a run unless (b) or (c) needs them

## Finish

When the plan summary arrives:
1. Run its migrations as above
2. Turn open points and follow-ups into ideas in the brainstorm, as proposals
3. Report to the user, short:
   - what is new and how to try it
   - deviations from the specification, and decisions taken on their behalf that need a look
   - breaking changes and migrations run
   - frictions that point to the next improvement
   - cost and time
