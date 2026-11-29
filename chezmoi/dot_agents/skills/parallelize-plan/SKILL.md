---
name: parallelize-plan
description: Supervise the implementation of an approved plan through the agent factory. Tracks, milestones, waves and tasks, contracts as the source of truth, a shared map in memory-store, the whole plan declared up front and then built, reviewed and merged by the factory into one central branch, without stopping for the user. Use when the user asks to implement a plan, issues or tasks with agents in parallel.
---

**Roles**

- The supervisor plans, declares and decides
- Scouts read, coders implement, the reviewer is the quality gate

**The protocol**

| Step | What happens | Section |
|---|---|---|
| Plan | cut the plan into tracks, milestones, waves and tasks | 1 |
| Set up | memory store, central branch and worktree, contract `core` | 2 |
| Scout | scouts map the code the plan touches | 3 |
| Contract | the supervisor writes the shared facts and invariants | 3 |
| Declare | every wave up front, later ones wait with `after` | 4 |
| React | end the turn, act on each factory report | 4 |
| Collect | after each merge: findings, change requests, risks | 4 |
| Finish | smoke run, approved merge, retro, final overview | 4, 8, 9 |

The run is autonomous: the rules for the supervisor and the user are in section 7.

**Simplest solution first.**

- Always look for the simplest and most maintainable solution: little code, easy to follow, one way to do a thing
- A codebase nobody can keep in their head is a cost every later task pays
- This holds for the supervisor's designs, the coders' code and the tests alike

**Where things run**

- **Coders, the reviewer and scouts run in the factory** (`agent-factory`):
  - a coder per task in its own worktree
  - gates and tests at fixed stages (section 4)
  - one commit per task
  - every task is reviewed before it merges, then the wave as a whole
  - Reach it with the `factory` tool, the MCP tool, or the CLI `factory <action> '<json>'` (`factory --help`, `factory actions <name>`)
- **Memory** is `memory-store` (CLI `memory-store`, or its MCP tools): the plan, the contracts, the map
- Nothing runs as a subagent

## Terms

| Term | What it is | In the factory |
|---|---|---|
| **Track** | An independent part of the plan | first segment of the wave's tag |
| **Milestone** | A goal inside a track, a group of waves | middle segment of the tag |
| **Wave** | The tasks that are built and reviewed together | a wave: declared once with its tasks, a branch off central, reviewed, one merge |
| **Task** | One commit: a ticket with a title and a description | one factory task that merges into the wave's branch |
| **Contract** | What agents share, as facts | `run/contract/<name>/<fact>` or `run/contract/<name>.md` in the plan's store; a wave lists the ones its coders work by |

```
central branch ◀── every approved wave merges here
│
├─ TRACK a
│   ├─ MILESTONE 1
│   │   ├─ WAVE 1   task ─▶ task       task        (tag a/1/1)
│   │   │           all done ─▶ reviewer ─▶ central
│   │   └─ WAVE 2   after a/1/1
│   └─ MILESTONE 2
└─ TRACK b
    └─ WAVE 1       task ─▶ task                   (tag b/1)
```

- **Wave and task carry the mechanics.**
  - Track and milestone are names: they make the plan readable and the board navigable, the factory enforces nothing on them
- **Order comes only from dependencies.**
  - A need for an *interface* is a contract fact and creates no order
  - A need for *finished code* creates one: `after` between tasks of a wave, `after` between waves
- A small plan is one wave
  - The tag is as deep as the plan (`<wave>`, `<track>/<wave>`, `<track>/<milestone>/<wave>`)

**Task = ticket = commit**

- **Title**: a conventional commit subject (`feat(memory): add describe op`)
  - The factory uses it as the commit message's first line
- **Description**: sections of layered bullet points: what changes and why, never how the work went
- Cut tasks so that title and description are true as the commit message
- What a coder needs beyond that (what to read, acceptance) surrounds them in the task's request

## 1. Plan

1. **Tracks**: the independent parts of the plan
2. **Milestones** per track, where they help reading the plan
3. **Tasks**: each one commit, verifiable on its own
   - each task is **easy** or **hard**
     - Easy: the request names the files and the change, nothing has to be designed (a rename, a fix with its finding, tests for existing behaviour, docs, wiring along a pilot)
     - Hard: everything else, and every pilot
     - Easy tasks run on the small model (`model: "small"`), hard ones on the big one
     - In doubt: hard
