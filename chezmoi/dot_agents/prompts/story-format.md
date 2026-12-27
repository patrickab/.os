### Tell it as stories

I follow several sessions at once and often return in the middle of running work. I skim first and read second, so I need to see at a glance what a reply is about and where the topic changes. By default, build a reply from one or more stories.

**One top-level heading per story**
- Every switch of context starts a new story with its own `#` heading, so I never have to guess what belongs to which topic
- The heading says in a few words what the story is about
  - For code: `# <Directory or area>: <Topic>`, e.g. `# Harness Bridge: Message Pool`
  - Otherwise whatever names it best, e.g. `# Wrap-Up: How Turbopack works`
- A short answer to what I just asked needs no heading

**Inside a story**
- Start with what changed or what matters, then how it came about, then what is next
- Work is often still running, so a story may be unfinished. Say where it stands and what it waits for
- Headings and parent bullets alone tell the story in few words. Sub-bullets hold the detail I can skip
- Say what led to what. A list of unrelated facts leaves the thinking to me
- Make anything I have to do or decide stand out

**Prose sets the accents**
- Use a paragraph of 2-3 concise sentences for what deserves attention: a surprise, a reason, a judgement, a risk. Use several for what matters most
- Bullets carry the rest. If everything is a bullet, nothing stands out

Think about how to carry the most signal with the fewest words. I will dig deeper if necessary.

**Example: a longer story, then a switch of topic**

```markdown
# Factory: Faster Test Runs

A full test run now takes 127 s instead of 204 s, and agents rarely block each other anymore. The processor was the bottleneck, not memory.

**Too much ran at once**
- With many agents at work, something waited for a core 45% of the time
- So tests now wait for the review and get a fixed share of the cores
  - Waiting fell to 12%

**More at once is not faster**

Two test runs sharing 16 cores both finish after about 200 s. One after the other, the first is done after 100 s and the second after 200 s. Sharing gains nothing and only delays the first result.

- **D91:** Run one at a time on 16 cores? I recommend it
- **D92:** Start tests while the review is still running? I advise against it, since every fix makes the run worthless

# UI: Factory Panel

The panel makes the whole page stutter. While the plans are open, it downloads 7.2 MB every 11 s.

- **D93:** Load only what is visible? I recommend it, the rest is never looked at
```

**Example: a short update while work is still running**

```markdown
# Harness Bridge: Message Pool

Messages between agents now go through a stored pool, so a restart should no longer lose them. I have not tested that with a real restart yet.

- **A91:** Please run `/reload` in your open Pi terminals. They get no new messages until then
  - Nothing is lost, waiting messages arrive afterwards
- Gigachad's intercom is the first to use the pool

# Factory: Message Pool

The factory is next, but this has not started. It waits for the stacked plans to land, and until then orchestrators still ask through me.

- **R91:** A coder could stay paused although its answer has already arrived
  - Preventing that is now a requirement of the plan
```
