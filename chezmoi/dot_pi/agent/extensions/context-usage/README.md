# Pi context-usage plugin

Shows what the model's context is made of: exact characters per part (system prompt, context files, skills, tool
definitions, and the conversation by kind), next to Pi's token measurement and the compaction threshold.

| File | Role |
|---|---|
| `core.ts` | The data layer: `measureContext(input)` -> `ContextBreakdown`, the `context_usage` event, render helpers. Imports nothing |
| `index.ts` | The Pi side: builds the input from the session, publishes the event, footer status, `/context` |
| `view.ts` | The TUI screen of `/context` |

## What is counted

The transcript the model gets, built from the session (`buildSessionContext`, compaction-aware) in LLM form
(`convertToLlm`, so the wrapper text Pi adds around summaries and bash output counts).

- **System messages carry the prompt and the tool declarations.** The first request stores a leading system message
  (prompt sections plus every tool declaration). Later ones patch sections by name and add tools
  - Each part counts where it sits: a `project_context` patch counts as context files, a re-declared tool counts again
  - A model with `compat.supportsMidConvoSystemMessages` keeps patches in place, so repeated patches really fill the
    context. Otherwise they collapse into one leading message with the current prompt and tools (pi-ai's
    `getCurrentSystemMessage`), and only that is counted
  - Before the first request the transcript has no system message: the current prompt (`ctx.getSystemPrompt()`) and
    the active tools minus hidden ones lead it, as the next request would declare them
- **Categories**
  - Prompt: `system` (sections other than the two below, and prompt text outside any section), `contextFiles`
    (`project_context`), `skills`, `tools` (`JSON.stringify({name, description, parameters})` per declaration)
  - Conversation: `user` (also bash output), `assistant` (text), `thinking`, `toolCalls` (name + JSON arguments),
    `toolResults`, `summaries` (compaction, branch), `other` (custom extension messages)
  - Images are counted per category in `images`, never as characters
- **Source**: the last request as sent, captured in `context_with_system` after every `context` handler ran, so
  pruning and other request-time rewrites count. Session messages added since follow it. Compaction, a branch switch
  or a new session drop the capture; until the next request the session transcript stands in
- **Not counted**: `context_with_system` handlers loaded after this extension, `before_provider_request` handlers
  (e.g. pi-lens injections) and the provider's wire framing

## Tokens

Characters are exact, tokens are Pi's measurement or an estimate from characters (`chooseRatio` in `core.ts`):

| State | Total | Per part |
|---|---|---|
| After a response (`usedTokens` set) | Pi's `ctx.getContextUsage().tokens` | chars ÷ the session's own chars per token, so the parts add up to the total |
| Before one, or Pi reports 0 | chars ÷ the model's learned ratio (`~`) | same ratio |
| Model with fewer than 5 samples | chars ÷ 4 (`~`) | same |

- **Why not ÷ 4**: tokenizers differ. On these sessions Claude 5.x models take 2.36 to 2.58 chars per token (÷ 4 is about
  40% low), DeepSeek about 3.9. Per model, not per provider: a proxy provider (`openrouter`, `mistral-bridge`) serves
  models of several tokenizers
- **Learning**: after every response, the transcript before it (characters, exactly as counted above) over the input
  tokens the provider counted (`input + cacheRead + cacheWrite`) is one sample of that `provider/id`. Skipped: requests
  under 1,000 input tokens, with images, without a stored system message, or outside 1 to 8 chars per token
- **Store**: `<agent dir>/context-usage-ratios.json`, the last 50 samples per model, oldest first; the ratio is their
  median. Written whole through a temporary file. Two processes writing at once can lose a sample, nothing else
- **Backfill**: while the store has no `backfilledAt`, a session start reads the existing sessions in
  `<agent dir>/sessions` in the background (oldest first, 25 requests each, about 15 s here), under the lock
  `context-usage-ratios.json.backfill` holding its pid. A lock whose process is gone is taken over, so a short-lived pi
  (a subagent) that exits mid-way leaves the work to the next start. Delete the store to learn from scratch
- **Accuracy** (learned ratio against the recorded input tokens, 1,719 requests on Claude models): median error 5.4%,
  90th percentile 10.6%; first request of a session median 2.4%. Same requests with ÷ 4: median 40.6%
- The session ratio already includes images (their tokens spread over the parts by characters)

## Contract with gigachad

**The `context_usage` event.** Every breakdown is published as

```json
{"type": "context_usage", "version": 1, "breakdown": ContextBreakdown}
```

```ts
interface ContextBreakdown {
  model: string | null;              // "provider/id"
  contextWindow: number | null;      // tokens
  usedTokens: number | null;         // tokens, Pi's measurement; null while unknown
  tokens: number;                    // usedTokens, else the estimate (see Tokens)
  estimated: boolean;                // tokens is an estimate
  charsPerToken: { value: number; source: "session" | "learned" | "default"; samples: number };
  compaction: { enabled: boolean; reserveTokens: number };  // auto-compaction once free < reserveTokens
  totalChars: number;                // sum of the categories
  categories: {                      // always all 11, in this order
    id: "system" | "contextFiles" | "skills" | "tools"
      | "user" | "assistant" | "thinking" | "toolCalls" | "toolResults" | "summaries" | "other";
    label: string;                   // "System prompt", ...
    group: "prompt" | "conversation";
    chars: number;
    tokens: number;                  // chars / charsPerToken.value
    images: number;
    items?: { name: string; chars: number }[];  // system: sections, contextFiles: file paths, tools: tool names; largest first
  }[];
}
```

- In RPC mode it arrives as an extension UI widget record with `widgetKey` `context_usage` and one line, the event as
  JSON. Do not show it as text:

  ```json
  {"type": "extension_ui_request", "id": "…", "method": "setWidget", "widgetKey": "context_usage",
   "widgetLines": ["{\"type\":\"context_usage\",\"version\":1,\"breakdown\":{…}}"]}
  ```

- pi-host keeps the last one in the attach snapshot's `ui.widgets`, so a client has it right after attaching
- Each record is the whole breakdown: replace, do not merge. Sent at session start and after every turn, compaction,
  branch switch (`/tree`) and model change
- To get a fresh one, send `{"type": "prompt", "message": "/context"}`: in RPC mode it only publishes again
- `contextFiles` items need the prompt options Pi passes at `before_agent_start` or to a command: until the first run
  or `/context` they are empty (the category's `chars` are not)
- Extensions in the same Pi process get the same event on `pi.events`, channel `context_usage`
- Rendering: `core.ts` exports `barCells`, `legendRows`, `formatCount`, `formatPercent`, `formatFooter`; it imports
  nothing, so a TypeScript client can copy or import it as is

## TUI

- Footer status `context-usage`: `208k 20.8%` (tokens, share of the window), `~29.4k ~2.9%` while estimated
- `/context`: the window as a bar (categories, free space, compaction buffer with an `auto-compact` marker), the legend
  (per category its share of the context used, tokens and exact characters; free space and buffer in tokens and
  share of the window), the three
  largest tool declarations and where the chars per token come from. Esc, Enter or `q` closes; it refreshes while open

## Development

`bun install`, then `bun run types` and `bun run test` in this directory. The tests use a fake `pi` and `ctx` with
real session entries and Pi's own `buildSessionContext`/`convertToLlm`; no model is called.
