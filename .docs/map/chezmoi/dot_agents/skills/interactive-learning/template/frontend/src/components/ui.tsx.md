# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/`](../components.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts`](../lib/format.ts.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/App.tsx`](../App.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Disclosure`](#interface-Disclosure) | function | ×1 | ×2 | Native `details` with a rotating chevron. Keyboard and screen readers work without script. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:15-25` |
| [`Button`](#interface-Button) | function | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:48-51` |
| [`Eq`](#interface-Eq) | function | ×0 | ×0 | Typeset a display equation with keyboard-accessible overflow on narrow screens. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:80-84` |
| [`HEADING`](#interface-HEADING) | constant | ×0 | ×0 | Subheading above a group of related controls or facts. Use `h3` below a section heading. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:7` |
| [`InlineMath`](#interface-InlineMath) | function | ×0 | ×0 | Typeset a compact expression inside prose, without dollar-sign delimiters. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:87-89` |
| [`Panel`](#interface-Panel) | function | ×0 | ×0 | Container for a meaningful experiment or aside. Plain prose stays outside panels. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:10-12` |
| [`RangeField`](#interface-RangeField) | function | ×0 | ×0 | Labeled single-thumb slider with a numeric readout. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:29-46` |

<a id="interface-Disclosure"></a>

**`Disclosure`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:15-25` · function · ×1 files · ×2 uses

```tsx
export function Disclosure({ label, defaultOpen, className = '', children }: {
  label: string; defaultOpen?: boolean; className?: string; children: ReactNode
})
```

Native `details` with a rotating chevron. Keyboard and screen readers work without script.

<a id="interface-Button"></a>

**`Button`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:48-51` · function · ×0 files · ×0 uses

```tsx
export function Button({ children, onClick }: { children: ReactNode; onClick: () => void })
```

<a id="interface-Eq"></a>

**`Eq`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:80-84` · function · ×0 files · ×0 uses

```tsx
export function Eq({ children }: { children: string })
```

Typeset a display equation with keyboard-accessible overflow on narrow screens.

<a id="interface-HEADING"></a>

**`HEADING`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:7` · constant · ×0 files · ×0 uses

```tsx
export const HEADING
```

Subheading above a group of related controls or facts. Use `h3` below a section heading.

<a id="interface-InlineMath"></a>

**`InlineMath`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:87-89` · function · ×0 files · ×0 uses

```tsx
export function InlineMath({ children }: { children: string })
```

Typeset a compact expression inside prose, without dollar-sign delimiters.

<a id="interface-Panel"></a>

**`Panel`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:10-12` · function · ×0 files · ×0 uses

```tsx
export function Panel({ className = '', children }: { className?: string; children: ReactNode })
```

Container for a meaningful experiment or aside. Plain prose stays outside panels.

<a id="interface-RangeField"></a>

**`RangeField`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:29-46` · function · ×0 files · ×0 uses

```tsx
export function RangeField({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void
})
```

Labeled single-thumb slider with a numeric readout.
