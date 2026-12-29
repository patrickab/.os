# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/`](../lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Scene.tsx`](../components/Scene.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/ThemeToggle.tsx`](../components/ThemeToggle.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/MixingExamples.tsx`](../content/plots/MixingExamples.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/content/plots/TensorExample.tsx`](../content/plots/TensorExample.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/main.tsx`](../main.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`useTheme`](#interface-useTheme) | function | ×4 | ×7 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:49-53` |
| [`ThemeProvider`](#interface-ThemeProvider) | function | ×1 | ×2 | Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:14-47` |

<a id="interface-useTheme"></a>

**`useTheme`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:49-53` · function · ×4 files · ×7 uses

```tsx
export function useTheme()
```

<a id="interface-ThemeProvider"></a>

**`ThemeProvider`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lib/theme.tsx:14-47` · function · ×1 files · ×2 uses

```tsx
export function ThemeProvider({ children }: { children: ReactNode })
```

Saved choice wins, otherwise follow the system. The saved choice is only written after the user picks one.