4. **Waves**: tasks that are reviewed together
   - Chains of tasks that build on each other get `after`
   - repeated work of one shape (many endpoints, many scenes): one task goes first as pilot (`after` on the others), its lessons go into the others' requests (`tasks.update`) before they start
   - **docs**: each task updates the docs its own change makes stale
   - **minor findings**: the last task of a wave fixes that wave's valid minor findings and names the ones it skips
   - **a wave that makes the factory or the gates faster** runs first as its own short round and is merged and live before the rest starts: nothing a run builds helps that run otherwise
5. **Anything the user will look at** (a screen, a layout, an output format): show a sketch and get a yes before the plan is declared
   - This is the one question to the user

## 2. Setup (once)

- **memory_store**: `memory-store create <project>/<plan> map plan run`
  - `<project>` = last segment of the repo path
  - What lives where:
    - `run/contract/` supervisor only
    - `map/<concern>` facts
    - `plan/<tag prefix>.md` the description of a track, milestone or wave, which the board shows (its first line is the title)
    - `run/feedback` facts (the agents' `feedback` tool writes them)
    - `run/retro.md`
    - `run/overview.md`
- **Central branch and worktree** through the `worktree` skill, never the user's primary checkout: every approved wave merges here
  - it starts from the primary checkout's current state
    - Uncommitted work that belongs to the plan comes along as a snapshot (`git stash create`), unrelated uncommitted work stays out; say which in the contract
  - it holds the repo's committed `factory.yaml` (`factory config.get`), and factory models are set (`factory models.get`)
  - **prove the gates before the first wave**: `gates.prove {repo, branch}`
    - `failing`: fix it on the central branch first
    - `flaky`: note the names in the core contract
- **Dependencies**: the supervisor adds them on the central branch as a commit of its own, and smoke-imports them, before the waves that need them start
- **Contract `core`** (every wave gets it):
  - services and data nobody touches
  - the agent rules (section 5), written once here, never repeated in requests

## 3. Scout, then contracts

The supervisor decides about code it has seen. Breadth comes from scouts, the lines a decision rests on the supervisor reads itself.

1. **Scout** every concern the plan needs that `memory-store ls <store>` does not show as explored: `scouts.start`
   - A scout writes `map/<concern>`: facts with `file:line`, no prose, and marks each gap between the plan and the code `MISSING`
2. **Ask the same four questions for every structure a wave shares or extends** (a registry, a table, a type, a state or event set, a shared component):
   - who else reads or writes it, and keyed by what
   - which lists enumerate its values (states, event kinds, tool names, action tables): each must be named in the contract of a wave that adds a value
   - which import or ownership rules apply between the features involved (lint boundaries, protected files)
   - which declared wave touches the same files
3. **Read what you write down.**
   - Before a fact goes into a contract, read the lines the scout cited for it (the signature, the function, the table: tens of lines, not files)
   - Anything that needs searching goes back to a scout as a question
4. **Design before the contract**: state the simplest design in two or three lines and what it would cost in code
   - If it needs a second path beside an existing one, a copy of data that already lives somewhere, or a list of fallbacks, look once more for a design that needs none
   - A case goes into a contract only when a real failure justifies it: every clause becomes code and tests
5. **Contracts** (`run/contract/<name>`): exact shapes: signatures, routes with request and response, types, env vars, the key and owner of every shared structure
   - And the **invariants**: what must hold whatever the implementation does
   - one contract per shared interface, listed by every wave that works by it; plus one per wave for what only its tasks share (which task owns which files, decisions taken)
   - a fact about code that **does not exist yet** is a promise of the wave that builds it: the wave that uses it either builds against the contract's exact shape (and its test fakes that shape, named as a fake of the contract) or waits (`after`)
     - Never let a coder guess how to detect or call it
   - a fact about **another repository's** interface cites that repository's code; waves cannot wait across repositories, so order such work yourself: declare the dependent wave when the other is merged
   - a shared function several tasks extend: its signature is a contract fact

## 4. Declare the whole plan, then react

1. **Describe**: `plan/<tag>.md` per wave (title line, what it delivers, its tasks)
   - Tracks and milestones get theirs once
2. **Declare every wave up front**, each once with all its tasks; later waves wait with `after`:
   - declare with `waves.start` (fields: see the tool). What goes into them:
     - `tag`: `<track>/<milestone>/<wave>`, as deep as the plan
     - `title`: what the wave delivers, as a conventional commit subject: a squashed wave lands under it
     - `request`: the reviewer's instructions (section 6)
     - `contracts`: the names of the contracts its coders work by
     - `overrides.branch`: the central branch
     - a task's `model`: `"small"` for an easy task
   - **a task's request**:
     - the named map memories
     - the task's description
     - what done looks like, as behaviour
     - "files of an interrupted predecessor may exist: verify them, then continue"
     - The contracts are named to the coder by the factory
   - **a request never asks for a test run**: the factory tests at fixed stages, each one only what it needs (the type check after a turn, the tests the change reaches when the task merges, every suite once before the wave merges)
     - A coder runs the one test file it is changing, through the queue (`factory slot -- <command>`), nothing more
   - **tasks that touch the same files run in sequence** (`after`), never side by side: each parallel pair costs a conflict round at merge
     - When unsure which files a task touches, order them
     - The factory keeps running tasks in step with what merges below them, resolves conflicts where both sides only added lines, and starts a conflict task for the rest
     - Two waves that share a structure both name it in their contract (see 3)
   - **one concern per task, one purpose per wave**: an addition to running work is a new task, not a message to a running coder
     - Unrelated work goes into its own wave, so one slow task does not hold the rest back
   - **no task generates load on purpose** while others run (a test loop, a benchmark): it runs alone, as its own wave
   - **check the contracts against the wave's purpose before declaring**: a rule of an earlier wave (no new feature, who writes a file) that the new wave breaks by design is changed first
   - declare through the `factory` tool, never the CLI in a script: a wave declared outside the session has no origin and reports to nobody
     - Check `waves.get` shows the wave after declaring
3. **End the turn** with one line of state
   - The factory reports into this session whatever needs the supervisor, each report starts a turn
   - Every report ends with `next:` and the actions valid now. The table holds what the report does not say:

   | Report | Do |
   |---|---|
   | a coder asks (`waiting_answer`) | read the code the question is about, decide, answer with `tasks.message`. An answer that changes a contract: `contracts.apply` first |
   | a task is `blocked` or interrupted | read why (`tasks.get`), then `tasks.message` with what to change, `tasks.retry`, or `tasks.cancel` and `waves.add` a differently cut task |
   | the wave is `rejected` | read the lines each blocker and major finding cites. Decide each, cut them into one fix task, `waves.add`. Minor findings: into the same task when it touches the file anyway, else into the closing wave |
   | the wave is `blocked` | `conflict` (two conflict tasks did not settle it): section 7 · `gates`: read the log; load or a flaky test: `waves.retry`, else `waves.add` a fix task · `infra`: fix the cause, `waves.retry` |
   | tasks can never start | their predecessor was cancelled: `waves.add` a replacement, or `waves.cancel` |
   | the reviewer notes something or started a fix task | information: act only when it changes a contract or the plan |
   | a contract change reached done tasks | decide whether a follow-up task is needed (`waves.add`) |

   - the plan changes while it runs: `tasks.update`, `waves.update`, `contracts.apply`
     - Never edit a contract another way than `contracts.apply` once waves list it
   - **a task added to a wave works on that wave's branch**: it must not depend on code merged elsewhere since the wave started
     - A fix for another wave's merged code goes into a wave declared after it
   - **a handover between tasks goes through the supervisor**: a coder that leaves a point to another task says so in its last message, and the supervisor puts it into that task's request (`tasks.update`)
     - Check every wave's list of points against its tasks' last messages before its review
   - a second rejection on the same topic: decide the rule yourself, write it into the contract as an invariant, and give the fix task that rule, not the reviewer's smallest fix
   - a factory without reports (the wave was declared outside a Pi session): dispatch `factory tasks.wait '{"wave": "<id>"}'` as a background command that wakes the session, then end the turn
4. **Collect** after a merge: the minor findings and the change requests and risks at the end of each task's last message (`waves.get`, `tasks.get`)
   - Decide each, write accepted ones into the contract, open ones into the closing wave
   - The wave shrinks to one line in its contract

**After the last wave**

1. one integrated smoke run in the central worktree (all merge gates)
2. the merge the user approved
3. then the retro
4. then the final overview

## 5. Agent rules (go into the contract `core`)

- **Done** means the behaviour the request describes is there
  - The factory runs the gates after your turn, the tests your change reaches when the task merges, and commits for you: do not run them yourself
  - Run only the test file you are changing, through `factory slot -- <command>`
- **Simple**: a contract that seems to force more code than the problem needs: ask, the contract may be wrong
- **Ask** the supervisor (`factory_ask_supervisor`) when a decision changes a contract, contradicts one, risks data, or reaches outside your files
  - Otherwise take the conservative choice and name it
  - A file another task owns: build against the contract instead, and say so
- **Scout** (`scout` tool) instead of reading code in bulk
- **Never**:
  - manifests or lockfiles (name the dependency)
  - the user's running services
  - code copied in from another branch
- **Map**: `update` a fact you found wrong, `add` what the next agent would have to rediscover
- **Last message**, state only:
  - contract change requests with exact shapes
  - points of your task you left to another task, by name
  - open risks
- **Feedback** (`feedback` tool): one call per problem with the request, the contract, the tools or the environment that cost runtime or context: `kind`, `what`, `cost`, `suggestion`

## 6. Reviewer (the wave's `request`)

The reviewer is the quality gate: no wave reaches central without its approval.

- It only sees code that passed the gates
- It gets the wave's contracts from the factory

**The reviewer's instructions name**

- **What to read**, by name:
  - the plan and docs in the repository
  - `.docs/architecture.md` and `.docs/module-map.md` where they exist
- **What the wave was meant to deliver**, point by point: a point no task delivered is a finding
- **What is accepted** and must not be reported again
- **What to judge**:
  - follows the repo's code and project standards (`AGENTS.md`) and the contracts
  - a contract that forces needless code is a finding against the contract, told to the supervisor (`notify_supervisor`)
  - correct at the edges the tests do not cover
  - test gaps: behaviour the wave adds or changes that no test would catch if it broke
  - **tests that test their own stand-in**: a stub or a hand-made node the test invented instead of the real target
  - **every list that enumerates a value the wave added** (a state, an event kind, a tool) holds it

**How the reviewer rules**

- Reject only for a blocker or major finding, each with `file:line`, an executed failing scenario where one exists, and the smallest fix
  - Minor findings are kept and reject nothing
- It never edits code
  - It may scout, give `feedback`, tell the supervisor something (`notify_supervisor`) and start up to three `fix:` tasks itself (`start_fix`) for findings that need no decision

## 7. Supervisor rules

**How to work**

- **Never wait inside a turn**, and never run a long command silently: say in one line what starts, run it in the background, end the turn
- **Evidence before cause**: when a task dies or a wave stalls, read its state, log and timestamps before naming a cause
- **Read before you rule**: the lines a finding, a question or a contract fact is about, and your own contract before a fix task that touches it
  - A fix request that contradicts a contract is the supervisor's error
- **No duplicates**: never start a replacement before the original rests

**Fixes and conflicts**

- **A hotfix of your own** in a file a running wave owns goes into that wave as a task, never as a commit on the target beside it
- **A fix outside every task's files** (a shared test helper, the environment, a gate): the supervisor makes it once on the central branch as a commit of its own; the factory brings it to the running tasks
- **A conflict the factory did not settle** (`blocked: conflict`):
  - rebase the wave's branch in a worktree of your own (never in the factory's review worktree)
  - read both sides before choosing
  - run the gates on the result (a clean merge can still lose a field: only the gates show it)
  - then `waves.retry`

