# `chezmoi/dot_pi/agent/extensions/context-usage/view.ts`

The `/context` screen: the context window as a bar (categories, free space, compaction buffer) and a legend with each…

## Directory

- [`chezmoi/dot_pi/agent/extensions/context-usage/`](../context-usage.md)

## Imports

- [`chezmoi/dot_pi/agent/extensions/context-usage/core.ts`](core.ts.md)

## Imported by

- [`chezmoi/dot_pi/agent/extensions/context-usage/index.ts`](index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`ContextView`](#interface-ContextView) | class | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:37-101` |
| [`SEGMENT_COLOR`](#interface-SEGMENT_COLOR) | constant | ×0 | ×0 | Theme tokens per segment: distinct in the default and the oh-lucy themes. | `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:16-30` |
| [`ViewTheme`](#interface-ViewTheme) | interface | ×0 | ×0 | The subset of Pi's `Theme` the view uses. | `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:10-13` |
| [`ratioLine`](#interface-ratioLine) | function | ×0 | ×0 | Where the token figures come from: `2.37 chars/token, measured this session`, `... learned from 50 requests`, ... | `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:104-109` |

<a id="interface-ContextView"></a>

**`ContextView`** · `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:37-101` · class · ×1 files · ×1 uses

```ts
export class ContextView implements Component
```

<a id="interface-SEGMENT_COLOR"></a>

**`SEGMENT_COLOR`** · `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:16-30` · constant · ×0 files · ×0 uses

```ts
export const SEGMENT_COLOR: Record<BarSegmentId, string>
```

Theme tokens per segment: distinct in the default and the oh-lucy themes.

<a id="interface-ViewTheme"></a>

**`ViewTheme`** · `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:10-13` · interface · ×0 files · ×0 uses

```ts
export interface ViewTheme
```

The subset of Pi's `Theme` the view uses.

<a id="interface-ratioLine"></a>

**`ratioLine`** · `chezmoi/dot_pi/agent/extensions/context-usage/view.ts:104-109` · function · ×0 files · ×0 uses

```ts
export function ratioLine({ charsPerToken }: ContextBreakdown): string
```

Where the token figures come from: `2.37 chars/token, measured this session`, `... learned from 50 requests`, ...
