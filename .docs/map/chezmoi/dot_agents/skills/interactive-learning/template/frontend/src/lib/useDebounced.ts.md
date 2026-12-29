# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useDebounced.ts`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/`](../lib.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`useDebounced`](#interface-useDebounced) | function | ×0 | ×0 | Lags `value` by `delay` ms so rapid slider changes send one request. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useDebounced.ts:4-11` |

<a id="interface-useDebounced"></a>

**`useDebounced`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useDebounced.ts:4-11` · function · ×0 files · ×0 uses

```ts
export function useDebounced<T>(value: T, delay: number): T
```

Lags `value` by `delay` ms so rapid slider changes send one request.
