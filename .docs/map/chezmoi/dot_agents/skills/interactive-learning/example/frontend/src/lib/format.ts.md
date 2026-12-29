# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts`

Fixed decimals with a true minus sign, for readable tabular numbers.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx`](../components/ui.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzExplorer.tsx`](../content/HelmholtzExplorer.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/Architecture.tsx`](../content/guide/Architecture.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/Learning.tsx`](../content/guide/Learning.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts`](useRequest.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`formatNumber`](#interface-formatNumber) | function | ×4 | ×20 | Fixed decimals with a true minus sign, for readable tabular numbers. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:2-4` |
| [`errorMessage`](#interface-errorMessage) | function | ×1 | ×1 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:6-9` |

<a id="interface-formatNumber"></a>

**`formatNumber`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:2-4` · function · ×4 files · ×20 uses

```ts
export function formatNumber(value: number, decimals = 2): string
```

Fixed decimals with a true minus sign, for readable tabular numbers.

<a id="interface-errorMessage"></a>

**`errorMessage`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:6-9` · function · ×1 files · ×1 uses

```ts
export function errorMessage(error: unknown): string
```
