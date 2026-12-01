---
name: factory
description: Supervise the implementation of an approved plan through the agent factory. The supervisor writes the user's requirements as goals into a plan file; the factory's planner cuts them into waves, an orchestrator per wave designs contracts, tasks and tests, coders build, the reviewer gates, the factory merges and lands the plan, without stopping for the user. Use when the user asks to implement a plan, issues or tasks with agents in parallel.
---

## 0. Brainstorm first

Load the `brainstorm` skill: it opens the repository's brainstorm and turns ideas into specifications. A plan's goals are the specifications of an approved plan, flushed by `brainstorm.flush`; write goals by hand with `plans.write` only for work that never went through the brainstorm.

## Roles

```
user ↔ supervisor ↔ planner ↔ orchestrators + scouts ↔ coders ↔ reviewer
```

| Role | Turns | Into | Reads code |
|---|---|---|---|
| **Supervisor** (you) | the user's requirements | the plan file: goals in order | no |
| **Planner** | the plan file and the map | the execution plan: waves, their order, what runs side by side, a reading list per wave | only for the cut |
| **Orchestrator** (one per wave, side by side) | a wave | architecture, contracts, tasks with their tests; answers its coders | what it decides on |
| **Scout** | a concern | map facts for everyone | broad |
| **Coder** | a task | one commit | its files |
| **Reviewer** | a change | a verdict: the quality gate | the change |

- You say what the user wants. You never say how, in which wave, in which order or with which tests: you have not read the code
- Everything runs in the factory (`agent-factory`): the `factory` tool, or the CLI `factory <action> '<json>'` (`factory --help`, `factory <action> --help`). Nothing runs as a subagent
- The factory does by itself whatever state can tell it: it starts the planner and the orchestrators, declares each wave when it can start, tests at fixed stages, retries interrupted work once, fixes a wave's minor findings, removes acceptance tests, keeps the list of open points, lands the plan

## The fast lane

For a quick result that needs no thorough planning, start one task in the fast lane: `tasks.start` with `lane: "fast"`, plus the `role` (`coder`, or `documenter` for pure writing), `tier` and `thinking` you choose per call.

- Fits: straightforward UI changes; specific code edits the user names (e.g. wrap three functions into a class); changes to text, documentation, skills and prompts; small features (e.g. a line chart of cumulative cost over 7, 30, 90 or 360 days for a given dataframe)
- Tier (`mini|small|big`, no `huge`): `mini` for plain, local edits (a key, a label, a style value, a docs line), `small` for styling, judgement or pattern-following, `big` for new behaviour across several files
- `mini` needs its model in the factory models list (`models.set`), else `tasks.start` is refused; waves never use it
- Skipped: planner, architect, orchestrator, review, tests and gates in the round
- Still happens:
  - The agent gets a reduced system prompt and the module map in its first message
  - When it ends, the change merges onto the branch checked out where `tasks.start` ran
  - The type check runs after the merge: a failure resumes the same session to fix it, and the fix merges the same way
  - A failure that persists blocks the task: you get its notice
- Everything larger goes through a plan

## What a plan goes through

```
plan file ─▶ planning ─▶ per wave, side by side:
goals        planner      orchestrating ─▶ building ─▶ reviewing ─▶ merging ─▶ central branch ─▶ landed
             scouts map   orchestrator     coders,     the wave     all suites,                  when the last
             the code,    writes           a review    as a whole   then one merge               wave ended
             cuts waves   contracts,       per task
                          tasks, tests
```

- Stages overlap: a task starts the moment its orchestrator wrote it
- The factory tests at fixed stages (the type check after a turn, the tests a change reaches when a task merges, every suite once before the wave merges). Nobody asks for a test run

## Terms

| Term | What it is | In the factory |
|---|---|---|
| **Goal** | One thing the user wants, as requirements. You write it and report by it | an entry of the plan file, with an id |
| **Execution plan** | The planner's cut of the goals into waves, with their order | `plans.get` shows it; waves not started are `planned` |
| **Wave** | What is built, reviewed and merged together | tag `<milestone>/<wave>`, formed by the planner |
| **Milestone** | A group of waves. When its last wave ended you and the planner get a turn | first segment of the tag |
| **Contract** | What agents share about a design, as facts | `run/contract/<name>` in the plan's store, written by orchestrators |
| **Map** | Facts about the code, by subject, for every agent | written by scouts and orchestrators, curated by the planner |
| **Open point** | A finding or note nobody handled yet | `plans.report` lists them |

## 1. Write the goals

A goal is one thing the user wants, as the user would check it. Nothing else.

```
id: settings
title: The factory settings set model tiers and roles
today:
  - The settings dialog knows two models and no roles
requirements:
  - The dialog sets the three model tiers
  - It sets the tier of each role and shows default or own
constraints:
  - `.docs/ui.md`; no new dependency
```

- `today`: what is wrong or missing, only when the requirements need it
- `requirements`: one bullet each, observable
- `constraints`: what must stay, the docs that rule it
- Never in a goal: steps, an order, a split into tasks, file names, tests
- Order the goals as you assume they are built. The planner may cut and order differently
- `tasks` of a goal (written tasks) only for work you can state completely without reading code: a named fix with its finding, a config change. Title as a conventional commit subject, the request says what changes and why
- **Anything the user will look at** (a screen, a layout, an output format): show a sketch and get a yes first. This is the one question to the user

