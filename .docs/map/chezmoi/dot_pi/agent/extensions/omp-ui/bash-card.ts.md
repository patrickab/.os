# `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts`

The bash tool row: what the call is for, the command in one line, the end of its output.

## Directory

- [`chezmoi/dot_pi/agent/extensions/omp-ui/`](../omp-ui.md)

## Imported by

- [`chezmoi/dot_pi/agent/extensions/omp-ui/index.ts`](index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`BASH_DESCRIPTION_GUIDE`](#interface-BASH_DESCRIPTION_GUIDE) | constant | ×1 | ×1 | The parameter the bash tool gains, see `describedBashTool` in index.ts. | `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:33-35` |
| [`renderBashCard`](#interface-renderBashCard) | function | ×1 | ×1 |  | `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:73-92` |
| [`BashRow`](#interface-BashRow) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:20-30` |

<a id="interface-BASH_DESCRIPTION_GUIDE"></a>

**`BASH_DESCRIPTION_GUIDE`** · `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:33-35` · constant · ×1 files · ×1 uses

```ts
export const BASH_DESCRIPTION_GUIDE
```

The parameter the bash tool gains, see `describedBashTool` in index.ts.

<a id="interface-renderBashCard"></a>

**`renderBashCard`** · `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:73-92` · function · ×1 files · ×1 uses

```ts
export function renderBashCard(row: BashRow, theme: Theme, width: number): string[]
```

<a id="interface-BashRow"></a>

**`BashRow`** · `chezmoi/dot_pi/agent/extensions/omp-ui/bash-card.ts:20-30` · interface · ×0 files · ×0 uses

```ts
export interface BashRow
```
