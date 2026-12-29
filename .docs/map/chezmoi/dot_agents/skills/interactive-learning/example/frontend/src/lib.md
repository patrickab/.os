# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib`

?

## Parent

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)

## Contents

| Name                                              | Description |
| ------------------------------------------------- | --- |
| [`colors.ts`](lib/colors.ts.md)                   | Theme palette, series colors and colormaps for plots, adapted from Cool Frog's `colormap.ts`. |
| [`format.ts`](lib/format.ts.md)                   | Fixed decimals with a true minus sign, for readable tabular numbers. |
| [`http.ts`](lib/http.ts.md)                       | Turn a FastAPI error body into one readable line. `detail` is a string or a list of validation errors. |
| [`theme.tsx`](lib/theme.tsx.md)                   | ? |
| [`useDebounced.ts`](lib/useDebounced.ts.md)       | ? |
| [`useElementWidth.ts`](lib/useElementWidth.ts.md) | ? |
| [`useRequest.ts`](lib/useRequest.ts.md)           | ? |

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/`](components.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/`](content.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/guide/`](content/guide.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/`](content/plots.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`formatNumber`](lib/format.ts.md#interface-formatNumber) | function | ×4 | ×20 | Fixed decimals with a true minus sign, for readable tabular numbers. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:2-4` |
| [`useTheme`](lib/theme.tsx.md#interface-useTheme) | function | ×4 | ×7 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:49-53` |
| [`oklchToLinear`](lib/colors.ts.md#interface-oklchToLinear) | function | ×3 | ×13 | OKLCH to linear sRGB in [0, 1], the working color space of three.js. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:65-76` |
| [`themeColors`](lib/colors.ts.md#interface-themeColors) | constant | ×3 | ×6 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:60` |
| [`ColorScale`](lib/colors.ts.md#interface-ColorScale) | type | ×2 | ×5 | Colormap over `range`, `log` maps log10 of the value, values outside `range` clip to the end colors. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:21` |
| [`colorAt`](lib/colors.ts.md#interface-colorAt) | function | ×2 | ×4 | 8-bit sRGB color of `value` on `scale`. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:34-40` |
| [`oklchCss`](lib/colors.ts.md#interface-oklchCss) | constant | ×2 | ×12 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:62` |
| [`oklchHex`](lib/colors.ts.md#interface-oklchHex) | function | ×2 | ×3 | OKLCH to `#rrggbb`, the color form KaTeX's `\textcolor` accepts. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:79-82` |
| [`Axis`](lib/colors.ts.md#interface-Axis) | type | ×1 | ×3 | Tensor axis kinds of the shape notation, one fixed color each in formulas and 3D scenes. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:43` |
| [`Palette`](lib/colors.ts.md#interface-Palette) | type | ×1 | ×2 | Renderer colors of one theme. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:46` |
| [`ThemeProvider`](lib/theme.tsx.md#interface-ThemeProvider) | function | ×1 | ×2 | Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:14-47` |
| [`fetchJson`](lib/http.ts.md#interface-fetchJson) | function | ×1 | ×1 | Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/http.ts:15-27` |
| [`useDebounced`](lib/useDebounced.ts.md#interface-useDebounced) | function | ×1 | ×2 | Lags `value` by `delay` ms so rapid slider changes send one request. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useDebounced.ts:4-11` |
| [`useElementWidth`](lib/useElementWidth.ts.md#interface-useElementWidth) | function | ×1 | ×1 | Content width of the referenced element in px, 0 until measured. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useElementWidth.ts:4-16` |
| [`useRequest`](lib/useRequest.ts.md#interface-useRequest) | function | ×1 | ×1 | Run `load` whenever `deps` change and abort the outdated request. `retry` runs the same request again after an error. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:15-30` |

**`formatNumber`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/format.ts:2-4` · function · ×4 files · ×20 uses

```ts
export function formatNumber(value: number, decimals = 2): string
```

Fixed decimals with a true minus sign, for readable tabular numbers.

**`useTheme`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:49-53` · function · ×4 files · ×7 uses

```tsx
export function useTheme()
```

**`oklchToLinear`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:65-76` · function · ×3 files · ×13 uses

```ts
export function oklchToLinear([lightness, chroma, hue]: readonly number[]): [number, number, number]
```

OKLCH to linear sRGB in [0, 1], the working color space of three.js.

**`themeColors`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:60` · constant · ×3 files · ×6 uses

```ts
export const themeColors
```

**`ColorScale`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:21` · type · ×2 files · ×5 uses

```ts
export type ColorScale
```

Colormap over `range`, `log` maps log10 of the value, values outside `range` clip to the end colors.

**`colorAt`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:34-40` · function · ×2 files · ×4 uses

```ts
export function colorAt(value: number, scale: ColorScale): Rgb
```

8-bit sRGB color of `value` on `scale`.

**`oklchCss`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:62` · constant · ×2 files · ×12 uses

```ts
export const oklchCss
```

**`oklchHex`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:79-82` · function · ×2 files · ×3 uses

```ts
export function oklchHex(color: readonly number[]): string
```

OKLCH to `#rrggbb`, the color form KaTeX's `\textcolor` accepts.

**`Axis`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:43` · type · ×1 files · ×3 uses

```ts
export type Axis
```

Tensor axis kinds of the shape notation, one fixed color each in formulas and 3D scenes.

**`Palette`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/colors.ts:46` · type · ×1 files · ×2 uses

```ts
export type Palette
```

Renderer colors of one theme.

**`ThemeProvider`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:14-47` · function · ×1 files · ×2 uses

```tsx
export function ThemeProvider({ children }: { children: ReactNode })
```

Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one.

**`fetchJson`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/http.ts:15-27` · function · ×1 files · ×1 uses

```ts
export async function fetchJson<T>(url: string, signal: AbortSignal, body?: unknown): Promise<T>
```

Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK.

**`useDebounced`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useDebounced.ts:4-11` · function · ×1 files · ×2 uses

```ts
export function useDebounced<T>(value: T, delay: number): T
```

Lags `value` by `delay` ms so rapid slider changes send one request.

**`useElementWidth`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useElementWidth.ts:4-16` · function · ×1 files · ×1 uses

```ts
export function useElementWidth<T extends HTMLElement>()
```

Content width of the referenced element in px, 0 until measured.

**`useRequest`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/useRequest.ts:15-30` · function · ×1 files · ×1 uses

```ts
export function useRequest<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList): [RequestState<T>, () => void]
```

Run `load` whenever `deps` change and abort the outdated request.
`retry` runs the same request again after an error.
