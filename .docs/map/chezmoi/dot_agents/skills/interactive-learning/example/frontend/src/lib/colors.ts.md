# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts`

Theme palette, series colors and colormaps for plots, adapted from Cool Frog's `colormap.ts`.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx`](../components/Scene.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`](../content/plots/MixingExamples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/TensorExample.tsx`](../content/plots/TensorExample.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`oklchToLinear`](#interface-oklchToLinear) | function | ×3 | ×13 | OKLCH to linear sRGB in [0, 1], the working color space of three.js. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:65-76` |
| [`themeColors`](#interface-themeColors) | constant | ×3 | ×6 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:60` |
| [`ColorScale`](#interface-ColorScale) | type | ×2 | ×5 | Colormap over `range`, `log` maps log10 of the value, values outside `range` clip to the end colors. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:21` |
| [`colorAt`](#interface-colorAt) | function | ×2 | ×4 | 8-bit sRGB color of `value` on `scale`. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:34-40` |
| [`oklchCss`](#interface-oklchCss) | constant | ×2 | ×12 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:62` |
| [`oklchHex`](#interface-oklchHex) | function | ×2 | ×3 | OKLCH to `#rrggbb`, the color form KaTeX's `\textcolor` accepts. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:79-82` |
| [`Axis`](#interface-Axis) | type | ×1 | ×3 | Tensor axis kinds of the shape notation, one fixed color each in formulas and 3D scenes. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:43` |
| [`Palette`](#interface-Palette) | type | ×1 | ×2 | Renderer colors of one theme. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:46` |
| [`Colormap`](#interface-Colormap) | type | ×0 | ×0 | Perceptually ordered colormaps, 9 stops sampled from matplotlib. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:13` |

<a id="interface-oklchToLinear"></a>

**`oklchToLinear`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:65-76` · function · ×3 files · ×13 uses

```ts
export function oklchToLinear([lightness, chroma, hue]: readonly number[]): [number, number, number]
```

OKLCH to linear sRGB in [0, 1], the working color space of three.js.

<a id="interface-themeColors"></a>

**`themeColors`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:60` · constant · ×3 files · ×6 uses

```ts
export const themeColors
```

<a id="interface-ColorScale"></a>

**`ColorScale`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:21` · type · ×2 files · ×5 uses

```ts
export type ColorScale
```

Colormap over `range`, `log` maps log10 of the value, values outside `range` clip to the end colors.

<a id="interface-colorAt"></a>

**`colorAt`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:34-40` · function · ×2 files · ×4 uses

```ts
export function colorAt(value: number, scale: ColorScale): Rgb
```

8-bit sRGB color of `value` on `scale`.

<a id="interface-oklchCss"></a>

**`oklchCss`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:62` · constant · ×2 files · ×12 uses

```ts
export const oklchCss
```

<a id="interface-oklchHex"></a>

**`oklchHex`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:79-82` · function · ×2 files · ×3 uses

```ts
export function oklchHex(color: readonly number[]): string
```

OKLCH to `#rrggbb`, the color form KaTeX's `\textcolor` accepts.

<a id="interface-Axis"></a>

**`Axis`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:43` · type · ×1 files · ×3 uses

```ts
export type Axis
```

Tensor axis kinds of the shape notation, one fixed color each in formulas and 3D scenes.

<a id="interface-Palette"></a>

**`Palette`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:46` · type · ×1 files · ×2 uses

```ts
export type Palette
```

Renderer colors of one theme.

<a id="interface-Colormap"></a>

**`Colormap`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:13` · type · ×0 files · ×0 uses

```ts
export type Colormap
```

Perceptually ordered colormaps, 9 stops sampled from matplotlib.

- `sequential`: viridis, monotonic lightness, colorblind-safe
- `diverging`: RdBu reversed, light at 0, blue negative, red positive
- `magnitude`: Reds, light at 0, for nonnegative values
