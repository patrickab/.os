# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useDebounced.ts`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzExplorer.tsx`](../content/HelmholtzExplorer.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`useDebounced`](#interface-useDebounced) | function | ×1 | ×2 | Lags `value` by `delay` ms so rapid slider changes send one request. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useDebounced.ts:4-11` |

<a id="interface-useDebounced"></a>

**`useDebounced`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useDebounced.ts:4-11` · function · ×1 files · ×2 uses

```ts
export function useDebounced<T>(value: T, delay: number): T
```

Lags `value` by `delay` ms so rapid slider changes send one request.
