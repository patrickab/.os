# `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts`

?

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/`](../src.md)

## Imported by

- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/App.tsx`](App.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/chapters.tsx`](chapters.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/components/Sidebar.tsx`](components/Sidebar.tsx.md)
- [`chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/lessons.tsx`](lessons.tsx.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Chapter`](#interface-Chapter) | type | ×2 | ×2 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:5` |
| [`toHash`](#interface-toHash) | constant | ×2 | ×4 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:12` |
| [`Lesson`](#interface-Lesson) | type | ×1 | ×1 | A lesson is one self-contained app topic. More than one lesson shows a lesson picker. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:10` |
| [`resolvePlace`](#interface-resolvePlace) | function | ×1 | ×1 | Map `#chapter/section` to metadata. A missing or unknown part falls back to the first entry. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:25-32` |
| [`useHash`](#interface-useHash) | function | ×1 | ×1 | Current `location.hash`. Back and forward buttons fire `hashchange`, so they need no extra handling. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:20-22` |
| [`Page`](#interface-Page) | type | ×0 | ×0 | Pages with more than one entry show page tabs above the chapter. | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:8` |
| [`Place`](#interface-Place) | type | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:6` |
| [`Section`](#interface-Section) | type | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:4` |

<a id="interface-Chapter"></a>

**`Chapter`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:5` · type · ×2 files · ×2 uses

```ts
export type Chapter
```

<a id="interface-toHash"></a>

**`toHash`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:12` · constant · ×2 files · ×4 uses

```ts
export const toHash
```

<a id="interface-Lesson"></a>

**`Lesson`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:10` · type · ×1 files · ×1 uses

```ts
export type Lesson
```

A lesson is one self-contained app topic. More than one lesson shows a lesson picker.

<a id="interface-resolvePlace"></a>

**`resolvePlace`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:25-32` · function · ×1 files · ×1 uses

```ts
export function resolvePlace(hash: string, chapters: Chapter[]): Place
```

Map `#chapter/section` to metadata. A missing or unknown part falls back to the first entry.

<a id="interface-useHash"></a>

**`useHash`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:20-22` · function · ×1 files · ×1 uses

```ts
export function useHash()
```

Current `location.hash`. Back and forward buttons fire `hashchange`, so they need no extra handling.

<a id="interface-Page"></a>

**`Page`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:8` · type · ×0 files · ×0 uses

```ts
export type Page
```

Pages with more than one entry show page tabs above the chapter.

<a id="interface-Place"></a>

**`Place`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:6` · type · ×0 files · ×0 uses

```ts
export type Place
```

<a id="interface-Section"></a>

**`Section`** · `chezmoi/dot_agents/skills/interactive-learning/example/frontend/src/navigation.ts:4` · type · ×0 files · ×0 uses

```ts
export type Section
```
