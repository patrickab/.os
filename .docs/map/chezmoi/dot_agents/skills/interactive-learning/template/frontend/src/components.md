# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components`

?

## Parent

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/`](../src.md)

## Contents

| Name                                                 | Description |
| ---------------------------------------------------- | --- |
| [`PlotControls.tsx`](components/PlotControls.tsx.md) | ? |
| [`Scene.tsx`](components/Scene.tsx.md)               | 3D voxel scene with orbit, outlines, links and formula callouts, adapted from Cool Frog's `TensorScenes.tsx`. Lazy-load… |
| [`Sidebar.tsx`](components/Sidebar.tsx.md)           | ? |
| [`ThemeToggle.tsx`](components/ThemeToggle.tsx.md)   | ? |
| [`ui.tsx`](components/ui.tsx.md)                     | ? |

## Imports from

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/`](../src.md)
- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/lib/`](lib.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/`](../src.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Disclosure`](components/ui.tsx.md#interface-Disclosure) | function | ×1 | ×2 | Native `details` with a rotating chevron. Keyboard and screen readers work without script. | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:15-25` |
| [`Sidebar`](components/Sidebar.tsx.md#interface-Sidebar) | function | ×1 | ×1 | Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.… | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/Sidebar.tsx:8-37` |
| [`ThemeToggle`](components/ThemeToggle.tsx.md#interface-ThemeToggle) | function | ×1 | ×1 | Fixed icon-only light/dark button. The label names the action, so it reads "Switch to dark mode" while the page is… | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ThemeToggle.tsx:4-15` |

**`Disclosure`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ui.tsx:15-25` · function · ×1 files · ×2 uses

```tsx
export function Disclosure({ label, defaultOpen, className = '', children }: {
  label: string; defaultOpen?: boolean; className?: string; children: ReactNode
})
```

Native `details` with a rotating chevron. Keyboard and screen readers work without script.

**`Sidebar`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/Sidebar.tsx:8-37` · function · ×1 files · ×1 uses

```tsx
export function Sidebar({ chapters, activeChapter, activeSection, onNavigate }: {
  chapters: Chapter[]; activeChapter: string; activeSection: string; onNavigate: (hash: string) => void
})
```

Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.
`activeSection` follows the scroll position inside the open chapter. `onNavigate` runs on every link click.

**`ThemeToggle`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/ThemeToggle.tsx:4-15` · function · ×1 files · ×1 uses

```tsx
export function ThemeToggle()
```

Fixed icon-only light/dark button. The label names the action, so it reads "Switch to dark mode" while the page is light.
