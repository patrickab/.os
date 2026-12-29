# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/PlotControls.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/`](../components.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Segmented`](#interface-Segmented) | function | ×0 | ×0 | Cool Frog's native radio group and segmented-control styling. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/PlotControls.tsx:4-18` |
| [`Slider`](#interface-Slider) | function | ×0 | ×0 | Cool Frog's single-coordinate slider. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/PlotControls.tsx:21-36` |

<a id="interface-Segmented"></a>

**`Segmented`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/PlotControls.tsx:4-18` · function · ×0 files · ×0 uses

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

**`Slider`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/PlotControls.tsx:21-36` · function · ×0 files · ×0 uses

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
