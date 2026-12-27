---
disable-model-invocation: true
name: explore
description: "Send many scouts through a repository to find what is worth changing, have explainers check every finding, then decide on the open ones with the user and settle or close them. Use for /explore, optionally with a goal and the areas to limit it to."
---

# Explore

An **exploration** is one search with a goal and a yardstick, kept in one log (`memory-store exploration --help`). It has three phases:

1. **Scout**: finders report problems with evidence. They propose no changes
2. **Explain**: an explainer checks every finding in the source, closes what does not hold or is not worth it, merges duplicates and explains the critical and high ones with solutions. Always, whatever the category
3. **Decide**: the user looks at what is left. Each finding is **open** until it is **settled** (done) or **closed** (not wanted)

## Boundaries

- Change no source file before the user decided on the findings.
- You run the store. Scouts cannot write: finders return findings as JSON lines, explainers one JSON block, you load both.
- A finder never checks its own finding.
- The explainer may close findings on the user's behalf, always with a reason. One the user reopened stays open.
- Low impact is not recorded.

## Batches

A large exploration, more than about eight areas or 40 findings, runs in batches. The log carries the state, not your context.

- **Size**: one area per finder, about ten findings per explainer. Split an area a scout cannot read in full
- **Trial first**: one finder, later one explainer. Check its result in the source and correct the task before you send the rest
- **Rolling**: keep four scouts running. Load each report as it arrives, then start the next one
- **Explain early**: once an area's findings are loaded, its explainers can start while other areas are still being searched. The search across modules waits until all areas are loaded
- **Check each batch**: areas or findings without a result get one more scout, then are named to the user as not covered
- **Resume from the log**: `memory-store exploration overview "$E"` lists under "Not checked yet" what is left. Never work from a list you remember. An area of the goal without any finding in `list "$E" --all` may not have been searched: search it again or name it as not covered

## Steps

1. **Agree with the user** before any scout starts:
   - Goal: what the exploration is to find out
   - Yardstick: when a finding is worth recording. Default: runtime speed and memory first, then a lean, extensible architecture. No behavior changes
   - Areas, and the number of scouts with a rough cost

   Say so when running work is about to change the same code: its findings would be outdated.

2. **Start it.** Name the areas in `goal`, so that the log shows what was to be searched. An existing name is refused, so pick a new one:

   ```bash
   E=<repository>/explorations/<name>
   memory-store exploration start "$E" <<'JSON'
   {"goal": "...", "yardstick": "...", "repository": "<absolute path>"}
   JSON
   ```

3. **Find by area.** Split the repository into areas one scout can read in full, along the module map. Fix the area names now and use them everywhere. Send one scout per area (`spawn_subagent`, type `scout`, `params: {length: "full"}`), one trial scout first. At most four run at once, more queue. Each `task` holds:
   - The goal, the yardstick and the area
   - "Read the source, not only the map. A wrong statement of the map is a finding of category `map error`"
   - "Report problems, not solutions"
   - The finding format below

4. **Find across modules.** Fresh scouts, each following one workflow from end to end, such as "a message is sent". They look for what no single area shows: the same thing solved twice, a missing abstraction, work repeated along the way. Give them the titles found so far, so they do not report them again.

5. **Load each report** once, when it arrives. A refused line names its error: fix the format, never the content. After an interruption compare its titles with `memory-store exploration list "$E" --all` first: `add` does not notice repeats.

   ```bash
   grep -h '^{"title"' ~/.pi/agent/factory/scouts/*/<scout id>*/report.md | while IFS= read -r finding; do
     memory-store exploration add "$E" --data "$finding"
   done
   ```

6. **Explain.** Fresh explainers (`spawn_subagent`, type `explainer`), about ten findings each, grouped by area so that duplicates meet. `brief` prints the whole instruction with the findings in full and every other open one to compare with. Its output is the `task`: add nothing and shorten nothing. Several explainers can run at once on different findings.

   ```bash
   C=$(git -C <absolute path> rev-parse HEAD)   # keep it: explain needs the commit the brief named
   memory-store exploration brief "$E" 3 4 7 --commit "$C"
   ```

   Store its answer, the last `json` block of the report, with the same ids and commit:

   ```bash
   awk '/^```json$/{b="";i=1;next} /^```$/{if(i){l=b;i=0};next} i{b=b $0 "\n"} END{printf "%s",l}' \
     ~/.pi/agent/factory/scouts/*/<scout id>*/report.md |
     memory-store exploration explain "$E" 3 4 7 --commit "$C"
   ```

   Exit 1 names the findings without a usable outcome. The others are stored: give only the missed ones to a fresh explainer.

7. **Decide with the user.** Nothing may be left under "Not checked yet" in `memory-store exploration overview "$E"`. Check the critical findings in the source yourself, then summarize the overview: by category, the highest impact first, each with its number, gain, complexity and recommended solution. Name what was not covered and how many the explainers closed. gigachad shows the same findings under Findings in the top bar. Then act on the user's word:

   ```bash
   memory-store exploration close "$E" 3 8 12 --reason "..."                       # not wanted
   memory-store exploration settle "$E" 5 7 --commit <commit on the default branch> --reason "..."   # done
   memory-store exploration reopen "$E" 5                                           # still there after all, or closed wrongly
   ```

   - "I want this": make the change. Settle the finding once the change is on the default branch and you saw there that the problem is gone, with the commit of that checkout
   - "Not this": close it with the user's reason
   - What is still open is what `overview` lists. Never answer that from memory

8. **Clean up an old exploration**, when its open findings may be outdated: `brief "$E" --clean-up --commit "$C"` and `explain ... --clean-up` only check whether they still hold.

## Finding format

Copy it into the concern of every finder. Each finding is **one line** of plain JSON at the start of a line, at the end of the report, outside any list or code block.

```text
{"title": "...", "category": "...", "impact": "...", "area": "...", "problem": "...", "evidence": [{"file": "src/a.ts", "line": 42}]}
```

- All fields are required. `title` comes first
- `category`: `bug`, `security`, `data-loss`, `performance`, `structure` or `map error`
- `impact`:
  - `critical`: data loss, a security hole, or a bottleneck that slows the whole system
  - `high`: users or many agent runs notice it, or several copies of the same logic drift apart
  - `medium`: real but local
- `problem`: what goes wrong, when, and whom it hits. State only what the source shows, and say whether a number was measured or estimated. No proposed change
- `evidence`: at least one entry, each `{"file", "line"}` or `{"command", "input" and/or "output"}`. `file` is relative to the repository's root, `line` a whole number
- `boundary`, only for `structure` findings about how folders depend on each other: a list of at least two folders
- Nothing worth recording is a valid result
