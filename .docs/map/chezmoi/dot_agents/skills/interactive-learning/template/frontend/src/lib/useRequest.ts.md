# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/`](../lib.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts`](format.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`RequestState`](#interface-RequestState) | type | ×0 | ×0 | `previous` is the last successful result while a newer request is running. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts:6-9` |
| [`useRequest`](#interface-useRequest) | function | ×0 | ×0 | Run `load` whenever `deps` change and abort the outdated request. `retry` runs the same request again after an error. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts:15-30` |

<a id="interface-RequestState"></a>

**`RequestState`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts:6-9` · type · ×0 files · ×0 uses

```ts
export type RequestState<T>
```

`previous` is the last successful result while a newer request is running.

<a id="interface-useRequest"></a>

**`useRequest`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/useRequest.ts:15-30` · function · ×0 files · ×0 uses

```ts
export function useRequest<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList): [RequestState<T>, () => void]
```

Run `load` whenever `deps` change and abort the outdated request.
`retry` runs the same request again after an error.
