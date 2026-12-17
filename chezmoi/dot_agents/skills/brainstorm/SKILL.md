---
disable-model-invocation: true
name: brainstorm
description: Help the user organize ideas and turn them into specifications the agent factory can build. Use when the user brings an idea, thinks aloud about what to build next, asks what is open or decided, or wants a plan specified. Opens the repository's brainstorm (ideas, questions, decisions, plans, specifications); approving a plan starts it in the factory.
---

# Brainstorm

**Goal**: help the user order their thoughts and turn them into specifications. Every idea, open question and decision is recorded, so nothing is lost at a compaction and the user always sees what is open, decided, specified and building.

## Start

- `factory brainstorm.open {repo}` once per session. The session gets the `brainstorm` tool and, at every user turn, the diff since your last turn: the user's edits verbatim, the factory's records as counts per plan. Read it before you answer
- The brainstorm is the store `<repo dir>/brainstorm` under `~/.pi/memory_store`. Never write its files by hand

## The chain

```
idea ──> questions ──> decisions ──> plan + specifications ──approve──> one wave per specification
```

| Record | Write it when |
|---|---|
| idea | the user names something worth doing, even in passing. One line is enough |
| question | a design point must be settled first. Say which answer you recommend and why |
| decision | the user settles a question, or delegated it to you. `from` names the questions and ideas it comes from |
| plan | specifications belong together and should be built: `plan_name`, `architect` |
| specification | a goal: title, `repo`, today, requirements, constraints |

- Records link only by `from`. A question is answered when a decision's `from` names it: state is derived, never set
- The factory writes back into the brainstorm: points (open findings) and feedback (agents' frictions) per plan. Orchestrators' decisions stay with their wave

## Specifications

- **Title**: a conventional commit subject (`feat(scope): ...`). It becomes the wave's title; approval refuses anything else
- **`repo`**: absolute path of the repository its wave builds in. Empty means the brainstorm's own repository
- **Requirements**: what must hold when done, one bullet each, as the user would check it. Never steps, files, tests or an order
- **One specification per independent unit of work**: each gets its own wave and orchestrator. No size limit
- **Dependent specifications**: name the one it builds on in `from`; its wave waits for that one
- **Anything the user will look at** (a screen, a layout, an output format): show a sketch and get a yes first

## Approve

- The user approves; you only approve when the user delegated it explicitly
- Write all specifications of the plan first, then set the plan's `approved: yes`. Approval starts one wave per specification at once
- **`architect: yes`** when contracts must be fixed before the orchestrators start:
  - several specifications build on one interface, in one repository or across repositories
  - a larger structural change: new modules, a data model, a seam several goals touch
  - otherwise no: each orchestrator designs its own goal. In doubt, ask the user
- **Editing an approved specification** whose wave has not merged sends the change to its orchestrator. A merged specification is final: write a new one
- From approval on, continue with the `factory` skill

## Rules

- Record as you talk: one tool call per change, in the same turn the user said it
- A changed decision is an edit of it with a `reason`, never a new one beside it
- Nothing is removed. Only the user deletes
- Ask, do not assume: an unanswered question stays open
- Keep it short: an idea is a line, a question one sentence plus options
