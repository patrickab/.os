# `chezmoi/dot_pi/agent/extensions/btw/index.ts`

btw: side questions about the current conversation that never touch the main run or session.

## Directory

- [`chezmoi/dot_pi/agent/extensions/btw/`](../btw.md)

## Imports

- [`chezmoi/dot_pi/agent/extensions/btw/core.ts`](core.ts.md)
- [`chezmoi/dot_pi/agent/extensions/btw/widget.ts`](widget.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`RPC_PUBLISH_INTERVAL_MS`](#interface-RPC_PUBLISH_INTERVAL_MS) | constant | ×0 | ×0 | The RPC widget carries at most one `btw_state` line per this many ms; the last state always goes out. | `chezmoi/dot_pi/agent/extensions/btw/index.ts:44` |
| [`default`](#interface-default) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/btw/index.ts:85-197` |
| [`hostSession`](#interface-hostSession) | function | ×0 | ×0 | The main session of `ctx` as the core sees it: read only. | `chezmoi/dot_pi/agent/extensions/btw/index.ts:66-83` |
| [`toModelContext`](#interface-toModelContext) | function | ×0 | ×0 | The plain completion context as a pi-ai `Context`: earlier answers become assistant messages of `model`. | `chezmoi/dot_pi/agent/extensions/btw/index.ts:47-63` |

<a id="interface-RPC_PUBLISH_INTERVAL_MS"></a>

**`RPC_PUBLISH_INTERVAL_MS`** · `chezmoi/dot_pi/agent/extensions/btw/index.ts:44` · constant · ×0 files · ×0 uses

```ts
export const RPC_PUBLISH_INTERVAL_MS
```

The RPC widget carries at most one `btw_state` line per this many ms; the last state always goes out.

<a id="interface-default"></a>

**`default`** · `chezmoi/dot_pi/agent/extensions/btw/index.ts:85-197` · function · ×0 files · ×0 uses

```ts
export default function (pi: ExtensionAPI)
```

<a id="interface-hostSession"></a>

**`hostSession`** · `chezmoi/dot_pi/agent/extensions/btw/index.ts:66-83` · function · ×0 files · ×0 uses

```ts
export function hostSession(ctx: ExtensionContext): BtwSession
```

The main session of `ctx` as the core sees it: read only.

<a id="interface-toModelContext"></a>

**`toModelContext`** · `chezmoi/dot_pi/agent/extensions/btw/index.ts:47-63` · function · ×0 files · ×0 uses

```ts
export function toModelContext(context: BtwCompletionContext, model: Model<Api>): Context
```

The plain completion context as a pi-ai `Context`: earlier answers become assistant messages of `model`.
