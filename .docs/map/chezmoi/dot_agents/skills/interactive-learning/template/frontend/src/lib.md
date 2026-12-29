# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib`

?

## Parent

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/`](../src.md)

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

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/`](../src.md)
- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/`](components.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`useTheme`](lib/theme.tsx.md#interface-useTheme) | function | ×2 | ×3 |  | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/theme.tsx:49-53` |
| [`ThemeProvider`](lib/theme.tsx.md#interface-ThemeProvider) | function | ×1 | ×2 | Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/theme.tsx:14-47` |
| [`fetchJson`](lib/http.ts.md#interface-fetchJson) | function | ×1 | ×1 | Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/http.ts:15-27` |
| [`formatNumber`](lib/format.ts.md#interface-formatNumber) | function | ×1 | ×1 | Fixed decimals with a true minus sign, for readable tabular numbers. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:2-4` |
| [`oklchToLinear`](lib/colors.ts.md#interface-oklchToLinear) | function | ×1 | ×2 | OKLCH to linear sRGB in [0, 1], the working color space of three.js. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/colors.ts:65-76` |
| [`themeColors`](lib/colors.ts.md#interface-themeColors) | constant | ×1 | ×2 |  | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/colors.ts:60` |

**`useTheme`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/theme.tsx:49-53` · function · ×2 files · ×3 uses

```tsx
export function useTheme()
```

**`ThemeProvider`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/theme.tsx:14-47` · function · ×1 files · ×2 uses

```tsx
export function ThemeProvider({ children }: { children: ReactNode })
```

Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one.

**`fetchJson`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/http.ts:15-27` · function · ×1 files · ×1 uses

```ts
export async function fetchJson<T>(url: string, signal: AbortSignal, body?: unknown): Promise<T>
```

Fetch JSON, POSTing `body` when given. Throws the server's message unless the response is OK.

**`formatNumber`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/format.ts:2-4` · function · ×1 files · ×1 uses

```ts
export function formatNumber(value: number, decimals = 2): string
```

Fixed decimals with a true minus sign, for readable tabular numbers.

**`oklchToLinear`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/colors.ts:65-76` · function · ×1 files · ×2 uses

```ts
export function oklchToLinear([lightness, chroma, hue]: readonly number[]): [number, number, number]
```

OKLCH to linear sRGB in [0, 1], the working color space of three.js.

**`themeColors`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/colors.ts:60` · constant · ×1 files · ×2 uses

```ts
export const themeColors
```
