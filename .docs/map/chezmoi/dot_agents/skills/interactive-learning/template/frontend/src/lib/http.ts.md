# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/http.ts`

Turn a FastAPI error body into one readable line. `detail` is a string or a list of validation errors.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/api.ts`](../api.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`fetchJson`](#interface-fetchJson) | function | ×1 | ×1 | Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/http.ts:15-27` |

<a id="interface-fetchJson"></a>

**`fetchJson`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/http.ts:15-27` · function · ×1 files · ×1 uses

```ts
export async function fetchJson<T>(url: string, signal: AbortSignal, body?: unknown): Promise<T>
```

Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK.
