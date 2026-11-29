/**
 * Copying a selection of the transcript (fullscreen mode) puts the messages' markdown on the clipboard, not the
 * rendered text with its box drawing and wrapped lines.
 *
 * - Wraps pi-tui's `copyTextToClipboard`, the one path mouse selection, copy on select and Ctrl+X go through
 * - `markdownOfSelection` finds the source blocks the selection shows in the session's messages: paragraphs, list
 *   items, headings, fenced code, and table rows (a table keeps its header)
 * - A selection inside one paragraph, or one that matches no message, is copied as it is
 */
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const WIDGET = "markdown-copy";
/** Fewest words a selection needs before it is matched against the messages. */
const MIN_SELECTION_WORDS = 3;
/** Part of a block's words the selection must show for the block to count, whole or cut by the selection's edge. */
const MIN_BLOCK_SHOWN = 0.8;
const MIN_EDGE_BLOCK_SHOWN = 0.3;
/** Part of the selection's words the matched blocks must explain before the markdown replaces it. */
const MIN_COVERAGE = 0.6;

type Block = { start: number; end: number; text: string; isTableRow: boolean; tableHeader?: string };

/**
 * The words that survive rendering: no markup, box drawing or bullets. Words, not characters: a rendered table wraps
 * its cells side by side, so their text interleaves.
 */
function words(text: string): string[] {
	return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word !== "");
}

function shownPart(blockWords: readonly string[], selection: ReadonlySet<string>): number {
	return blockWords.length === 0 ? 0 : blockWords.filter((word) => selection.has(word)).length / blockWords.length;
}

function isTableLine(line: string): boolean {
	return line.trimStart().startsWith("|");
}

function isListItem(line: string): boolean {
	return /^\s*([-*+]|\d+[.)])\s/.test(line);
}

/** The blocks of `markdown` with their offsets: what a selection can start or end in. */
export function blocksOf(markdown: string): Block[] {
	const lines = markdown.split("\n");
	const offsets: number[] = [];
	lines.reduce((offset, line) => (offsets.push(offset), offset + line.length + 1), 0);
	const blocks: Block[] = [];
	const push = (from: number, to: number, isTableRow = false, tableHeader?: string) => {
		const start = offsets[from] ?? 0;
		const end = (offsets[to] ?? 0) + (lines[to]?.length ?? 0);
		blocks.push({ start, end, text: markdown.slice(start, end), isTableRow, tableHeader });
	};
	let index = 0;
	while (index < lines.length) {
		const line = lines[index] ?? "";
		if (line.trim() === "") {
			index++;
			continue;
		}
		if (/^\s*(```|~~~)/.test(line)) {
			const fence = line.trim().slice(0, 3);
			let close = index + 1;
			while (close < lines.length && !(lines[close] ?? "").trim().startsWith(fence)) close++;
			push(index, Math.min(close, lines.length - 1));
			index = close + 1;
			continue;
		}
		if (isTableLine(line)) {
			const headerEnd = isTableLine(lines[index + 1] ?? "") ? index + 1 : index;
			const header = lines.slice(index, headerEnd + 1).join("\n");
			push(index, headerEnd, true, header);
			index = headerEnd + 1;
			while (index < lines.length && isTableLine(lines[index] ?? "")) push(index, index++, true, header);
			continue;
		}
		// a paragraph or list item runs until a blank line, a new item, a heading, a table or a fence
		let end = index;
		const isNext = (next: string) => next.trim() === "" || isListItem(next) || /^\s*#/.test(next) || isTableLine(next) || /^\s*(```|~~~)/.test(next);
		while (end + 1 < lines.length && !isNext(lines[end + 1] ?? "") && !/^\s*#/.test(line)) end++;
		push(index, end);
		index = end + 1;
	}
	return blocks;
}

/** The markdown of `sources` that `selected` (rendered text) shows, or `selected` itself when none does. */
export function markdownOfSelection(selected: string, sources: readonly string[]): string {
	const selectionWords = words(selected);
	if (selectionWords.length < MIN_SELECTION_WORDS) return selected;
	const selection = new Set(selectionWords);
	for (const source of sources.toReversed()) {
		const blocks = blocksOf(source);
		const shown = blocks.map((block) => shownPart(words(block.text), selection));
		const first = shown.findIndex((part) => part >= MIN_EDGE_BLOCK_SHOWN);
		const last = shown.findLastIndex((part) => part >= MIN_EDGE_BLOCK_SHOWN);
		const firstBlock = blocks[first];
		const lastBlock = blocks[last];
		if (!firstBlock || !lastBlock) continue;
		const isInsideOneBlock = first === last && (shown[first] ?? 0) < MIN_BLOCK_SHOWN && !firstBlock.isTableRow;
		if (isInsideOneBlock) return selected;
		const matchedWords = new Set(blocks.slice(first, last + 1).flatMap((block) => words(block.text)));
		const explained = selectionWords.filter((word) => matchedWords.has(word)).length;
		if (explained < selectionWords.length * MIN_COVERAGE) continue;
		const markdown = source.slice(firstBlock.start, lastBlock.end);
		const header = firstBlock.tableHeader;
		const isHeaderMissing = header !== undefined && !markdown.startsWith(header);
		return isHeaderMissing ? `${header}\n${markdown}` : markdown;
	}
	return selected;
}

/** The text of the session's user and assistant messages, oldest first. */
function messageTexts(ctx: ExtensionContext): string[] {
	const texts: string[] = [];
	for (const entry of ctx.sessionManager.getBranch()) {
		if (entry.type !== "message") continue;
		const { message } = entry;
		if (message.role !== "assistant" && message.role !== "user") continue;
		const content = typeof message.content === "string" ? [{ type: "text", text: message.content }] : message.content;
		for (const part of content) if (part.type === "text" && "text" in part) texts.push(part.text);
	}
	return texts;
}

type CopyingTui = { copyTextToClipboard?: (text: string) => Promise<boolean>; markdownCopy?: boolean };

export default function (pi: ExtensionAPI) {
	pi.on("session_start", async (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		// A widget without lines: the one way an extension reaches the TUI instance outside a custom screen.
		ctx.ui.setWidget(WIDGET, (tui) => {
			// SAFETY: copyTextToClipboard is private to pi-tui's TUI; its presence is checked below before use.
			const copying = tui as unknown as CopyingTui;
			const copy = copying.copyTextToClipboard;
			if (typeof copy !== "function") {
				ctx.ui.notify("markdown-copy: this Pi has no copyTextToClipboard, copies stay rendered text", "warning");
			} else if (!copying.markdownCopy) {
				copying.markdownCopy = true;
				copying.copyTextToClipboard = (text: string) => copy.call(tui, markdownOfSelection(text, messageTexts(ctx)));
			}
			return { render: () => [], invalidate: () => undefined };
		});
	});
}