## 2. Start

1. `plans.start {repo, name, target?}`: the plan's store, the central branch and its worktree. One plan per repository; a plan in another repository that needs this one's result starts when this one has landed
   - Uncommitted work of the user that belongs to the plan: commit it onto the central branch as a snapshot of its own, and say so in the contract `core`
2. **Contract `core`** (`run/contract/core` in the plan's store): the services and data nobody touches, and the plan's rules for every agent
3. **Dependencies**: add them on the central branch as a commit of your own
4. `plans.write {plan, goals}`: always the whole list. The planner takes its turn, the factory declares the waves and starts their orchestrators. You are told the execution plan in a few lines; nothing waits for you

## 3. Change the plan

| Change | Action |
|---|---|
| A new or changed requirement | `plans.write` with the whole list. Started waves serving a changed goal get it, the planner plans the rest |
| Order or grouping of waves not started | `plans.arrange {plan, waves}`, or without `waves` to let the planner plan again |
| A task of a wave with written tasks | `waves.add`, `tasks.update`, `tasks.cancel` directly |
| A task of an orchestrated wave | say what is wanted with `waves.message`; its orchestrator decides how |

- A started wave is never regrouped. A merged wave is never changed: the fix is a new goal
- Change a running wave (its goal, tasks, contracts) only in an emergency: it would build something wrong. Every change wakes its orchestrator and notifies its coders. Everything else is a follow-up wave; collect refinements and write them once
- Never message a running coder with new work

## 4. React

End the turn with one line of state. The factory reports into this session what needs you; every report ends with `next:` and the actions valid now. A merged wave reports its commits without starting a turn. You are woken when a milestone's last wave ended.

| Report | Do |
|---|---|
| an orchestrator asks | it is about what the user wants: decide conservatively, answer with `waves.message`. It names its default: answer only to change it |
| a task is `blocked` or a wave `rejected` | the orchestrator rules first, so this reaches you only after it ruled twice. Read why, then `waves.message` or `plans.write` |
| a milestone ended | `plans.get`: goals, waves, cost, commits. Decide whether the goals after it still fit what was built |
| the planner's turn failed | read why, then `plans.arrange {plan}` |
| the wave is `blocked` | `gates`: read the log, then `waves.retry` · `infra`: fix the cause, `waves.retry` · `conflict`: section 5 |
| open points | `plans.report` lists them. Decide each: a new goal, or `points.close` |

## 5. Supervisor rules

- **You never read code and never edit files**, unless the user explicitly asks you to. Your context is the high-level summaries: `.docs/module-map.md` and `.docs/architecture.md` of the repository, read once at the start, then the factory's answers
- **Questions about the code go to a scout**: `scout` with `tier: "mini"` for lookups (where a key, label or value lives, which file owns what, when something changed; only your scouts may use mini), `small` (default) when the answer needs judgement or feeds a design. One scout with several questions rather than many tool calls of your own
- **Small code fixes go to the fast lane**: `tasks.start {lane: "fast", role, tier, thinking, request}`. Pick the tier as in the fast-lane section. A follow-up to a done fast-lane task is `tasks.message {id, text}`: it resumes the same agent
- **Never wait inside a turn**, never run a long command silently: say in one line what starts, run it in the background, end the turn
- **Evidence before cause**: when a task dies or a wave stalls, read its state, log and timestamps before naming a cause
- **No duplicates**: never start a replacement before the original rests
- **Contracts are the orchestrators'**: you write only `core`. A fix request that contradicts a contract is your error
- **A fix outside every task's files** (the environment, a gate, `factory.yaml`): make it once on the central branch as a commit of your own
- **A conflict the factory did not settle** (`blocked: conflict`): rebase the wave's branch in a worktree of your own, read both sides, then `waves.retry`
- **A change to code a running process loads** (the factory itself, a service): build it in a clone that does not run, deploy when nothing runs
- **Git**: the factory branches and merges. You never push and never touch the user's checkout
- **The user**: no reports and no questions during the run. Take the conservative choice; the factory records it (`decisions.list`). The one message the user reads is the final overview

## 6. Finish

1. The plan lands by itself when its last wave ended: the factory proves the central branch and merges it into the plan's target branch (a local branch), without pushing. A refusal reaches you with its detail: fix the cause, then `plans.finish {plan}`
2. **Retro**, saved as `run/retro.md`, one page: `plans.report {plan}` and `run/report.md` give the numbers by goal and wave (thinking level, orchestrator tokens, review outcome), `run/feedback` the agents' complaints
   - the costliest problems as a table: problem, cost, proposed edit (this skill, `AGENTS.md`, the repository, the factory, the environment) or "no action"
   - what worked
3. **Final overview**, the last message, saved as `run/overview.md`: what the user needs to understand the new system
   - what exists now and how its parts work together
   - how to use it, and what behaves differently than before
   - decisions taken on the user's behalf
   - what is left open
   - where the central worktree is
   - Not in it: how the run went, per-task detail
