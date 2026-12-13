## Documentation and repository context

### Writing standard

Docs exist to help humans and agents develop the codebase. Test every statement: would a reader change code, find an owner, avoid a bug, or understand a contract or concept without it? If not, cut it.

The lists below are examples of that test, not complete catalogues.

**Examples of what matters**

- Where things are: ownership, source entry points, where state lives
- How things connect: data flow, persistence, integration contracts, boundaries to external systems
- What must hold: invariants, constraints, security boundaries, important limitations
- What goes wrong: failure behavior, recovery, known pitfalls
- Why it is this way: the reason behind a decision a reader would otherwise undo
- How to use it: configuration, defaults, how to run and test
- Concepts and domain terms the code assumes
- Compatibility behavior that still runs, e.g. a legacy format that is still read

**Examples of what does not**

- Cosmetic UI details: sizes, placement, colors, spacing, animation
- Implementation history: what used to be true, one-off migrations, removed features, commit narratives
- Statements of absence nobody would assume, trivia, generation metadata beyond the provenance header
- Copies of rules or commands owned elsewhere (`AGENTS.md`, runbooks, guides): link to the owner instead
- Key-by-key interaction lists, unless the keys are the contract
- What the code already says: restated signatures, line-by-line walkthroughs

**Form**

- Use tables, ASCII overviews and small snippets when clearer than text. Say each thing once, in one format and one document
- No token target or ceiling: relevant information gets the space it needs
- Verify commands, defaults, security checks, precedence and failure behavior against source before documenting them
- Every top-level module states at its top what it does, which contract it consumes and which it provides
- Index every maintained doc in the repository's `AGENTS.md`: what it covers, when to read it, when to keep it current

### Context roles

| File | Purpose |
| --- | --- |
| `.docs/module-map.md` | The repository's tree with one line per directory and file: what each is for |
| `.docs/map/<path>.md` | One page per directory and per file: what it is for, what it imports, what imports it, its public interfaces |

- Both are rendered by repo-map from the repository's map. Never edit them: a wrong line is fixed in the map
- Repository-specific guide paths and loading rules belong in that repository's `AGENTS.md`

### Repository context at the start of a task

- **Started with a brief** (factory task, subagent task): read what the brief names, nothing else from `.docs`
- **Started without one** (a session the user talks to):
  - `.docs/module-map.md` when present
  - The pages under `.docs/map/` of the directories the task touches
  - Never create absent files merely to start a task
- **A line marked `?`, `!` or `~`** is unexplored, stale or unconfirmed: verify it against source. Never treat a stale line as authority
- Load other repository guides only when relevant to the task
