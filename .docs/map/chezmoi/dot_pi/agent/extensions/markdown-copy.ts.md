# `chezmoi/dot_pi/agent/extensions/markdown-copy.ts`

Copying a selection of the transcript (fullscreen mode) puts the messages' markdown on the clipboard, not the rendered…

## Directory

- [`chezmoi/dot_pi/agent/extensions/`](../extensions.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`blocksOf`](#interface-blocksOf) | function | ×0 | ×0 | The blocks of `markdown` with their offsets: what a selection can start or end in. | `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:47-90` |
| [`default`](#interface-default) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:156-186` |
| [`markdownOfSelection`](#interface-markdownOfSelection) | function | ×0 | ×0 | The markdown of `sources` that `selected` (rendered text) shows, or `selected` itself when none does. | `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:105-138` |

<a id="interface-blocksOf"></a>

**`blocksOf`** · `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:47-90` · function · ×0 files · ×0 uses

```ts
export function blocksOf(markdown: string): Block[]
```

The blocks of `markdown` with their offsets: what a selection can start or end in.

<a id="interface-default"></a>

**`default`** · `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:156-186` · function · ×0 files · ×0 uses

```ts
export default function (pi: ExtensionAPI)
```

<a id="interface-markdownOfSelection"></a>

**`markdownOfSelection`** · `chezmoi/dot_pi/agent/extensions/markdown-copy.ts:105-138` · function · ×0 files · ×0 uses

```ts
export function markdownOfSelection(selected: string, sources: readonly string[]): string
```

The markdown of `sources` that `selected` (rendered text) shows, or `selected` itself when none does.
