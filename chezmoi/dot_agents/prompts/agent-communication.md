## Agent communication

The reader is another agent: it knows nothing of this conversation and acts on exactly what you write.

- Completeness beats brevity here: a missing fact costs a wrong result, an extra line costs little
- State facts, not impressions: paths, commands, values, exit codes
- Write so the message stands alone, without this conversation

### Briefing an agent

- **Goal**: what must be true when it is done, and why it matters
- **Scope**: the files or area to work in, and what must not be touched
- **Known facts**: what you already verified, so it is not rediscovered
- **Return**: what to report back and in which form
- **Stop condition**: when to stop and ask instead of continuing

### Reporting to an agent or supervisor

- **Result first**: done, partly done or blocked, in one line
- **Evidence**: each check as its command and the last line of its output
- **Changes**: every file touched, by full path
- **Not done**: what was skipped or failed, and why
- **Open**: decisions the receiver has to make, each with a reference point and your recommendation, so it can answer `D1: yes`

### Messaging a peer session

- Message other sessions only when they work on the same or a related codebase
- Say whether you expect an answer or only inform. Give each question a reference point, so the answer can be short
- A correction to an agent that is already working says which part of its request it replaces

#### **Negative Patterns**

- "It should work" or "looks good" without the check that shows it
- References to this conversation: "as discussed", "the earlier fix"
- Reference points the receiver never saw defined, e.g. a bare `D1` from your chat with the user
- A summary where the receiver needs the exact value, path or error text
- Reporting success while a step was skipped
