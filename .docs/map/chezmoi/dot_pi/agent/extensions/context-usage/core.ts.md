# `chezmoi/dot_pi/agent/extensions/context-usage/core.ts`

The context-usage core: what the model's context is made of, counted in characters. Every client (the TUI in…

## Directory

- [`chezmoi/dot_pi/agent/extensions/context-usage/`](../context-usage.md)

## Imported by

- [`chezmoi/dot_pi/agent/extensions/context-usage/index.ts`](index.ts.md)
- [`chezmoi/dot_pi/agent/extensions/context-usage/view.ts`](view.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`ContextBreakdown`](#interface-ContextBreakdown) | interface | ×2 | ×5 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:59-78` |
| [`BarSegmentId`](#interface-BarSegmentId) | type | ×1 | ×2 | A bar segment: a category's share of the used tokens, the free space, or the compaction buffer. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:382` |
| [`CONTEXT_USAGE_EVENT`](#interface-CONTEXT_USAGE_EVENT) | constant | ×1 | ×2 | The `context_usage` event every breakdown is published as. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:169` |
| [`ContentBlock`](#interface-ContentBlock) | type | ×1 | ×1 | A content block in Pi's LLM message form. Unknown block types count as zero characters. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:81-86` |
| [`ContextInput`](#interface-ContextInput) | interface | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:107-118` |
| [`InputMessage`](#interface-InputMessage) | interface | ×1 | ×2 | One transcript message: `role` is the session role (`system`, `user`, `assistant`, `toolResult`, `bashExecution`,… | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:94-99` |
| [`LearnedRatio`](#interface-LearnedRatio) | interface | ×1 | ×1 | A model's chars per token: the median of its recorded requests. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:121-124` |
| [`MAX_SAMPLES`](#interface-MAX_SAMPLES) | constant | ×1 | ×1 | Samples kept per model; the median of these is its ratio. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:140` |
| [`RatioStore`](#interface-RatioStore) | interface | ×1 | ×5 | The chars per token of every model seen, as stored in `context-usage-ratios.json`: per `provider/id` the ratios of its… | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:131-136` |
| [`barCells`](#interface-barCells) | function | ×1 | ×1 | The context window as `width` cells, left to right: the categories (their share of `tokens`, by characters), free… | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:389-409` |
| [`contextUsageEvent`](#interface-contextUsageEvent) | function | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:178-180` |
| [`formatCount`](#interface-formatCount) | function | ×1 | ×8 | `950`, `11.5k`, `388k`, `1.05M`: three significant digits at most. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:359-364` |
| [`formatFooter`](#interface-formatFooter) | function | ×1 | ×1 | The footer status `12.3k 4.5%`, `~12.3k ~4.5%` while estimated; undefined without a window. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:374-379` |
| [`learnedRatio`](#interface-learnedRatio) | function | ×1 | ×1 | `model`'s chars per token: the median of its samples, null below `MIN_SAMPLES`. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:349-356` |
| [`legendRows`](#interface-legendRows) | function | ×1 | ×1 | The legend: every category, then free space and compaction buffer when the window is known. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:425-451` |
| [`measureContext`](#interface-measureContext) | function | ×1 | ×2 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:238-297` |
| [`parseRatioStore`](#interface-parseRatioStore) | function | ×1 | ×2 | The store a `context-usage-ratios.json` holds; empty for a missing, malformed or foreign file. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:318-332` |
| [`recordSamples`](#interface-recordSamples) | function | ×1 | ×1 | `store` with `ratios` appended to `model`'s samples (the oldest dropped past `MAX_SAMPLES`); a new object. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:342-346` |
| [`sampleRatio`](#interface-sampleRatio) | function | ×1 | ×1 | One request's chars per token, or null when it says nothing about the tokenizer (too small, implausible). | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:335-339` |
| [`CATEGORIES`](#interface-CATEGORIES) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:148-160` |
| [`CONTEXT_USAGE_VERSION`](#interface-CONTEXT_USAGE_VERSION) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:170` |
| [`CategoryGroup`](#interface-CategoryGroup) | type | ×0 | ×0 | The prompt part (sent once per request) and the conversation part (grows with every turn). | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:21` |
| [`CategoryId`](#interface-CategoryId) | type | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:23-34` |
| [`ContextCategory`](#interface-ContextCategory) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:42-54` |
| [`ContextItem`](#interface-ContextItem) | interface | ×0 | ×0 | One named part of a category, e.g. one tool's declaration or one system prompt section. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:37-40` |
| [`ContextUsageEvent`](#interface-ContextUsageEvent) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:172-176` |
| [`DEFAULT_CHARS_PER_TOKEN`](#interface-DEFAULT_CHARS_PER_TOKEN) | constant | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:138` |
| [`InputTool`](#interface-InputTool) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:101-105` |
| [`LegendRow`](#interface-LegendRow) | interface | ×0 | ×0 | One legend line: a category (tokens and its exact characters), or free space / compaction buffer (tokens). | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:412-422` |
| [`MIN_SAMPLES`](#interface-MIN_SAMPLES) | constant | ×0 | ×0 | Below this many samples a model has no learned ratio. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:142` |
| [`MIN_SAMPLE_TOKENS`](#interface-MIN_SAMPLE_TOKENS) | constant | ×0 | ×0 | Requests under this many input tokens are too small to say much about the tokenizer. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:144` |
| [`RATIO_RANGE`](#interface-RATIO_RANGE) | constant | ×0 | ×0 | Plausible chars per token; anything outside is a mismeasured request (a proxy adding its own prompt, ...). | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:146` |
| [`RatioSource`](#interface-RatioSource) | type | ×0 | ×0 | Where a breakdown's chars per token come from: this session's measurement, the model's learned ratio, or 4. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:57` |
| [`UNTAGGED_SECTION`](#interface-UNTAGGED_SECTION) | constant | ×0 | ×0 | The system prompt's text outside every top-level section. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:166` |
| [`chooseRatio`](#interface-chooseRatio) | function | ×0 | ×0 | The chars per token a breakdown uses: the session's own (`totalChars / usedTokens`) once Pi measured it, so the parts… | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:303-311` |
| [`emptyRatioStore`](#interface-emptyRatioStore) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:313-315` |
| [`formatPercent`](#interface-formatPercent) | function | ×0 | ×0 | `12%`, `&lt;1%` for a non-zero share under one percent, `0%`. | `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:367-371` |

<a id="interface-ContextBreakdown"></a>

**`ContextBreakdown`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:59-78` · interface · ×2 files · ×5 uses

```ts
export interface ContextBreakdown
```

<a id="interface-BarSegmentId"></a>

**`BarSegmentId`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:382` · type · ×1 files · ×2 uses

```ts
export type BarSegmentId
```

A bar segment: a category's share of the used tokens, the free space, or the compaction buffer.

<a id="interface-CONTEXT_USAGE_EVENT"></a>

**`CONTEXT_USAGE_EVENT`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:169` · constant · ×1 files · ×2 uses

```ts
export const CONTEXT_USAGE_EVENT
```

The `context_usage` event every breakdown is published as.

<a id="interface-ContentBlock"></a>

**`ContentBlock`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:81-86` · type · ×1 files · ×1 uses

```ts
export type ContentBlock
```

A content block in Pi's LLM message form. Unknown block types count as zero characters.

<a id="interface-ContextInput"></a>

**`ContextInput`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:107-118` · interface · ×1 files · ×1 uses

```ts
export interface ContextInput
```

<a id="interface-InputMessage"></a>

**`InputMessage`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:94-99` · interface · ×1 files · ×2 uses

```ts
export interface InputMessage
```

One transcript message: `role` is the session role (`system`, `user`, `assistant`, `toolResult`, `bashExecution`,
`custom`, `branchSummary`, `compactionSummary`), `content` its LLM form (after Pi's `convertToLlm`), so wrapper
text Pi adds (e.g. around a compaction summary) is counted. A `system` message's `content` is prompt text (top-level
`<tag>` sections in it are split out), `sections` its named prompt sections, `toolsAdded` its tool declarations.

<a id="interface-LearnedRatio"></a>

**`LearnedRatio`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:121-124` · interface · ×1 files · ×1 uses

```ts
export interface LearnedRatio
```

A model's chars per token: the median of its recorded requests.

<a id="interface-MAX_SAMPLES"></a>

**`MAX_SAMPLES`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:140` · constant · ×1 files · ×1 uses

```ts
export const MAX_SAMPLES
```

Samples kept per model; the median of these is its ratio.

<a id="interface-RatioStore"></a>

**`RatioStore`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:131-136` · interface · ×1 files · ×5 uses

```ts
export interface RatioStore
```

The chars per token of every model seen, as stored in `context-usage-ratios.json`: per `provider/id` the ratios of
its last `MAX_SAMPLES` requests (characters of the transcript sent over the input tokens the provider counted),
oldest first.

<a id="interface-barCells"></a>

**`barCells`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:389-409` · function · ×1 files · ×1 uses

```ts
export function barCells(breakdown: ContextBreakdown, width: number): BarSegmentId[]
```

The context window as `width` cells, left to right: the categories (their share of `tokens`, by characters), free
space, then the compaction buffer (`reserveTokens`, only while auto-compaction is on). Every non-zero category gets
at least one cell. Without a window or any characters the whole bar is `free`.

<a id="interface-contextUsageEvent"></a>

**`contextUsageEvent`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:178-180` · function · ×1 files · ×1 uses

```ts
export function contextUsageEvent(breakdown: ContextBreakdown): ContextUsageEvent
```

<a id="interface-formatCount"></a>

**`formatCount`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:359-364` · function · ×1 files · ×8 uses

```ts
export function formatCount(value: number): string
```

`950`, `11.5k`, `388k`, `1.05M`: three significant digits at most.

<a id="interface-formatFooter"></a>

**`formatFooter`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:374-379` · function · ×1 files · ×1 uses

```ts
export function formatFooter(breakdown: ContextBreakdown): string | undefined
```

The footer status `12.3k 4.5%`, `~12.3k ~4.5%` while estimated; undefined without a window.

<a id="interface-learnedRatio"></a>

**`learnedRatio`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:349-356` · function · ×1 files · ×1 uses

```ts
export function learnedRatio(store: RatioStore, model: string | null): LearnedRatio | null
```

`model`'s chars per token: the median of its samples, null below `MIN_SAMPLES`.

<a id="interface-legendRows"></a>

**`legendRows`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:425-451` · function · ×1 files · ×1 uses

```ts
export function legendRows(breakdown: ContextBreakdown): LegendRow[]
```

The legend: every category, then free space and compaction buffer when the window is known.

<a id="interface-measureContext"></a>

**`measureContext`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:238-297` · function · ×1 files · ×2 uses

```ts
export function measureContext(input: ContextInput): ContextBreakdown
```

<a id="interface-parseRatioStore"></a>

**`parseRatioStore`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:318-332` · function · ×1 files · ×2 uses

```ts
export function parseRatioStore(text: string | undefined): RatioStore
```

The store a `context-usage-ratios.json` holds; empty for a missing, malformed or foreign file.

<a id="interface-recordSamples"></a>

**`recordSamples`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:342-346` · function · ×1 files · ×1 uses

```ts
export function recordSamples(store: RatioStore, model: string, ratios: number[], at: string): RatioStore
```

`store` with `ratios` appended to `model`'s samples (the oldest dropped past `MAX_SAMPLES`); a new object.

<a id="interface-sampleRatio"></a>

**`sampleRatio`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:335-339` · function · ×1 files · ×1 uses

```ts
export function sampleRatio(chars: number, inputTokens: number): number | null
```

One request's chars per token, or null when it says nothing about the tokenizer (too small, implausible).

<a id="interface-CATEGORIES"></a>

**`CATEGORIES`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:148-160` · constant · ×0 files · ×0 uses

```ts
export const CATEGORIES: readonly { id: CategoryId; label: string; group: CategoryGroup }[]
```

<a id="interface-CONTEXT_USAGE_VERSION"></a>

**`CONTEXT_USAGE_VERSION`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:170` · constant · ×0 files · ×0 uses

```ts
export const CONTEXT_USAGE_VERSION
```

<a id="interface-CategoryGroup"></a>

**`CategoryGroup`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:21` · type · ×0 files · ×0 uses

```ts
export type CategoryGroup
```

The prompt part (sent once per request) and the conversation part (grows with every turn).

<a id="interface-CategoryId"></a>

**`CategoryId`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:23-34` · type · ×0 files · ×0 uses

```ts
export type CategoryId
```

<a id="interface-ContextCategory"></a>

**`ContextCategory`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:42-54` · interface · ×0 files · ×0 uses

```ts
export interface ContextCategory
```

<a id="interface-ContextItem"></a>

**`ContextItem`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:37-40` · interface · ×0 files · ×0 uses

```ts
export interface ContextItem
```

One named part of a category, e.g. one tool's declaration or one system prompt section.

<a id="interface-ContextUsageEvent"></a>

**`ContextUsageEvent`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:172-176` · interface · ×0 files · ×0 uses

```ts
export interface ContextUsageEvent
```

<a id="interface-DEFAULT_CHARS_PER_TOKEN"></a>

**`DEFAULT_CHARS_PER_TOKEN`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:138` · constant · ×0 files · ×0 uses

```ts
export const DEFAULT_CHARS_PER_TOKEN
```

<a id="interface-InputTool"></a>

**`InputTool`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:101-105` · interface · ×0 files · ×0 uses

```ts
export interface InputTool
```

<a id="interface-LegendRow"></a>

**`LegendRow`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:412-422` · interface · ×0 files · ×0 uses

```ts
export interface LegendRow
```

One legend line: a category (tokens and its exact characters), or free space / compaction buffer (tokens).

<a id="interface-MIN_SAMPLES"></a>

**`MIN_SAMPLES`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:142` · constant · ×0 files · ×0 uses

```ts
export const MIN_SAMPLES
```

Below this many samples a model has no learned ratio.

<a id="interface-MIN_SAMPLE_TOKENS"></a>

**`MIN_SAMPLE_TOKENS`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:144` · constant · ×0 files · ×0 uses

```ts
export const MIN_SAMPLE_TOKENS
```

Requests under this many input tokens are too small to say much about the tokenizer.

<a id="interface-RATIO_RANGE"></a>

**`RATIO_RANGE`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:146` · constant · ×0 files · ×0 uses

```ts
export const RATIO_RANGE: readonly [number, number]
```

Plausible chars per token; anything outside is a mismeasured request (a proxy adding its own prompt, ...).

<a id="interface-RatioSource"></a>

**`RatioSource`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:57` · type · ×0 files · ×0 uses

```ts
export type RatioSource
```

Where a breakdown's chars per token come from: this session's measurement, the model's learned ratio, or 4.

<a id="interface-UNTAGGED_SECTION"></a>

**`UNTAGGED_SECTION`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:166` · constant · ×0 files · ×0 uses

```ts
export const UNTAGGED_SECTION
```

The system prompt's text outside every top-level section.

<a id="interface-chooseRatio"></a>

**`chooseRatio`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:303-311` · function · ×0 files · ×0 uses

```ts
export function chooseRatio(
	totalChars: number,
	usedTokens: number | null,
	learned: LearnedRatio | null,
): ContextBreakdown["charsPerToken"]
```

The chars per token a breakdown uses: the session's own (`totalChars / usedTokens`) once Pi measured it, so the
parts add up to the measurement; else the model's learned ratio; else `DEFAULT_CHARS_PER_TOKEN`.

<a id="interface-emptyRatioStore"></a>

**`emptyRatioStore`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:313-315` · function · ×0 files · ×0 uses

```ts
export function emptyRatioStore(): RatioStore
```

<a id="interface-formatPercent"></a>

**`formatPercent`** · `chezmoi/dot_pi/agent/extensions/context-usage/core.ts:367-371` · function · ×0 files · ×0 uses

```ts
export function formatPercent(part: number, whole: number): string
```

`12%`, `<1%` for a non-zero share under one percent, `0%`.
