/**
 * The `/context` screen: the context window as a bar (categories, free space, compaction buffer) and a legend with
 * each category's exact characters. Renders whatever `ContextBreakdown` `get()` returns at render time and decides
 * nothing; `index.ts` re-renders it when a new breakdown is published. Esc or Enter calls `onClose`.
 */
import { matchesKey, truncateToWidth, visibleWidth, type Component } from "@earendil-works/pi-tui";
import { barCells, formatCount, legendRows, type BarSegmentId, type ContextBreakdown } from "./core.ts";

/** The subset of Pi's `Theme` the view uses. */
export interface ViewTheme {
	fg(color: string, text: string): string;
	bold(text: string): string;
}

/** Theme tokens per segment: distinct in the default and the oh-lucy themes. */
export const SEGMENT_COLOR: Record<BarSegmentId, string> = {
	system: "accent",
	contextFiles: "syntaxString",
	skills: "syntaxKeyword",
	tools: "warning",
	user: "syntaxFunction",
	assistant: "success",
	thinking: "thinkingText",
	toolCalls: "syntaxNumber",
	toolResults: "syntaxType",
	summaries: "syntaxVariable",
	other: "muted",
	free: "dim",
	buffer: "muted",
};

const SEGMENT_CHAR: Partial<Record<BarSegmentId, string>> = { buffer: "░" };
const MAX_BAR_WIDTH = 100;
const BAR_ROWS = 2;
const AUTO_COMPACT = "▼ auto-compact";

export class ContextView implements Component {
	constructor(
		private readonly get: () => ContextBreakdown,
		private readonly theme: ViewTheme,
		private readonly onClose: () => void,
	) {}

	handleInput(data: string): void {
		if (matchesKey(data, "escape") || matchesKey(data, "enter") || data === "q") this.onClose();
	}

	invalidate(): void {}

	render(width: number): string[] {
		const breakdown = this.get();
		const { theme } = this;
		const lines = [this.header(breakdown), ""];

		const barWidth = Math.max(Math.min(width - 2, MAX_BAR_WIDTH), 10);
		const cells = barCells(breakdown, barWidth);
		const bufferStart = cells.indexOf("buffer");
		if (bufferStart >= 0) {
			const column = Math.max(Math.min(bufferStart, barWidth - visibleWidth(AUTO_COMPACT)), 0);
			lines.push(" ".repeat(column) + theme.fg("dim", AUTO_COMPACT));
		}
		const bar = cells.map((id) => theme.fg(SEGMENT_COLOR[id], SEGMENT_CHAR[id] ?? "█")).join("");
		for (let row = 0; row < BAR_ROWS; row++) lines.push(bar);
		lines.push("");

		const rows = legendRows(breakdown);
		const mark = breakdown.estimated ? "~" : "";
		const labelWidth = Math.max(...rows.map((row) => row.label.length)) + 2;
		const tokenWidth = Math.max(...rows.map((row) => formatCount(row.tokens).length)) + mark.length;
		let group = "";
		for (const row of rows) {
			if (row.group !== group && row.group === "conversation") lines.push(theme.fg("dim", "Conversation"));
			if (row.group !== group && row.group === "window") lines.push(theme.fg("dim", "Window"));
			group = row.group;
			const swatch = theme.fg(SEGMENT_COLOR[row.id], SEGMENT_CHAR[row.id] === "░" ? "░░" : "██");
			const tokens = `${row.chars === null ? "" : mark}${formatCount(row.tokens)}`.padStart(tokenWidth);
			const images = row.images > 0 ? `, ${row.images} image${row.images === 1 ? "" : "s"}` : "";
			const detail = row.chars === null ? "" : theme.fg("muted", ` (${formatCount(row.chars)} chars${images})`);
			lines.push(`${swatch} ${row.label.padEnd(labelWidth)}${row.percent.padStart(4)}  ${tokens} tok${detail}`);
		}

		const tools = breakdown.categories.find((category) => category.id === "tools")?.items ?? [];
		if (tools.length > 0) {
			const largest = tools.slice(0, 3).map((tool) => `${tool.name} ${formatCount(tool.chars)} chars`);
			lines.push("", theme.fg("dim", `Largest tools: ${largest.join(", ")}`));
		}
		lines.push("", theme.fg("dim", ratioLine(breakdown)), "", `${theme.fg("accent", "Esc")} ${theme.fg("dim", "close")}`);
		return lines.map((line) => truncateToWidth(line, width));
	}

	private header(breakdown: ContextBreakdown): string {
		const { theme } = this;
		const { tokens, estimated, contextWindow, totalChars, model } = breakdown;
		const mark = estimated ? "~" : "";
		const share = contextWindow
			? `${mark}${((tokens / contextWindow) * 100).toFixed(1)}% (${mark}${formatCount(tokens)} of ${formatCount(contextWindow)} tokens)`
			: `${mark}${formatCount(tokens)} tokens`;
		const modelText = model ? theme.fg("dim", ` · ${model}`) : "";
		return `${theme.bold(theme.fg("accent", "Context"))}  ${share} ${theme.fg("muted", `· ${formatCount(totalChars)} chars`)}${modelText}`;
	}
}

/** Where the token figures come from: `2.37 chars/token, measured this session`, `... learned from 50 requests`, ... */
export function ratioLine({ charsPerToken }: ContextBreakdown): string {
	const value = `${charsPerToken.value.toFixed(2)} chars/token`;
	if (charsPerToken.source === "session") return `${value}, measured this session`;
	if (charsPerToken.source === "learned") return `${value} learned for this model from ${charsPerToken.samples} requests, estimated until the first response`;
	return `${value} (no samples for this model yet), estimated until the first response`;
}
