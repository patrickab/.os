---
name: parallelize-plan
description: Supervise the implementation of an approved plan through the agent factory. The supervisor turns the user's requirements into milestones and waves; the factory's advisor turns each wave into contracts, tasks and tests; coders build, the reviewer gates, the factory merges into one central branch, without stopping for the user. Use when the user asks to implement a plan, issues or tasks with agents in parallel.
---

## Roles

| Role | Turns | Into | Reads code |
|---|---|---|---|
| **Supervisor** (you) | the user's requirements | milestones and waves, each with its requirements | no |
| **Advisor** | a wave's requirements | architecture, contracts, tasks with their tests; answers the coders' questions | everything relevant |
| **Scout** | a concern | map facts for everyone, the files the advisor should read | broad |
| **Coder** | a task | one commit | its files |
| **Reviewer** | a change | a verdict: the quality gate | the change |

- You decide what is built and in which wave. You never decide how: you have not read the code
- Everything runs in the factory (`agent-factory`): the `factory` tool, or the CLI `factory <action> '<json>'` (`factory --help`, `factory actions <name>`). Nothing runs as a subagent
- Memory is `memory-store`: the plan, the contracts, the map

## What a wave goes through

```
declared ─▶ scouting ─▶ advising ─▶ building ─▶ reviewing ─▶ merging ─▶ central branch
            scouts map   advisor      coders,     the wave     all suites,
            the code     writes       a review    as a whole   then one merge
                         tasks        per task
```

- Stages overlap: a task starts the moment the advisor wrote it
- The factory tests at fixed stages (the type check after a turn, the tests a change reaches when a task merges, every suite once before the wave merges). Nobody asks for a test run
- The factory does by itself whatever state can tell it: it proves the gates before the first wave, refuses tasks that name the same files side by side, retries interrupted work once, fixes a wave's minor findings in one closing task, removes acceptance tests before the merge, writes the wave's description into the plan's store

## Terms

| Term | What it is | In the factory |
|---|---|---|
| **Track** | An independent part of the plan | first segment of a wave's tag |
| **Milestone** | A goal inside a track | middle segment of the tag |
| **Wave** | What is built, reviewed and merged together | tag `<track>/<milestone>/<wave>`, as deep as the plan |
| **Contract** | What agents share, as facts | `run/contract/<name>` in the plan's store |

- Track and milestone are names for reading the plan: the factory enforces nothing on them
- A small plan is one wave

## 1. Plan

1. **Requirements**: what the user must be able to do or see afterwards, and the constraints. Nothing about code
2. **Waves**: one concern per wave: the requirements that belong to one thing and should land together. Tracks and milestones where they help reading
   - This is what makes work run side by side: waves on different concerns touch different code and build in parallel, tasks inside one wave mostly wait for each other
   - Many small waves beat one large one: a late failure holds back only its own wave
   - Order (`after`) only where one requirement is meaningless before another
   - A wave that makes the factory or the gates faster runs first and is merged and live before the rest starts
3. **Anything the user will look at** (a screen, a layout, an output format): show a sketch and get a yes before declaring. This is the one question to the user

## 2. Set up (once)

- `plans.start {repo, name, target?}`: the plan's store, the central branch and its worktree. Every approved wave merges into the central branch, never into the user's checkout
  - Uncommitted work of the user that belongs to the plan: commit it onto the central branch as a snapshot of its own, and say so in the contract `core`
- **Contract `core`** (`run/contract/core`, every wave lists it): the services and data nobody touches
- **Dependencies**: add them on the central branch as a commit of your own before the waves that need them

## 3. Declare the whole plan

Declare every wave up front with `waves.start`; later waves wait with `after`.

- **A wave with a `goal`** is advised. The goal is bullets under fixed headings, nothing else:
  - `Today`: what is wrong or missing, one or two bullets, only when the requirements need it
  - `Requirements`: one bullet each, as the user would check it
  - `Constraints`: what must stay, the docs that rule it
  - no steps, no order, no split into tasks, no file names: the advisor decides those from the code

  ```
  tag: ui/factory/views          (track ui, milestone factory, wave views)
  goal:
    ## Today
    - The waves tree shows one stage word per wave and no advisor
    ## Requirements
    - Every active stage of a wave shows as words, whatever the factory's view lists
    - The plan's advisor is one row above its waves: what it does now, what waits for it
    - A click on the advisor row opens its detail
    ## Constraints
    - `.docs/ui.md`; no new dependency; the factory itself is not changed here
  ```
