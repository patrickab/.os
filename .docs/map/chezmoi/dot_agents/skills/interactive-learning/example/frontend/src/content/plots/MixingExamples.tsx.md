# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/`](../plots.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx`](../../components/PlotControls.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx`](../../components/Scene.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ui.tsx`](../../components/ui.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts`](../../lib/colors.ts.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx`](../../lib/theme.tsx.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/Examples.tsx`](Examples.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`AttentionExample`](#interface-AttentionExample) | function | ×0 | ×0 | The same query and window expand from a planar teaching example into spatial attention. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx:220-414` |
| [`ConvolutionExample`](#interface-ConvolutionExample) | function | ×0 | ×0 | One toy kernel slid over a toy blob, in three user-driven steps on the same cubes. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx:102-203` |

<a id="interface-AttentionExample"></a>

**`AttentionExample`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx:220-414` · function · ×0 files · ×0 uses

```tsx
export function AttentionExample()
```

The same query and window expand from a planar teaching example into spatial attention.

<a id="interface-ConvolutionExample"></a>

**`ConvolutionExample`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx:102-203` · function · ×0 files · ×0 uses

```tsx
export function ConvolutionExample()
```

One toy kernel slid over a toy blob, in three user-driven steps on the same cubes.

- 2D: one slice, a 3 × 3 kernel and the whole output feature map
- Depth: hidden layers grow out of the slice, the kernel becomes 3 × 3 × 3
- Stride 2: odd outputs vanish, the kept ones close up into a 4³ grid
