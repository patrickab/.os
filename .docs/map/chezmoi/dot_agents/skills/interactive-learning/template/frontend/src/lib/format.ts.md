# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts`

Fixed decimals with a true minus sign, for readable tabular numbers.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx`](../components/ui.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts`](useRequest.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`errorMessage`](#interface-errorMessage) | function | ×1 | ×1 |  | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:6-9` |
| [`formatNumber`](#interface-formatNumber) | function | ×1 | ×1 | Fixed decimals with a true minus sign, for readable tabular numbers. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:2-4` |

<a id="interface-errorMessage"></a>

**`errorMessage`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:6-9` · function · ×1 files · ×1 uses

```ts
export function errorMessage(error: unknown): string
```

<a id="interface-formatNumber"></a>

**`formatNumber`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:2-4` · function · ×1 files · ×1 uses

```ts
export function formatNumber(value: number, decimals = 2): string
```

Fixed decimals with a true minus sign, for readable tabular numbers.
