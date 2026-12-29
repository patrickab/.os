# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx`

3D voxel scene with orbit, outlines, links and formula callouts, adapted from Cool Frog's `TensorScenes.tsx`. Lazy-load…

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/`](../components.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts`](../lib/colors.ts.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx`](../lib/theme.tsx.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`](../content/plots/MixingExamples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/TensorExample.tsx`](../content/plots/TensorExample.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Callout`](#interface-Callout) | type | ×2 | ×4 | Annotation placed in the scene's side gutter, tied to `anchor` by a leader line in `color` (CSS). | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:124` |
| [`Scene`](#interface-Scene) | function | ×2 | ×6 | Source canvas with theme colors, optional gutter callouts and a visible WebGL failure state. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:319-324` |
| [`Voxels`](#interface-Voxels) | function | ×2 | ×3 | Instanced cubes. Position and scale changes animate so every element can be followed, unless the user prefers reduced… | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:30-87` |
| [`dim`](#interface-dim) | constant | ×2 | ×3 | Mix a linear color toward the surface, 0 keeps it, 1 is the surface. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:21` |
| [`linearColor`](#interface-linearColor) | constant | ×2 | ×3 | 8-bit sRGB to the linear working space of three.js. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:24` |
| [`HIDDEN_SCALE`](#interface-HIDDEN_SCALE) | constant | ×1 | ×4 | Scale at or below which an instance stands for "not shown" and is ignored when framing. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:12` |
| [`Outline`](#interface-Outline) | function | ×1 | ×6 | Box outline from `min` to `max` corner, in ink unless `color` (linear RGB) is given. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:98-111` |
| [`Segments`](#interface-Segments) | function | ×1 | ×2 | Straight segments between consecutive point pairs, in ink unless `color` (linear RGB) is given. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:114-121` |
| [`boundsOf`](#interface-boundsOf) | function | ×1 | ×1 | Box enclosing every visible instance (scale above `HIDDEN_SCALE`) of the layouts. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:327-337` |

<a id="interface-Callout"></a>

**`Callout`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:124` · type · ×2 files · ×4 uses

```tsx
export type Callout
```

Annotation placed in the scene's side gutter, tied to `anchor` by a leader line in `color` (CSS).

<a id="interface-Scene"></a>

**`Scene`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:319-324` · function · ×2 files · ×6 uses

```tsx
export function Scene({ bounds, label, height = 380, callouts = [], children }: {
  bounds: THREE.Box3; label: string; height?: number; callouts?: Callout[]; children: ReactNode
})
```

Source canvas with theme colors, optional gutter callouts and a visible WebGL failure state.

<a id="interface-Voxels"></a>

**`Voxels`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:30-87` · function · ×2 files · ×3 uses

```tsx
export function Voxels({ positions, scales, colors, onHover, onSelect }: {
  positions: Float32Array; scales: Float32Array; colors: Float32Array
  onHover?: (index: number | undefined) => void; onSelect?: (index: number) => void
})
```

Instanced cubes. Position and scale changes animate so every element can be followed, unless the user prefers reduced motion. Colors switch at once.

<a id="interface-dim"></a>

**`dim`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:21` · constant · ×2 files · ×3 uses

```tsx
export const dim
```

Mix a linear color toward the surface, 0 keeps it, 1 is the surface.

<a id="interface-linearColor"></a>

**`linearColor`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:24` · constant · ×2 files · ×3 uses

```tsx
export const linearColor
```

8-bit sRGB to the linear working space of three.js.

<a id="interface-HIDDEN_SCALE"></a>

**`HIDDEN_SCALE`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:12` · constant · ×1 files · ×4 uses

```tsx
export const HIDDEN_SCALE
```

Scale at or below which an instance stands for "not shown" and is ignored when framing.

<a id="interface-Outline"></a>

**`Outline`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:98-111` · function · ×1 files · ×6 uses

```tsx
export function Outline({ min, max, opacity = 1, color }: { min: THREE.Vector3Tuple; max: THREE.Vector3Tuple; opacity?: number; color?: readonly number[] })
```

Box outline from `min` to `max` corner, in ink unless `color` (linear RGB) is given.

<a id="interface-Segments"></a>

**`Segments`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:114-121` · function · ×1 files · ×2 uses

```tsx
export function Segments({ points, opacity = 1, color }: { points: number[]; opacity?: number; color?: readonly number[] })
```

Straight segments between consecutive point pairs, in ink unless `color` (linear RGB) is given.

<a id="interface-boundsOf"></a>

**`boundsOf`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx:327-337` · function · ×1 files · ×1 uses

```tsx
export function boundsOf(layouts: { positions: Float32Array; scales: Float32Array }[]): THREE.Box3
```

Box enclosing every visible instance (scale above `HIDDEN_SCALE`) of the layouts.
