# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components`

?

## Parent

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)

## Contents

| Name                                                 | Description |
| ---------------------------------------------------- | --- |
| [`PlotControls.tsx`](components/PlotControls.tsx.md) | ? |
| [`Scene.tsx`](components/Scene.tsx.md)               | 3D voxel scene with orbit, outlines, links and formula callouts, adapted from Cool Frog's `TensorScenes.tsx`. Lazy-load… |
| [`Sidebar.tsx`](components/Sidebar.tsx.md)           | ? |
| [`ThemeToggle.tsx`](components/ThemeToggle.tsx.md)   | ? |
| [`ui.tsx`](components/ui.tsx.md)                     | ? |

## Imports from

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/`](content.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/`](content/guide.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/`](content/plots.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Disclosure`](components/ui.tsx.md#interface-Disclosure) | function | ×9 | ×60 | Native `details` with a rotating chevron. Keyboard and screen readers work without script. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:15-25` |
| [`InlineMath`](components/ui.tsx.md#interface-InlineMath) | function | ×9 | ×214 | Typeset a compact expression inside prose, without dollar-sign delimiters. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:87-89` |
| [`Eq`](components/ui.tsx.md#interface-Eq) | function | ×8 | ×42 | Typeset a display equation with keyboard-accessible overflow on narrow screens. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:80-84` |
| [`Panel`](components/ui.tsx.md#interface-Panel) | function | ×7 | ×44 | Container for a meaningful experiment or aside. Plain prose stays outside panels. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:10-12` |
| [`HEADING`](components/ui.tsx.md#interface-HEADING) | constant | ×4 | ×19 | Subheading above a group of related controls or facts. Use `h3` below a section heading. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:7` |
| [`RangeField`](components/ui.tsx.md#interface-RangeField) | function | ×3 | ×10 | Labeled single-thumb slider with a numeric readout. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:29-46` |
| [`Button`](components/ui.tsx.md#interface-Button) | function | ×2 | ×8 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:48-51` |
| [`Callout`](components/Scene.tsx.md#interface-Callout) | type | ×2 | ×4 | Annotation placed in the scene's side gutter, tied to `anchor` by a leader line in `color` (CSS). | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:124` |
| [`Scene`](components/Scene.tsx.md#interface-Scene) | function | ×2 | ×6 | Source canvas with theme colors, optional gutter callouts and a visible WebGL failure state. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:319-324` |
| [`Segmented`](components/PlotControls.tsx.md#interface-Segmented) | function | ×2 | ×5 | Cool Frog's native radio group and segmented-control styling. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:4-18` |
| [`Slider`](components/PlotControls.tsx.md#interface-Slider) | function | ×2 | ×4 | Cool Frog's single-coordinate slider. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:21-36` |
| [`Voxels`](components/Scene.tsx.md#interface-Voxels) | function | ×2 | ×3 | Instanced cubes. Position and scale changes animate so every element can be followed, unless the user prefers reduced… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:30-87` |
| [`dim`](components/Scene.tsx.md#interface-dim) | constant | ×2 | ×3 | Mix a linear color toward the surface, 0 keeps it, 1 is the surface. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:21` |
| [`linearColor`](components/Scene.tsx.md#interface-linearColor) | constant | ×2 | ×3 | 8-bit sRGB to the linear working space of three.js. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:24` |
| [`HIDDEN_SCALE`](components/Scene.tsx.md#interface-HIDDEN_SCALE) | constant | ×1 | ×4 | Scale at or below which an instance stands for "not shown" and is ignored when framing. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:12` |
| [`Outline`](components/Scene.tsx.md#interface-Outline) | function | ×1 | ×6 | Box outline from `min` to `max` corner, in ink unless `color` (linear RGB) is given. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:98-111` |
| [`Segments`](components/Scene.tsx.md#interface-Segments) | function | ×1 | ×2 | Straight segments between consecutive point pairs, in ink unless `color` (linear RGB) is given. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:114-121` |
| [`Sidebar`](components/Sidebar.tsx.md#interface-Sidebar) | function | ×1 | ×1 | Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Sidebar.tsx:8-37` |
| [`ThemeToggle`](components/ThemeToggle.tsx.md#interface-ThemeToggle) | function | ×1 | ×1 | Fixed icon-only light/dark button. The label names the action, so it reads "Switch to dark mode" while the page is… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ThemeToggle.tsx:4-15` |
| [`boundsOf`](components/Scene.tsx.md#interface-boundsOf) | function | ×1 | ×1 | Box enclosing every visible instance (scale above `HIDDEN_SCALE`) of the layouts. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:327-337` |

**`Disclosure`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:15-25` · function · ×9 files · ×60 uses

```tsx
export function Disclosure({ label, defaultOpen, className = '', children }: {
  label: string; defaultOpen?: boolean; className?: string; children: ReactNode
})
```

Native `details` with a rotating chevron. Keyboard and screen readers work without script.

**`InlineMath`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:87-89` · function · ×9 files · ×214 uses

```tsx
export function InlineMath({ children }: { children: string })
```

Typeset a compact expression inside prose, without dollar-sign delimiters.

**`Eq`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:80-84` · function · ×8 files · ×42 uses

```tsx
export function Eq({ children }: { children: string })
```

Typeset a display equation with keyboard-accessible overflow on narrow screens.

**`Panel`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:10-12` · function · ×7 files · ×44 uses

```tsx
export function Panel({ className = '', children }: { className?: string; children: ReactNode })
```

Container for a meaningful experiment or aside. Plain prose stays outside panels.

**`HEADING`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:7` · constant · ×4 files · ×19 uses

```tsx
export const HEADING
```

Subheading above a group of related controls or facts. Use `h3` below a section heading.

**`RangeField`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:29-46` · function · ×3 files · ×10 uses

```tsx
export function RangeField({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void
})
```

Labeled single-thumb slider with a numeric readout.

**`Button`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx:48-51` · function · ×2 files · ×8 uses

```tsx
export function Button({ children, onClick }: { children: ReactNode; onClick: () => void })
```

**`Callout`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:124` · type · ×2 files · ×4 uses

```tsx
export type Callout
```

Annotation placed in the scene's side gutter, tied to `anchor` by a leader line in `color` (CSS).

**`Scene`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:319-324` · function · ×2 files · ×6 uses

```tsx
export function Scene({ bounds, label, height = 380, callouts = [], children }: {
  bounds: THREE.Box3; label: string; height?: number; callouts?: Callout[]; children: ReactNode
})
```

Source canvas with theme colors, optional gutter callouts and a visible WebGL failure state.

**`Segmented`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:4-18` · function · ×2 files · ×5 uses

```tsx
export function Segmented<T extends string | number>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
})
```

Cool Frog's native radio group and segmented-control styling.

**`Slider`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:21-36` · function · ×2 files · ×4 uses

```tsx
export function Slider({ label, min, max, step = 1, values, onChange }: {
  label: string
  min: number
  max: number
  step?: number
  values: number[]
  onChange: (values: number[]) => void
})
```

Cool Frog's single-coordinate slider.

**`Voxels`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:30-87` · function · ×2 files · ×3 uses

```tsx
export function Voxels({ positions, scales, colors, onHover, onSelect }: {
  positions: Float32Array; scales: Float32Array; colors: Float32Array
  onHover?: (index: number | undefined) => void; onSelect?: (index: number) => void
})
```

Instanced cubes. Position and scale changes animate so every element can be followed, unless the user prefers reduced motion. Colors switch at once.

**`dim`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:21` · constant · ×2 files · ×3 uses

```tsx
export const dim
```

Mix a linear color toward the surface, 0 keeps it, 1 is the surface.

**`linearColor`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:24` · constant · ×2 files · ×3 uses

```tsx
export const linearColor
```

8-bit sRGB to the linear working space of three.js.

**`HIDDEN_SCALE`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:12` · constant · ×1 files · ×4 uses

```tsx
export const HIDDEN_SCALE
```

Scale at or below which an instance stands for "not shown" and is ignored when framing.

**`Outline`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:98-111` · function · ×1 files · ×6 uses

```tsx
export function Outline({ min, max, opacity = 1, color }: { min: THREE.Vector3Tuple; max: THREE.Vector3Tuple; opacity?: number; color?: readonly number[] })
```

Box outline from `min` to `max` corner, in ink unless `color` (linear RGB) is given.

**`Segments`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:114-121` · function · ×1 files · ×2 uses

```tsx
export function Segments({ points, opacity = 1, color }: { points: number[]; opacity?: number; color?: readonly number[] })
```

Straight segments between consecutive point pairs, in ink unless `color` (linear RGB) is given.

**`Sidebar`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Sidebar.tsx:8-37` · function · ×1 files · ×1 uses

```tsx
export function Sidebar({ chapters, activeChapter, activeSection, onNavigate }: {
  chapters: Chapter[]; activeChapter: string; activeSection: string; onNavigate: (hash: string) => void
})
```

Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.
`activeSection` follows the scroll position inside the open chapter. `onNavigate` runs on every link click.

**`ThemeToggle`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ThemeToggle.tsx:4-15` · function · ×1 files · ×1 uses

```tsx
export function ThemeToggle()
```

Fixed icon-only light/dark button. The label names the action, so it reads "Switch to dark mode" while the page is light.

**`boundsOf`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:327-337` · function · ×1 files · ×1 uses

```tsx
export function boundsOf(layouts: { positions: Float32Array; scales: Float32Array }[]): THREE.Box3
```

Box enclosing every visible instance (scale above `HIDDEN_SCALE`) of the layouts.
