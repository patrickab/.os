# `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/Sidebar.tsx`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/`](../components.md)

## Imports

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/navigation.ts`](../navigation.ts.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/App.tsx`](../App.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Sidebar`](#interface-Sidebar) | function | ×1 | ×1 | Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.… | `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/Sidebar.tsx:8-37` |

<a id="interface-Sidebar"></a>

**`Sidebar`** · `chezmoi/dot_agents/skills/interactive-learning/template/frontend/src/components/Sidebar.tsx:8-37` · function · ×1 files · ×1 uses

```tsx
export function Sidebar({ chapters, activeChapter, activeSection, onNavigate }: {
  chapters: Chapter[]; activeChapter: string; activeSection: string; onNavigate: (hash: string) => void
})
```

Compact numbered outline. Chapters and their sections are always listed, so the whole structure is visible at once.
`activeSection` follows the scroll position inside the open chapter. `onNavigate` runs on every link click.
