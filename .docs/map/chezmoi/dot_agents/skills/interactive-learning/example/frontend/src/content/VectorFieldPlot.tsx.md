# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/`](../content.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/api.ts`](../api.ts.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useElementWidth.ts`](../lib/useElementWidth.ts.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/HelmholtzExplorer.tsx`](HelmholtzExplorer.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`ARROW_PER_UNIT`](#interface-ARROW_PER_UNIT) | constant | ×1 | ×1 | Arrow length in axis units per unit of field magnitude. Fixed and identical for every figure, so slider changes visibly… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:27` |
| [`Mode`](#interface-Mode) | type | ×1 | ×2 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:5` |
| [`Probe`](#interface-Probe) | type | ×1 | ×1 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:6` |
| [`VectorFieldPlot`](#interface-VectorFieldPlot) | function | ×1 | ×1 | Quiver plot with equal x and y scale. Pointer or arrow keys select a grid point. Extent and arrow scale are constants,… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:41-123` |
| [`vectorOf`](#interface-vectorOf) | function | ×1 | ×1 | Component vector of a point for one mode. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:9-13` |

<a id="interface-ARROW_PER_UNIT"></a>

**`ARROW_PER_UNIT`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:27` · constant · ×1 files · ×1 uses

```tsx
export const ARROW_PER_UNIT
```

Arrow length in axis units per unit of field magnitude. Fixed and identical for every figure, so slider changes visibly change arrow length and figures compare directly.

<a id="interface-Mode"></a>

**`Mode`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:5` · type · ×1 files · ×2 uses

```tsx
export type Mode
```

<a id="interface-Probe"></a>

**`Probe`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:6` · type · ×1 files · ×1 uses

```tsx
export type Probe
```

<a id="interface-VectorFieldPlot"></a>

**`VectorFieldPlot`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:41-123` · function · ×1 files · ×1 uses

```tsx
export function VectorFieldPlot({ points, mode, probe, onProbe, dimmed, label, describedBy }: {
  points: FieldPoint[]; mode: Mode; probe: Probe | null; onProbe: (probe: Probe | null) => void
  dimmed: boolean; label: string; describedBy: string
})
```

Quiver plot with equal x and y scale. Pointer or arrow keys select a grid point.
Extent and arrow scale are constants, so several plots of the same size are directly comparable.
The wrapper is the only tab stop, the SVG itself is decorative and described by the caption outside it.
The first arrow key press without a probe selects the center grid point, later presses move it.

<a id="interface-vectorOf"></a>

**`vectorOf`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/VectorFieldPlot.tsx:9-13` · function · ×1 files · ×1 uses

```tsx
export function vectorOf(point: FieldPoint, mode: Mode): [number, number]
```

Component vector of a point for one mode.
