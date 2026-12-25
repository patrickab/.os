---
disable-model-invocation: true
name: explore
description: "Send many scouts through a repository to find what is worth changing, have others judge every finding, then decide on the open ones with the user and settle or close them. Use for /explore, optionally with a goal and the areas to limit it to."
---

# Explore

An **exploration** is one search with a goal and a yardstick, kept in one log (`memory-store exploration --help`). It has three phases:

1. **Scout**: finders propose findings
2. **Judge**: others confirm or reject every one of them. Always, whatever the kind
3. **Decide**: the user looks at what was confirmed. Each finding is **open** until it is **settled** (done) or **closed** (not wanted)

## Boundaries

- Change no source file before the user decided on the findings.
- You run the store. Scouts cannot write: they return findings and verdicts as JSON lines, you load them.
- A finder never judges its own finding.
- Low impact is not recorded.

## Batches

A large exploration, more than about eight areas or 40 findings, runs in batches. The log carries the state, not your context.

- **Size**: one area per finder, about ten findings per judge. Split an area a scout cannot read in full
- **Trial first**: one finder, later one judge. Check its result in the source and correct the concern before you send the rest
- **Rolling**: keep four scouts running. Load each report as it arrives, then start the next one
- **Judge early**: once an area's findings are loaded, its judges can start while other areas are still being searched. The search across modules waits until all areas are loaded
- **Check each batch**: areas or findings without a result get one more scout, then are named to the user as not covered
- **Resume from the log**: `memory-store exploration overview "$E"` lists under "Waiting for a judge" what is left to judge, also duplicates whose original was rejected. Never judge from a list you remember. An area of the goal without any finding in `list "$E" --all` may not have been searched: search it again or name it as not covered
- **Duplicates last**: judges only see their own group, so compare the confirmed findings across areas once all batches are in

## Steps

1. **Agree with the user** before any scout starts:
   - Goal: what the exploration is to find out
   - Yardstick: when a finding is worth recording. Default: runtime speed and memory first, then a lean, extensible architecture. Much complexity for a small gain is rejected, a small gain from a small change can stay. No behavior changes
   - Areas, and the number of scouts with a rough cost

   Say so when running work is about to change the same code: its findings would be outdated.

2. **Start it.** Name the areas in `goal`, so that the log shows what was to be searched. An existing name is refused, so pick a new one:

   ```bash
   E=<repository>/explorations/<name>
   memory-store exploration start "$E" <<'JSON'
   {"goal": "...", "yardstick": "...", "repository": "<absolute path>"}
   JSON
   ```

3. **Find by area.** Split the repository into areas one scout can read in full, along the module map. Fix the area names now and use them everywhere: the report groups by them. Send one `scout` per area with `length: "full"`, one trial scout first. At most four run at once, more queue. Each concern holds:
   - The goal, the yardstick and the area
   - "Read the source, not only the map. A wrong statement of the map is a finding of kind `map error`"
   - The finding format below

4. **Find across modules.** Fresh scouts, each following one workflow from end to end, such as "a message is sent". They look for what no single area shows: the same thing solved twice, a missing abstraction, work repeated along the way. Give them the titles found so far, so they do not report them again.

5. **Load each report** once, when it arrives. A refused line names its error: fix the format, never the content. After an interruption compare its titles with `memory-store exploration list "$E" --all` first: `add` does not notice repeats.

   ```bash
   grep -h '^{"title"' ~/.pi/agent/factory/scouts/*/<scout id>*/report.md | while IFS= read -r finding; do
     memory-store exploration add "$E" --data "$finding"
   done
   ```

6. **Judge.** Fresh scouts, about ten findings each, grouped by area so that duplicates meet. Put the findings with their id and seq into the concern (`memory-store exploration list "$E" <finding id>` shows one in full). A judge assumes the finding is wrong until the source proves it, and answers two questions:
   - Is it true? For a bug or a performance finding that means reproducing or measuring it, for any other rereading the code and its callers
   - Is it worth it? It weighs the gain in real use against the complexity the change adds, and checks that the proposed change does no harm

   One verdict per finding, in the verdict format below. Load them:

   ```bash
   grep -h '^{"id"' ~/.pi/agent/factory/scouts/*/<scout id>*/report.md | while IFS= read -r verdict; do
     memory-store exploration judge "$E" "$(jq -r .id <<<"$verdict")" --seq "$(jq -r .seq <<<"$verdict")" --data "$(jq -c .verdict <<<"$verdict")"
   done
   ```

   Then look for duplicates across areas yourself in `memory-store exploration list "$E" --status confirmed`.

7. **Decide with the user.** Nothing may be left under "Waiting for a judge" in `memory-store exploration overview "$E"`. Check the critical findings in the source yourself, then summarize the overview: by category, the most valuable first, each with its number, gain and complexity, and what was not covered. gigachad shows the same overview under Findings in the top bar. Then act on the user's word:

   ```bash
   memory-store exploration close "$E" 3 8 12 --reason "..."                       # not wanted
   memory-store exploration settle "$E" 5 7 --commit <commit on the default branch> --reason "..."   # done
   memory-store exploration reopen "$E" 5                                           # still there after all
   ```

   - "I want this": make the change. Settle the finding once the change is on the default branch and you saw there that the problem is gone, with the commit of that checkout
   - "Not this": close it with the user's reason
   - What is still open is what `overview` lists. Never answer that from memory

## Formats

Copy the matching part into the concern. Every entry is **one line** of plain JSON at the start of a line, at the end of the report, outside any list or code block.

**Finding**

```text
{"title": "...", "kind": "...", "area": "...", "file": "src/a.ts", "line": 42, "evidence": "...", "proposed_change": "...", "expected_gain": "...", "added_complexity": "...", "rank": "..."}
```

- All fields are required. `title` comes first
- `kind`: `bug`, `security`, `performance`, `structure` or `map error`
- `file` is relative to the repository's root, `line` a whole number
- `evidence` quotes the code. State only what the source shows, and say in `expected_gain` whether it was measured or estimated
- `rank`:
  - `critical`: data loss, a security hole, or a bottleneck that slows the whole system
  - `high`: a clear gain on a frequently used path, or one abstraction that replaces several copies
  - `medium`: a real but local gain at little added complexity
- Nothing worth recording is a valid result

**Verdict**

```text
{"id": "finding-3", "seq": 1, "verdict": {"status": "confirmed", "status_reason": "...", "gain": "high", "complexity": "small", "rank": "high"}}
```

- `status`: `confirmed`, `rejected`, or `duplicate` with `"duplicate_of": "finding-1"`, which must not be a duplicate itself
- `status_reason` is always required and names what in the source decided it
- `gain` and `complexity`: `high`, `medium` or `small`, the judge's own weighing. Both are required to confirm; a small gain at high complexity is refused: reject it
  - `gain`: high = users or every agent run notice it, medium = noticeable on one path, small = local tidiness
  - `complexity`: high = a new concept or several modules change, medium = one module changes, small = a few lines, or less code than before
- `rank` only when it changes. A finding of low impact is `rejected`
