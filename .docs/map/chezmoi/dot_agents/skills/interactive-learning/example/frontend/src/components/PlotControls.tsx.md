# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/`](../components.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`](../content/plots/MixingExamples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/TensorExample.tsx`](../content/plots/TensorExample.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Segmented`](#interface-Segmented) | function | ×2 | ×5 | Cool Frog's native radio group and segmented-control styling. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:4-18` |
| [`Slider`](#interface-Slider) | function | ×2 | ×4 | Cool Frog's single-coordinate slider. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/PlotControls.tsx:21-36` |

<a id="interface-Segmented"></a>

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

<a id="interface-Slider"></a>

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
