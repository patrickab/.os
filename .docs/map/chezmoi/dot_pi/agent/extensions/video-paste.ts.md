# `chezmoi/dot_pi/agent/extensions/video-paste.ts`

Video paste: a video in a prompt reaches the model as up to 8 readable frames picked at scene changes, plus a metadata…

## Directory

- [`chezmoi/dot_pi/agent/extensions/`](../extensions.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`SceneScore`](#interface-SceneScore) | interface | ×0 | ×0 | How much a frame differs from the one before it, ffmpeg's scene score from 0 to 1. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:62-65` |
| [`VideoFrame`](#interface-VideoFrame) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/video-paste.ts:46-49` |
| [`VideoPreviewDetails`](#interface-VideoPreviewDetails) | interface | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/video-paste.ts:51-54` |
| [`VideoPreviewMessageDetails`](#interface-VideoPreviewMessageDetails) | interface | ×0 | ×0 | `details` of a `video-preview` custom message: one entry per video of the prompt. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:57-59` |
| [`clockTime`](#interface-clockTime) | function | ×0 | ×0 | `83.4` as `1:23.4`. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:79-82` |
| [`default`](#interface-default) | function | ×0 | ×0 |  | `chezmoi/dot_pi/agent/extensions/video-paste.ts:161-240` |
| [`metadataLine`](#interface-metadataLine) | function | ×0 | ×0 | One line the model reads next to the frames. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:85-93` |
| [`parseSceneScores`](#interface-parseSceneScores) | function | ×0 | ×0 | `metadata=print` output as one score per frame, in time order. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:101-111` |
| [`pickFrameTimes`](#interface-pickFrameTimes) | function | ×0 | ×0 | Frame times, sorted: the first and last frame, the strongest scene changes, then the largest gaps' midpoints, each… | `chezmoi/dot_pi/agent/extensions/video-paste.ts:129-159` |
| [`settledTime`](#interface-settledTime) | function | ×0 | ×0 | The time from `scores[start]` on when the screen has stood still for `STILL_SECONDS`, else `scores[start]`'s. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:114-123` |
| [`videoMentions`](#interface-videoMentions) | function | ×0 | ×0 | The video mentions in `text`, each once, in order. | `chezmoi/dot_pi/agent/extensions/video-paste.ts:96-98` |

<a id="interface-SceneScore"></a>

**`SceneScore`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:62-65` · interface · ×0 files · ×0 uses

```ts
export interface SceneScore
```

How much a frame differs from the one before it, ffmpeg's scene score from 0 to 1.

<a id="interface-VideoFrame"></a>

**`VideoFrame`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:46-49` · interface · ×0 files · ×0 uses

```ts
export interface VideoFrame
```

<a id="interface-VideoPreviewDetails"></a>

**`VideoPreviewDetails`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:51-54` · interface · ×0 files · ×0 uses

```ts
export interface VideoPreviewDetails extends VideoMetadata
```

<a id="interface-VideoPreviewMessageDetails"></a>

**`VideoPreviewMessageDetails`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:57-59` · interface · ×0 files · ×0 uses

```ts
export interface VideoPreviewMessageDetails
```

`details` of a `video-preview` custom message: one entry per video of the prompt.

<a id="interface-clockTime"></a>

**`clockTime`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:79-82` · function · ×0 files · ×0 uses

```ts
export function clockTime(seconds: number): string
```

`83.4` as `1:23.4`.

<a id="interface-default"></a>

**`default`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:161-240` · function · ×0 files · ×0 uses

```ts
export default function (pi: ExtensionAPI)
```

<a id="interface-metadataLine"></a>

**`metadataLine`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:85-93` · function · ×0 files · ×0 uses

```ts
export function metadataLine({ path, durationSeconds, width, height, fps, frames }: VideoPreviewDetails): string
```

One line the model reads next to the frames.

<a id="interface-parseSceneScores"></a>

**`parseSceneScores`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:101-111` · function · ×0 files · ×0 uses

```ts
export function parseSceneScores(output: string): SceneScore[]
```

`metadata=print` output as one score per frame, in time order.

<a id="interface-pickFrameTimes"></a>

**`pickFrameTimes`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:129-159` · function · ×0 files · ×0 uses

```ts
export function pickFrameTimes(scores: SceneScore[]): number[]
```

Frame times, sorted: the first and last frame, the strongest scene changes, then the largest gaps' midpoints, each
moved to where the screen settled (`settledTime`). Frames keep `minGap` apart, so one transition yields one frame.

<a id="interface-settledTime"></a>

**`settledTime`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:114-123` · function · ×0 files · ×0 uses

```ts
export function settledTime(scores: SceneScore[], start: number): number
```

The time from `scores[start]` on when the screen has stood still for `STILL_SECONDS`, else `scores[start]`'s.

<a id="interface-videoMentions"></a>

**`videoMentions`** · `chezmoi/dot_pi/agent/extensions/video-paste.ts:96-98` · function · ×0 files · ×0 uses

```ts
export function videoMentions(text: string): string[]
```

The video mentions in `text`, each once, in order.
