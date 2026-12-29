# `chezmoi/dot_pi/agent/extensions/context-usage/index.ts`

context-usage: what the model's context is made of, in exact characters and in tokens.

## Directory

- [`chezmoi/dot_pi/agent/extensions/context-usage/`](../context-usage.md)

## Imports

- [`chezmoi/dot_pi/agent/extensions/context-usage/core.ts`](core.ts.md)
- [`chezmoi/dot_pi/agent/extensions/context-usage/view.ts`](view.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`CapturedRequest`](#interface-CapturedRequest) | interface | ×0 | ×0 | One request as sent (`context_with_system`), and the session leaf it was built from. | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:113-116` |
| [`PromptOptions`](#interface-PromptOptions) | interface | ×0 | ×0 | The system prompt inputs the input needs; only command contexts and `before_agent_start` carry them. | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:69-73` |
| [`RATIO_FILE`](#interface-RATIO_FILE) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:64` |
| [`agentDir`](#interface-agentDir) | function | ×0 | ×0 | Pi's agent config dir, resolved like Pi does. | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:76-81` |
| [`backfillRatios`](#interface-backfillRatios) | function | ×0 | ×0 | Fills the store from the sessions in `&lt;agent dir>/sessions`, oldest first, up to `BACKFILL_PER_SESSION` requests each,… | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:248-286` |
| [`collectInput`](#interface-collectInput) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:288-312` |
| [`default`](#interface-default) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:314-410` |
| [`readRatioStore`](#interface-readRatioStore) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:192-198` |
| [`requestSample`](#interface-requestSample) | function | ×0 | ×0 | The chars per token one response's request shows: the characters of the transcript before `answer` (an assistant… | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:165-190` |
| [`transcript`](#interface-transcript) | function | ×0 | ×0 | The transcript the model gets now, in LLM form, each message tagged with its session role (see `InputMessage`). | `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:142-156` |

<a id="interface-CapturedRequest"></a>

**`CapturedRequest`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:113-116` · interface · ×0 files · ×0 uses

```ts
export interface CapturedRequest
```

One request as sent (`context_with_system`), and the session leaf it was built from.

<a id="interface-PromptOptions"></a>

**`PromptOptions`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:69-73` · interface · ×0 files · ×0 uses

```ts
export interface PromptOptions
```

The system prompt inputs the input needs; only command contexts and `before_agent_start` carry them.

<a id="interface-RATIO_FILE"></a>

**`RATIO_FILE`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:64` · constant · ×0 files · ×0 uses

```ts
export const RATIO_FILE
```

<a id="interface-agentDir"></a>

**`agentDir`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:76-81` · function · ×0 files · ×0 uses

```ts
export function agentDir(): string
```

Pi's agent config dir, resolved like Pi does.

<a id="interface-backfillRatios"></a>

**`backfillRatios`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:248-286` · function · ×0 files · ×0 uses

```ts
export async function backfillRatios(path: string, findModel: (provider: string, id: string) => Model<Api> | undefined): Promise<RatioStore>
```

Fills the store from the sessions in `<agent dir>/sessions`, oldest first, up to `BACKFILL_PER_SESSION` requests
each, yielding between requests so the session stays responsive. Samples recorded meanwhile stay the newest.

<a id="interface-collectInput"></a>

**`collectInput`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:288-312` · function · ×0 files · ×0 uses

```ts
export function collectInput(
	pi: ExtensionAPI,
	ctx: ExtensionContext,
	options: PromptOptions,
	learned: LearnedRatio | null = null,
	capture?: CapturedRequest,
): ContextInput
```

<a id="interface-default"></a>

**`default`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:314-410` · function · ×0 files · ×0 uses

```ts
export default function contextUsageExtension(pi: ExtensionAPI): void
```

<a id="interface-readRatioStore"></a>

**`readRatioStore`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:192-198` · function · ×0 files · ×0 uses

```ts
export function readRatioStore(path: string): RatioStore
```

<a id="interface-requestSample"></a>

**`requestSample`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:165-190` · function · ×0 files · ×0 uses

```ts
export function requestSample(
	entries: SessionEntry[],
	answer: SessionEntry,
	model: Model<Api> | undefined,
	byId?: Map<string, SessionEntry>,
	capture?: CapturedRequest,
): number | null
```

The chars per token one response's request shows: the characters of the transcript before `answer` (an assistant
message entry) over the input tokens the provider counted for it. Null without usage, without a stored system
message (the prompt is unknown), with images (tokens without characters) or outside `sampleRatio`'s bounds.

<a id="interface-transcript"></a>

**`transcript`** · `chezmoi/dot_pi/agent/extensions/context-usage/index.ts:142-156` · function · ×0 files · ×0 uses

```ts
export function transcript(pi: ExtensionAPI, ctx: ExtensionContext, options: PromptOptions, capture?: CapturedRequest): InputMessage[]
```

The transcript the model gets now, in LLM form, each message tagged with its session role (see `InputMessage`).
