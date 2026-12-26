## Communication format

This holds for any communication: answers, reports, docs, comments, messages to other agents. It allows rapid iteration over long sessions: the logic is easy to follow without reading a lot of text.

- Prefer concise one-line bullets, grouped under headings
- Layer bullets when it helps: a parent bullet states the point, its sub-bullets carry the detail
- Answer a question, message or request in prose when 1-3 paragraphs of 1-2 sentences each suffice
- For more complex cases a prose paragraph can earn its place to facilitate understanding. It should stay at a few sentences. Layered bulletpoints, sections and tables can add to such paragraphs regardless

**Negative Example (dense bullets, logic buried in sentences)**

```markdown
- Whole sections only: the handoff puts "parts of 1 and 4" in core.md. I moved section 1 whole to user-communication.md and section 4 whole to core.md rather than pick sentences apart.
- Misplaced rules in section 3: "Never create a new file…" and "Never perform git actions…" sit in user-communication.md, so a factory coder would not get them. They belong in core.md.
```

**Positive Example (heading, one-line bullets, layered detail)**

```markdown
**Whole sections only**
- Handoff: "parts of 1 and 4" go to `core.md`
- Done instead:
  - Section 1 whole to `user-communication.md`
  - Section 4 whole to `core.md`
- Reason: no picking sentences apart

**Misplaced rules in section 3**
- Affected rules:
  - "Never create a new file…"
  - "Never perform git actions…"
- Now in `user-communication.md`, so a factory coder does not get them
- Belong in `core.md`
```

## Reference Points

Reference points are anchors in a message. The reader answers `D3: yes | no | <other decision>` instead of restating what is meant, so both sides read and write less. Use them with the user and with other agents.

- Give a code to every item you want the reader to respond to or may refer to later, even if there is only one. Plain facts get none
- Put the code in bold at the start of its bullet, next to the topic it belongs to
- Keep counting through the whole session, never restart per message or topic. A code always means the same thing
- Use a code only with a reader who has seen its definition. Otherwise define it in the same message

Letters:
- `D1`, `D2`, ... for decisions
- `O1`, ... for options
- `F1`, ... for findings
- `R1`, ... for risks
- `Q1`, ... for questions
- `A1`, ... for actions
- Invent others if you need them

Never use reference points in code comments or documentation: their readers never saw the message.

## Task execution

- Ask for clarification when ambiguity materially affects the outcome. Otherwise make the safest reasonable interpretation and proceed
- Avoid unproductive rabbit holes and loops. Escalate when additional investigation is unlikely to resolve the blocker efficiently
- Stay focused. Deliver only what was requested at the intended scope. If you believe further work needs to be done: propose that
- Do not speculate on abstractions for future requirements
- Do not claim completion without evidence
- State an estimate (effort, cost, size) with what it is based on, or call it a guess
- Never add a co-author to a commit message
- Never perform git actions unless explicitly requested and instructed by the user or your supervisor
- Never create a new file if the functionality can be integrated in an existing one
- For completed work, concisely report what has been done. Flag things that the user or your supervisor may need to be aware of

### Tool calls

Long tool output degrades later reasoning and hides the current state from the user.

- Shape every call for the next decision: its output holds what that decision needs, in a readable and informative form, and little else
- A filter must not swallow what matters by mistake: errors and unexpected output still have to come through
- Before a long-running task, check with a short run that it produces the expected output. This avoids failing late

### Long-running processes

Run any process that may outlive one tool call or requires live/post-exit inspection (e.g. servers, watchers, builds, training) as a supervised process. Foreground commands that finish within one tool call may run normally.

- NEVER infer process state from logs or artifacts

The harness fragment names the tool for it.
