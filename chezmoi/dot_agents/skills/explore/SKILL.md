---
disable-model-invocation: true
name: explore
description: "Send many scouts through a repository to find problems worth fixing, have others judge every finding, and render a ranked report to plan from. Use for /explore, optionally with a goal and the areas to limit it to."
---

# Explore

An **exploration** is one search with a goal and a yardstick. Finders propose **findings**, judges settle them, and the **report** holds what was confirmed. The store is `memory-store exploration` (`memory-store exploration --help`).

## Boundaries

- Change no source file and start no wave: the result is a report and a proposal.
- You run the store. Scouts cannot write: they return findings and verdicts as JSON lines, you load them.
- A finder never judges its own finding.
- Low impact is not recorded.

## Steps

1. **Agree with the user** before any scout starts:
   - Goal: what the exploration is to find out
   - Yardstick: when a finding is worth recording. Default: runtime speed and memory first, then a lean, extensible architecture. Much complexity for a modest gain is rejected. No behavior changes
   - Areas, and the number of scouts with a rough cost

   Say so when running work is about to change the same code: its findings would be outdated.

2. **Start it.** An existing name is refused, so pick a new one:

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

5. **Load each report** when it arrives. A refused line names its error: fix the format, never the content.

   ```bash
   grep -h '^{"title"' ~/.pi/agent/factory/scouts/*/<scout id>*/report.md | while IFS= read -r finding; do
     memory-store exploration add "$E" --data "$finding"
   done
   ```

6. **Judge.** Fresh scouts, about ten findings each, grouped by area so that duplicates meet. Put the findings with their id and seq into the concern (`memory-store exploration list "$E" <finding id>` shows one in full). A judge rereads the source and assumes the finding is wrong until the code proves it. It answers one verdict per finding, in the verdict format below. Load them:

   ```bash
   grep -h '^{"id"' ~/.pi/agent/factory/scouts/*/<scout id>*/report.md | while IFS= read -r verdict; do
     memory-store exploration judge "$E" "$(jq -r .id <<<"$verdict")" --seq "$(jq -r .seq <<<"$verdict")" --data "$(jq -c .verdict <<<"$verdict")"
   done
   ```

   Then look for duplicates across areas yourself in `memory-store exploration list "$E" --status confirmed`.

7. **Report.** `memory-store exploration list "$E" --status proposed` must be empty. Render with `memory-store exploration report "$E"` into a file outside the repository and check the critical findings in the source yourself. Tell the user:
   - The confirmed findings by rank, the most valuable first
   - Which waves you propose from them, and in what order
   - What was not covered: areas skipped, scouts that failed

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
{"id": "finding-3", "seq": 1, "verdict": {"status": "confirmed", "status_reason": "...", "rank": "high"}}
```

- `status`: `confirmed`, `rejected`, or `duplicate` with `"duplicate_of": "finding-1"`, which must not be a duplicate itself
- `status_reason` is always required and names what in the source decided it
- `rank` only when it changes. A finding of low impact is `rejected`
