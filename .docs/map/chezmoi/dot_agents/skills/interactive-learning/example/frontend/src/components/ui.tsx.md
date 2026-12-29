# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/`](../components.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts`](../lib/format.ts.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/App.tsx`](../App.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/Assumptions.tsx`](../content/Assumptions.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzExplorer.tsx`](../content/HelmholtzExplorer.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzIdea.tsx`](../content/HelmholtzIdea.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzLimits.tsx`](../content/HelmholtzLimits.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/ReportGuide.tsx`](../content/ReportGuide.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/Architecture.tsx`](../content/guide/Architecture.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/Learning.tsx`](../content/guide/Learning.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/Overview.tsx`](../content/guide/Overview.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/Examples.tsx`](../content/plots/Examples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`](../content/plots/MixingExamples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/TensorExample.tsx`](../content/plots/TensorExample.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Disclosure`](#interface-Disclosure) | function | ×9 | ×60 | Native `details` with a rotating chevron. Keyboard and screen readers work without script. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:15-25` |
| [`InlineMath`](#interface-InlineMath) | function | ×9 | ×214 | Typeset a compact expression inside prose, without dollar-sign delimiters. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:87-89` |
| [`Eq`](#interface-Eq) | function | ×8 | ×42 | Typeset a display equation with keyboard-accessible overflow on narrow screens. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:80-84` |
| [`Panel`](#interface-Panel) | function | ×7 | ×44 | Container for a meaningful experiment or aside. Plain prose stays outside panels. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:10-12` |
| [`HEADING`](#interface-HEADING) | constant | ×4 | ×19 | Subheading above a group of related controls or facts. Use `h3` below a section heading. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:7` |
| [`RangeField`](#interface-RangeField) | function | ×3 | ×10 | Labeled single-thumb slider with a numeric readout. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:29-46` |
| [`Button`](#interface-Button) | function | ×2 | ×8 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:48-51` |

<a id="interface-Disclosure"></a>

**`Disclosure`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:15-25` · function · ×9 files · ×60 uses

```tsx
export function Disclosure({ label, defaultOpen, className = '', children }: {
  label: string; defaultOpen?: boolean; className?: string; children: ReactNode
})
```

Native `details` with a rotating chevron. Keyboard and screen readers work without script.

<a id="interface-InlineMath"></a>

**`InlineMath`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:87-89` · function · ×9 files · ×214 uses

```tsx
export function InlineMath({ children }: { children: string })
```

Typeset a compact expression inside prose, without dollar-sign delimiters.

<a id="interface-Eq"></a>

**`Eq`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:80-84` · function · ×8 files · ×42 uses

```tsx
export function Eq({ children }: { children: string })
```

Typeset a display equation with keyboard-accessible overflow on narrow screens.

<a id="interface-Panel"></a>

**`Panel`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:10-12` · function · ×7 files · ×44 uses

```tsx
export function Panel({ className = '', children }: { className?: string; children: ReactNode })
```

Container for a meaningful experiment or aside. Plain prose stays outside panels.

<a id="interface-HEADING"></a>

**`HEADING`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:7` · constant · ×4 files · ×19 uses

```tsx
export const HEADING
```

Subheading above a group of related controls or facts. Use `h3` below a section heading.

<a id="interface-RangeField"></a>

**`RangeField`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:29-46` · function · ×3 files · ×10 uses

```tsx
export function RangeField({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void
})
```

Labeled single-thumb slider with a numeric readout.

<a id="interface-Button"></a>

**`Button`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:48-51` · function · ×2 files · ×8 uses

```tsx
export function Button({ children, onClick }: { children: ReactNode; onClick: () => void })
```