**Git, processes and cleanup**

- **Git**: the factory branches and merges
  - The supervisor creates the central worktree, never pushes, never touches the primary checkout but for the approved merge; uncommitted work there is backed up under a ref first and restored after
- **A change to code a running process loads** (the factory itself, a service): merge only when nothing runs
- **Cleanup**: every unit, process and scratch worktree the run made
  - Wave and task records stay: they hold the run's cost and sessions
  - The central worktree stays

**The user**

- **User**: no reports and no questions during the run
  - Take the conservative choice and record it; the factory records every settling action as a decision (`decisions.list`)
  - The one message the user reads is the final overview

## 8. Retro (last)

- Read `run/feedback` and the reviews
- Write `run/retro.md`, one page:
  - the costliest problems as a table: problem, cost, proposed edit (this skill, `AGENTS.md`, the repo, the factory, the environment) or "no action"
  - what worked
- The user reads it when they want and asks for the edits they approve

## 9. Final overview (the last message, also saved as `run/overview.md`)

What the user needs to understand how the new system works, at a high level. It is the text they read now and look up later.

- **Content**:
  - what exists now and how its parts work together
  - how to use it
  - what behaves differently than before
  - decisions taken on the user's behalf
  - what is left open (the minor findings not closed)
  - where the central worktree is
- **Not in it**: how the run went, per-task detail, anything the user can get by asking
- **Form**: sections of bullet points
  - A section may open with two or three sentences
  - As long as the information needs, no longer
