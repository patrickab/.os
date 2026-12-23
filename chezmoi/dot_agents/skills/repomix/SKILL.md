---
disable-model-invocation: true
name: repomix
description: "Refresh or regenerate a repository's architecture.md and system-overview.md from its source with repomix, and render its module map with repo-map. Use for /repomix, optionally with an area to limit it to or 'regenerate'."
---

# Repomix

Bring the two hand-readable context docs back in line with the source:

- `architecture.md`: implementation contracts, boundaries, data flow, failure behavior
- `system-overview.md`: what the system does, its concepts and workflows

They live in `.docs/`, or in `docs/` when the repository keeps its docs there. Never create a second docs folder.

## Boundaries

- Write only these two files by hand. Create a missing one only when the user asked for it.
- Never edit `module-map.md` or `map/`: step 6 renders them. Report wrong or unexplored entries instead.
- No source edits, no commit unless asked.
- The docs hold hand-written knowledge a pack cannot show (reasons, pitfalls). Remove such a statement only when the source contradicts it or the thing it describes is gone.
- **Refresh** is the default: edit the docs in place.
- **Regenerate** only when the user asks for it: write both docs anew from the source. Read the old text first for reasons, pitfalls and runbooks, and check each one before carrying it over. Leave out what a module's docstring already says.

## Steps

1. **Read both docs** and the documentation rules of the repository's `AGENTS.md`. The first line names the commit of the last refresh: `git diff --stat <commit>..HEAD` shows where the drift is.

2. **Measure the pack.** Rendered docs, tests and generated code drown the source:

   ```bash
   PACK=$(mktemp -d)
   IGNORE='**/.docs/map/**,**/__tests__/**,**/*.test.*,**/tests/**,**/test/**,**/generated/**,**/vendor/**'
   repomix --compress --style markdown --ignore "$IGNORE" --token-count-tree 15000 --output "$PACK/all.md"
   ```

   - `.repomixignore` applies on top. `repomix` missing: use `npx -y repomix`.
   - Up to about 100k tokens: read the pack whole.
   - Above: never read it whole. Pack one area at a time with `--include '<dir>/**'`, along the sections of `architecture.md`, and split an area that is still too large.

3. **Verify every statement** of both docs against the source, section by section. The pack finds the owner; compressed code drops function bodies, so confirm behavior, defaults, limits and security rules in the file itself.
   - Large repository: give each read-only subagent one group of sections and its source directories. It returns, per wrong statement, the quoted text, the correction and the evidence as `file:line`. Check the evidence before editing.

4. **Find what is missing**: a subsystem, process, store or external boundary in the pack that neither doc mentions. Add it only when a reader would otherwise change the wrong place or break a contract.

5. **Edit.** Say each thing once: contracts in `architecture.md`, concepts in `system-overview.md`, linked to each other. Follow the style already there. Replace the whole provenance header with one line:

   ```text
   <Refreshed|Generated> from <short commit> on <YYYY-MM-DD> with /repomix.
   ```

   When only an area was refreshed, name it in that line and keep the previous line.

6. **Render the map**: `repo-map render <repository root>` writes `module-map.md` and `map/` into `.docs/`. Skip it when the repository does not track them.

7. **Check and clean up**: every path and link the docs name exists, links from other docs to their headings still resolve, `git status` shows only the two docs and the map, `rm -r "$PACK"`.

8. **Report** what was wrong, what was added, what stayed unverified, and stale map entries worth a scout.
