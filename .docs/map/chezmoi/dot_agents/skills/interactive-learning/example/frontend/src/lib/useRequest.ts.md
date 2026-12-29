# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](../lib.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts`](format.ts.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzExplorer.tsx`](../content/HelmholtzExplorer.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`useRequest`](#interface-useRequest) | function | ×1 | ×1 | Run `load` whenever `deps` change and abort the outdated request. `retry` runs the same request again after an error. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:15-30` |
| [`RequestState`](#interface-RequestState) | type | ×0 | ×0 | `previous` is the last successful result while a newer request is running. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:6-9` |

<a id="interface-useRequest"></a>

**`useRequest`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:15-30` · function · ×1 files · ×1 uses

```ts
export function useRequest<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList): [RequestState<T>, () => void]
```

Run `load` whenever `deps` change and abort the outdated request.
`retry` runs the same request again after an error.

<a id="interface-RequestState"></a>

**`RequestState`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:6-9` · type · ×0 files · ×0 uses

```ts
export type RequestState<T>
```

`previous` is the last successful result while a newer request is running.