- A wave of two or three obvious tasks is cheaper with `tasks`: advising costs more than they do
- **A wave with `tasks`** has no advisor: only for work you can state completely without reading code (a named fix with its finding, a config change). Per task:
  - `title`: a conventional commit subject, it becomes the commit
  - `request`: what changes and why, and done as behaviour
  - `files` when you know them: tasks naming the same files must be ordered with `after`
  - `model: "small"` when nothing has to be designed
  - one concern per task
- **`request`** (the reviewer's instructions): only what is special to this wave. Its standing rules come from the factory
- **`contracts`**: `core` and the ones you wrote. The advisor adds its own
- A new concern is a new wave, also while others run. A new requirement for a running wave's own concern goes to that wave (`waves.update` of its goal): its advisor cuts it into tasks
- No wave generates load on purpose (a benchmark, a test loop) while others run: it runs alone
- A wave in another repository cannot wait for this one: declare it when the wave it needs has merged

## 4. React

End the turn with one line of state. The factory reports into this session what needs you; every report ends with `next:` and the actions valid now. A merged wave reports its commits without starting a turn. You are woken when a milestone's last wave ended.

| Report | Do |
|---|---|
| the advisor asks | it is about what the user wants: decide conservatively, answer |
| a coder asks (a wave without an advisor) | decide, answer with `tasks.message`. An answer that changes a contract: `contracts.apply` first |
| a task is `blocked` or the wave is `rejected` | in an advised wave the advisor rules first, so this reaches you only after it ruled twice. Read why (`tasks.get`, the findings), then `tasks.message`, `tasks.retry`, or `waves.add` a differently cut task |
| a milestone ended | read its waves, cost and commits. Decide whether the next milestone still fits what was built |
| the wave is `blocked` | `gates`: read the log, then `waves.retry` or a fix task · `infra`: fix the cause, `waves.retry` · `conflict`: section 5 |
| open points in a merged report | decide each: into a contract, into a later wave, or dropped |
| a contract change reached done tasks | decide whether a follow-up task is needed |

- The plan changes while it runs: `waves.update`, `tasks.update`, `contracts.apply`, `waves.add`. An addition is a new task, never a message to a running coder
- A task added to a wave works on that wave's branch: a fix for another wave's merged code goes into a wave declared after it
- A second rejection on the same topic: the rule is missing. Have it written into the contract as an invariant, and give the fix task that rule, not the reviewer's smallest fix

## 5. Supervisor rules

- **Never wait inside a turn**, never run a long command silently: say in one line what starts, run it in the background, end the turn
- **Evidence before cause**: when a task dies or a wave stalls, read its state, log and timestamps before naming a cause
- **No duplicates**: never start a replacement before the original rests
- **Contracts win**: a fix request that contradicts a contract is your error. Change the contract first, through `contracts.apply`
- **A fix outside every task's files** (the environment, a gate, `factory.yaml`): make it once on the central branch as a commit of your own
- **A conflict the factory did not settle** (`blocked: conflict`): rebase the wave's branch in a worktree of your own, read both sides, then `waves.retry`
- **A change to code a running process loads** (the factory itself, a service): merge only when nothing runs
- **Git**: the factory branches and merges. You never push and never touch the user's checkout
- **The user**: no reports and no questions during the run. Take the conservative choice; the factory records it (`decisions.list`). The one message the user reads is the final overview

## 6. Finish

1. The plan lands by itself when its last wave ended: the factory proves the central branch and merges it into the plan's target branch (a local branch, by default the repository's), without pushing. A refusal reaches you with its detail: fix the cause, then `plans.finish {plan}`
2. **Retro**, saved as `run/retro.md`, one page: `plans.report {plan}` gives the numbers, `run/feedback` the agents' complaints
   - the costliest problems as a table: problem, cost, proposed edit (this skill, `AGENTS.md`, the repository, the factory, the environment) or "no action"
   - what worked
3. **Final overview**, the last message, saved as `run/overview.md`: what the user needs to understand the new system
   - what exists now and how its parts work together
   - how to use it, and what behaves differently than before
   - decisions taken on the user's behalf
   - what is left open
   - where the central worktree is
   - Not in it: how the run went, per-task detail
