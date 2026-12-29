# `chezmoi/dot_pi/agent/extensions/btw/core.ts`

The btw core: side questions about the current conversation as actions over plain JSON. Clients (the TUI widget in…

## Directory

- [`chezmoi/dot_pi/agent/extensions/btw/`](../btw.md)

## Imported by

- [`chezmoi/dot_pi/agent/extensions/btw/index.ts`](index.ts.md)
- [`chezmoi/dot_pi/agent/extensions/btw/widget.ts`](widget.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`BtwState`](#interface-BtwState) | interface | ×2 | ×4 | The threads, oldest first. At most `MAX_THREADS`. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:44-46` |
| [`BTW_STATE_EVENT`](#interface-BTW_STATE_EVENT) | constant | ×1 | ×2 | The one event every state change is published as (`btwStateEvent`). | `chezmoi/dot_pi/agent/extensions/btw/core.ts:49` |
| [`BtwCompletionContext`](#interface-BtwCompletionContext) | interface | ×1 | ×1 | A plain pi-ai `Context`: what `session.stream` sends to the model. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:77-80` |
| [`BtwError`](#interface-BtwError) | class | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:67-74` |
| [`BtwSession`](#interface-BtwSession) | interface | ×1 | ×1 | What the core needs from the host for one action: the main conversation and the model. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:83-90` |
| [`BtwStatus`](#interface-BtwStatus) | type | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:18` |
| [`BtwThread`](#interface-BtwThread) | interface | ×1 | ×1 | One side question with its follow-ups. `question`/`answer` are the first exchange; `status`/`error` are those of the… | `chezmoi/dot_pi/agent/extensions/btw/core.ts:33-41` |
| [`COMMANDS`](#interface-COMMANDS) | constant | ×1 | ×2 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:351-364` |
| [`CommandName`](#interface-CommandName) | type | ×1 | ×2 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:366` |
| [`btwStateEvent`](#interface-btwStateEvent) | function | ×1 | ×2 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:58-60` |
| [`commandCall`](#interface-commandCall) | function | ×1 | ×1 | Maps a `/btw*` command and its argument text to an action; ids default as `COMMANDS` describes. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:369-410` |
| [`createBtwCore`](#interface-createBtwCore) | function | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:200-346` |
| [`escapeCall`](#interface-escapeCall) | function | ×1 | ×2 | What Esc does in the TUI: cancel the newest thread while it streams, else dismiss it. Null without a thread. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:413-417` |
| [`listLines`](#interface-listLines) | function | ×1 | ×1 | One line per thread for `/btw-list`. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:420-426` |
| [`ACTIONS`](#interface-ACTIONS) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:100-125` |
| [`ActionName`](#interface-ActionName) | type | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:127` |
| [`ActionResult`](#interface-ActionResult) | type | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:138` |
| [`ActionSpec`](#interface-ActionSpec) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:94-98` |
| [`AskResult`](#interface-AskResult) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:129-132` |
| [`BTW_STATE_VERSION`](#interface-BTW_STATE_VERSION) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:50` |
| [`BTW_SYSTEM_PROMPT`](#interface-BTW_SYSTEM_PROMPT) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:140-144` |
| [`BtwCore`](#interface-BtwCore) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:190-198` |
| [`BtwCoreOptions`](#interface-BtwCoreOptions) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:185-188` |
| [`BtwErrorCode`](#interface-BtwErrorCode) | type | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:65` |
| [`BtwFollowUp`](#interface-BtwFollowUp) | interface | ×0 | ×0 | A question asked in an existing thread. `status`/`error` are this exchange's own. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:21-27` |
| [`BtwStateEvent`](#interface-BtwStateEvent) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:52-56` |
| [`CommandCall`](#interface-CommandCall) | type | ×0 | ×0 | A parsed command: the action to call, or a usage error to show. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:349` |
| [`MAX_THREADS`](#interface-MAX_THREADS) | constant | ×0 | ×0 | The history keeps this many threads; a new question drops the oldest one that is not streaming. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:63` |
| [`StateResult`](#interface-StateResult) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/core.ts:134-136` |
| [`buildCompletionContext`](#interface-buildCompletionContext) | function | ×0 | ×0 | The model context of a question: the forked conversation and the thread's earlier exchanges, then the question. | `chezmoi/dot_pi/agent/extensions/btw/core.ts:147-168` |

<a id="interface-BtwState"></a>

**`BtwState`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:44-46` · interface · ×2 files · ×4 uses

```ts
export interface BtwState
```

The threads, oldest first. At most `MAX_THREADS`.

<a id="interface-BTW_STATE_EVENT"></a>

**`BTW_STATE_EVENT`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:49` · constant · ×1 files · ×2 uses

```ts
export const BTW_STATE_EVENT
```

The one event every state change is published as (`btwStateEvent`).

<a id="interface-BtwCompletionContext"></a>

**`BtwCompletionContext`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:77-80` · interface · ×1 files · ×1 uses

```ts
export interface BtwCompletionContext
```

A plain pi-ai `Context`: what `session.stream` sends to the model.

<a id="interface-BtwError"></a>

**`BtwError`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:67-74` · class · ×1 files · ×1 uses

```ts
export class BtwError extends Error
```

<a id="interface-BtwSession"></a>

**`BtwSession`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:83-90` · interface · ×1 files · ×1 uses

```ts
export interface BtwSession
```

What the core needs from the host for one action: the main conversation and the model.

<a id="interface-BtwStatus"></a>

**`BtwStatus`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:18` · type · ×1 files · ×1 uses

```ts
export type BtwStatus
```

<a id="interface-BtwThread"></a>

**`BtwThread`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:33-41` · interface · ×1 files · ×1 uses

```ts
export interface BtwThread
```

One side question with its follow-ups. `question`/`answer` are the first exchange; `status`/`error` are those of the
thread's latest exchange (the first one, or the last follow-up), so `status: "streaming"` means the thread is busy.

<a id="interface-COMMANDS"></a>

**`COMMANDS`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:351-364` · constant · ×1 files · ×2 uses

```ts
export const COMMANDS
```

<a id="interface-CommandName"></a>

**`CommandName`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:366` · type · ×1 files · ×2 uses

```ts
export type CommandName
```

<a id="interface-btwStateEvent"></a>

**`btwStateEvent`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:58-60` · function · ×1 files · ×2 uses

```ts
export function btwStateEvent(state: BtwState): BtwStateEvent
```

<a id="interface-commandCall"></a>

**`commandCall`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:369-410` · function · ×1 files · ×1 uses

```ts
export function commandCall(command: CommandName, args: string, state: BtwState): CommandCall
```

Maps a `/btw*` command and its argument text to an action; ids default as `COMMANDS` describes.

<a id="interface-createBtwCore"></a>

**`createBtwCore`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:200-346` · function · ×1 files · ×1 uses

```ts
export function createBtwCore(options: BtwCoreOptions): BtwCore
```

<a id="interface-escapeCall"></a>

**`escapeCall`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:413-417` · function · ×1 files · ×2 uses

```ts
export function escapeCall(state: BtwState): { name: "btw.cancel" | "btw.dismiss"; params: { id: string } } | null
```

What Esc does in the TUI: cancel the newest thread while it streams, else dismiss it. Null without a thread.

<a id="interface-listLines"></a>

**`listLines`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:420-426` · function · ×1 files · ×1 uses

```ts
export function listLines(state: BtwState): string[]
```

One line per thread for `/btw-list`.

<a id="interface-ACTIONS"></a>

**`ACTIONS`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:100-125` · constant · ×0 files · ×0 uses

```ts
export const ACTIONS
```

<a id="interface-ActionName"></a>

**`ActionName`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:127` · type · ×0 files · ×0 uses

```ts
export type ActionName
```

<a id="interface-ActionResult"></a>

**`ActionResult`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:138` · type · ×0 files · ×0 uses

```ts
export type ActionResult<N extends ActionName>
```

<a id="interface-ActionSpec"></a>

**`ActionSpec`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:94-98` · interface · ×0 files · ×0 uses

```ts
export interface ActionSpec
```

<a id="interface-AskResult"></a>

**`AskResult`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:129-132` · interface · ×0 files · ×0 uses

```ts
export interface AskResult
```

<a id="interface-BTW_STATE_VERSION"></a>

**`BTW_STATE_VERSION`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:50` · constant · ×0 files · ×0 uses

```ts
export const BTW_STATE_VERSION
```

<a id="interface-BTW_SYSTEM_PROMPT"></a>

**`BTW_SYSTEM_PROMPT`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:140-144` · constant · ×0 files · ×0 uses

```ts
export const BTW_SYSTEM_PROMPT
```

<a id="interface-BtwCore"></a>

**`BtwCore`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:190-198` · interface · ×0 files · ×0 uses

```ts
export interface BtwCore
```

<a id="interface-BtwCoreOptions"></a>

**`BtwCoreOptions`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:185-188` · interface · ×0 files · ×0 uses

```ts
export interface BtwCoreOptions
```

<a id="interface-BtwErrorCode"></a>

**`BtwErrorCode`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:65` · type · ×0 files · ×0 uses

```ts
export type BtwErrorCode
```

<a id="interface-BtwFollowUp"></a>

**`BtwFollowUp`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:21-27` · interface · ×0 files · ×0 uses

```ts
export interface BtwFollowUp
```

A question asked in an existing thread. `status`/`error` are this exchange's own.

<a id="interface-BtwStateEvent"></a>

**`BtwStateEvent`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:52-56` · interface · ×0 files · ×0 uses

```ts
export interface BtwStateEvent
```

<a id="interface-CommandCall"></a>

**`CommandCall`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:349` · type · ×0 files · ×0 uses

```ts
export type CommandCall
```

A parsed command: the action to call, or a usage error to show.

<a id="interface-MAX_THREADS"></a>

**`MAX_THREADS`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:63` · constant · ×0 files · ×0 uses

```ts
export const MAX_THREADS
```

The history keeps this many threads; a new question drops the oldest one that is not streaming.

<a id="interface-StateResult"></a>

**`StateResult`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:134-136` · interface · ×0 files · ×0 uses

```ts
export interface StateResult
```

<a id="interface-buildCompletionContext"></a>

**`buildCompletionContext`** · `chezmoi/dot_pi/agent/extensions/btw/core.ts:147-168` · function · ×0 files · ×0 uses

```ts
export function buildCompletionContext(
  conversation: string,
  earlier: { question: string; answer: string }[],
  question: string,
  now: number,
): BtwCompletionContext
```

The model context of a question: the forked conversation and the thread's earlier exchanges, then the question.
