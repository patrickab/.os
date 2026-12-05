/**
 * The context-usage core: what the model's context is made of, counted in characters. Every client (the TUI in
 * `index.ts`/`view.ts`, an RPC client such as gigachad) renders the `ContextBreakdown` this module computes.
 *
 * - Consumes a `ContextInput`: the transcript the model gets (Pi's LLM messages, each tagged with its session role,
 *   system messages included), the context files for per-file items, Pi's token measurement and the compaction
 *   settings. Building it from a Pi session is `index.ts`'s job
 * - System messages carry the prompt and the tool declarations: the leading one declares them, later ones patch
 *   sections by name and add tools. Each part counts where it sits, so a patch to `project_context` counts as context
 *   files. Whether patches stay in place or collapse into one leading message is the model's; `index.ts` resolves it
 * - Provides `measureContext(input)` -> `ContextBreakdown`, the `context_usage` event (`contextUsageEvent`), the
 *   chars-per-token store (`recordSamples`, `learnedRatio`, `parseRatioStore`, `sampleRatio`) and pure render helpers (`formatCount`,
 *   `formatFooter`, `barCells`, `legendRows`) so clients need no logic of their own
 * - Characters are exact counts of what Pi assembles. Tokens are Pi's measurement (`usedTokens`) split by characters
 *   with the session's own chars per token; before Pi measured, characters divided by the ratio learned for the model
 *   (median of its last requests), else by 4. See `chooseRatio`
 * - Imports nothing
 */

/** The prompt part (sent once per request) and the conversation part (grows with every turn). */
export type CategoryGroup = "prompt" | "conversation";

export type CategoryId =
	| "system"
	| "contextFiles"
	| "skills"
	| "tools"
	| "user"
	| "assistant"
	| "thinking"
	| "toolCalls"
	| "toolResults"
	| "summaries"
	| "other";

/** One named part of a category, e.g. one tool's declaration or one system prompt section. */
export interface ContextItem {
	name: string;
	chars: number;
}

export interface ContextCategory {
	id: CategoryId;
	label: string;
	group: CategoryGroup;
	/** Exact character count. Images are not characters: see `images`. */
	chars: number;
	/** `chars` divided by the breakdown's `charsPerToken`: exact in sum when the session is measured, else an estimate. */
	tokens: number;
	/** Image blocks in this category, not part of `chars`. */
	images: number;
	/** The category's parts, largest first: system prompt sections, context files, tools. Absent for the rest. */
	items?: ContextItem[];
}

/** Where a breakdown's chars per token come from: this session's measurement, the model's learned ratio, or 4. */
export type RatioSource = "session" | "learned" | "default";

export interface ContextBreakdown {
	/** `provider/id` of the session's model, null without one. */
	model: string | null;
	/** The model's context window in tokens, null without a model. */
	contextWindow: number | null;
	/** Pi's measured context size in tokens (the last response's usage plus later messages), null while unknown. */
	usedTokens: number | null;
	/** `usedTokens` when measured, else `totalChars / charsPerToken`. */
	tokens: number;
	/** `tokens` is an estimate: Pi has not measured this context yet. */
	estimated: boolean;
	/** The ratio the token figures use; `samples` counts the learned requests behind a `learned` one. */
	charsPerToken: { value: number; source: RatioSource; samples: number };
	/** Auto-compaction starts once fewer than `reserveTokens` of the window are free. */
	compaction: { enabled: boolean; reserveTokens: number };
	/** Sum of every category's `chars`. */
	totalChars: number;
	/** Every category in `CATEGORIES` order, zero ones included. */
	categories: ContextCategory[];
}

/** A content block in Pi's LLM message form. Unknown block types count as zero characters. */
export type ContentBlock =
	| { type: "text"; text: string }
	| { type: "thinking"; thinking: string }
	| { type: "toolCall"; name: string; arguments: unknown }
	| { type: "image" }
	| { type: string; [field: string]: unknown };

/**
 * One transcript message: `role` is the session role (`system`, `user`, `assistant`, `toolResult`, `bashExecution`,
 * `custom`, `branchSummary`, `compactionSummary`), `content` its LLM form (after Pi's `convertToLlm`), so wrapper
 * text Pi adds (e.g. around a compaction summary) is counted. A `system` message's `content` is prompt text (top-level
 * `<tag>` sections in it are split out), `sections` its named prompt sections, `toolsAdded` its tool declarations.
 */
export interface InputMessage {
	role: string;
	content: string | ContentBlock[];
	sections?: Record<string, string | null | undefined>;
	toolsAdded?: InputTool[];
}

export interface InputTool {
	name: string;
	description?: string;
	parameters?: unknown;
}

export interface ContextInput {
	model: string | null;
	contextWindow: number | null;
	usedTokens: number | null;
	compaction: { enabled: boolean; reserveTokens: number };
	/** Files Pi loaded into the prompt (AGENTS.md, ...), for the per-file items of `contextFiles`. */
	contextFiles: { path: string; content: string }[];
	/** The transcript in order, the system messages included. */
	messages: InputMessage[];
	/** The model's learned chars per token (`learnedRatio`), null when it has too few samples. */
	learned?: LearnedRatio | null;
}

/** A model's chars per token: the median of its recorded requests. */
export interface LearnedRatio {
	value: number;
	samples: number;
}

/**
 * The chars per token of every model seen, as stored in `context-usage-ratios.json`: per `provider/id` the ratios of
 * its last `MAX_SAMPLES` requests (characters of the transcript sent over the input tokens the provider counted),
 * oldest first.
 */
export interface RatioStore {
	version: 1;
	models: Record<string, { samples: number[]; updatedAt: string }>;
	/** When the samples of the sessions that existed before were read in (`backfillRatios`); absent until then. */
	backfilledAt?: string;
}

export const DEFAULT_CHARS_PER_TOKEN = 4;
/** Samples kept per model; the median of these is its ratio. */
export const MAX_SAMPLES = 50;
/** Below this many samples a model has no learned ratio. */
export const MIN_SAMPLES = 5;
/** Requests under this many input tokens are too small to say much about the tokenizer. */
export const MIN_SAMPLE_TOKENS = 1_000;
/** Plausible chars per token; anything outside is a mismeasured request (a proxy adding its own prompt, ...). */
export const RATIO_RANGE: readonly [number, number] = [1, 8];

export const CATEGORIES: readonly { id: CategoryId; label: string; group: CategoryGroup }[] = [
	{ id: "system", label: "System prompt", group: "prompt" },
	{ id: "contextFiles", label: "Context files", group: "prompt" },
	{ id: "skills", label: "Skills", group: "prompt" },
	{ id: "tools", label: "Tool definitions", group: "prompt" },
	{ id: "user", label: "User messages", group: "conversation" },
	{ id: "assistant", label: "Assistant text", group: "conversation" },
	{ id: "thinking", label: "Thinking", group: "conversation" },
	{ id: "toolCalls", label: "Tool calls", group: "conversation" },
	{ id: "toolResults", label: "Tool results", group: "conversation" },
	{ id: "summaries", label: "Summaries", group: "conversation" },
	{ id: "other", label: "Other messages", group: "conversation" },
];

/** Top-level system prompt sections (`<tag ...>` ... `</tag>` on their own lines) that are their own category. */
const SECTION_CATEGORY: Record<string, CategoryId> = { project_context: "contextFiles", skills: "skills" };
const SECTION_PATTERN = /^<([A-Za-z_][\w-]*)(?:\s[^>\n]*)?>$[\s\S]*?^<\/\1>$/gm;
/** The system prompt's text outside every top-level section. */
export const UNTAGGED_SECTION = "(untagged)";

/** The `context_usage` event every breakdown is published as. */
export const CONTEXT_USAGE_EVENT = "context_usage";
export const CONTEXT_USAGE_VERSION = 1;

export interface ContextUsageEvent {
	type: typeof CONTEXT_USAGE_EVENT;
	version: typeof CONTEXT_USAGE_VERSION;
	breakdown: ContextBreakdown;
}

export function contextUsageEvent(breakdown: ContextBreakdown): ContextUsageEvent {
	return { type: CONTEXT_USAGE_EVENT, version: CONTEXT_USAGE_VERSION, breakdown };
}

const bySize = (a: ContextItem, b: ContextItem) => b.chars - a.chars;

/** The system prompt split into its top-level sections: section name -> category, chars. */
function promptSections(prompt: string): { name: string; category: CategoryId; chars: number }[] {
	const sections: { name: string; category: CategoryId; chars: number }[] = [];
	let tagged = 0;
	for (const match of prompt.matchAll(SECTION_PATTERN)) {
		const name = match[1]!;
		sections.push({ name, category: SECTION_CATEGORY[name] ?? "system", chars: match[0].length });
		tagged += match[0].length;
	}
	sections.push({ name: UNTAGGED_SECTION, category: "system", chars: prompt.length - tagged });
	return sections;
}

function blockChars(block: ContentBlock): number {
	switch (block.type) {
		case "text":
			return (block as { text: string }).text.length;
		case "thinking":
			return (block as { thinking: string }).thinking.length;
		case "toolCall": {
			const call = block as { name: string; arguments: unknown };
			return call.name.length + (JSON.stringify(call.arguments) ?? "").length;
		}
		default:
			return 0;
	}
}

/** The conversation category a message's block counts towards. */
function messageCategory(role: string, block: ContentBlock): CategoryId {
	switch (role) {
		case "user":
		case "bashExecution":
			return "user";
		case "assistant":
			return block.type === "thinking" ? "thinking" : block.type === "toolCall" ? "toolCalls" : "assistant";
		case "toolResult":
			return "toolResults";
		case "branchSummary":
		case "compactionSummary":
			return "summaries";
		default:
			return "other";
	}
}

/** Adds `chars` to `name`'s entry. */
function tally(items: Map<string, number>, name: string, chars: number): void {
	items.set(name, (items.get(name) ?? 0) + chars);
}

const toItems = (items: Map<string, number>): ContextItem[] =>
	[...items].filter(([, chars]) => chars > 0).map(([name, chars]) => ({ name, chars })).sort(bySize);

export function measureContext(input: ContextInput): ContextBreakdown {
	const categories = new Map<CategoryId, ContextCategory>(
		CATEGORIES.map((category) => [category.id, { ...category, chars: 0, tokens: 0, images: 0 }]),
	);
	const add = (id: CategoryId, chars: number, images = 0) => {
		const category = categories.get(id)!;
		category.chars += chars;
		category.images += images;
	};
	const systemItems = new Map<string, number>();
	const toolItems = new Map<string, number>();
	let promptText = "";

	const addSection = (name: string, chars: number) => {
		const category = SECTION_CATEGORY[name] ?? "system";
		add(category, chars);
		if (category === "system") tally(systemItems, name, chars);
	};

	for (const message of input.messages) {
		const blocks: ContentBlock[] =
			typeof message.content === "string" ? [{ type: "text", text: message.content }] : message.content;
		if (message.role === "system") {
			const text = blocks.map((block) => (block.type === "text" ? (block as { text: string }).text : "")).join("");
			for (const section of promptSections(text)) addSection(section.name, section.chars);
			for (const [name, value] of Object.entries(message.sections ?? {})) if (value) addSection(name, value.length);
			for (const tool of message.toolsAdded ?? []) {
				const chars = JSON.stringify({ name: tool.name, description: tool.description, parameters: tool.parameters }).length;
				add("tools", chars);
				tally(toolItems, tool.name, chars);
			}
			promptText += text + Object.values(message.sections ?? {}).map((value) => value ?? "").join("");
			continue;
		}
		for (const block of blocks) add(messageCategory(message.role, block), blockChars(block), block.type === "image" ? 1 : 0);
	}

	categories.get("system")!.items = toItems(systemItems);
	categories.get("tools")!.items = toItems(toolItems);
	categories.get("contextFiles")!.items = input.contextFiles
		.filter((file) => promptText.includes(file.content))
		.map((file) => ({ name: file.path, chars: file.content.length }))
		.sort(bySize);

	const list = [...categories.values()];
	const totalChars = list.reduce((sum, category) => sum + category.chars, 0);
	const ratio = chooseRatio(totalChars, input.usedTokens, input.learned ?? null);
	for (const category of list) category.tokens = Math.round(category.chars / ratio.value);
	return {
		model: input.model,
		contextWindow: input.contextWindow,
		usedTokens: input.usedTokens,
		tokens: input.usedTokens ?? Math.round(totalChars / ratio.value),
		estimated: input.usedTokens == null,
		charsPerToken: ratio,
		compaction: { ...input.compaction },
		totalChars,
		categories: list,
	};
}

/**
 * The chars per token a breakdown uses: the session's own (`totalChars / usedTokens`) once Pi measured it, so the
 * parts add up to the measurement; else the model's learned ratio; else `DEFAULT_CHARS_PER_TOKEN`.
 */
export function chooseRatio(
	totalChars: number,
	usedTokens: number | null,
	learned: LearnedRatio | null,
): ContextBreakdown["charsPerToken"] {
	if (usedTokens && totalChars > 0) return { value: totalChars / usedTokens, source: "session", samples: 0 };
	if (learned) return { value: learned.value, source: "learned", samples: learned.samples };
	return { value: DEFAULT_CHARS_PER_TOKEN, source: "default", samples: 0 };
}

export function emptyRatioStore(): RatioStore {
	return { version: 1, models: {} };
}

/** The store a `context-usage-ratios.json` holds; empty for a missing, malformed or foreign file. */
export function parseRatioStore(text: string | undefined): RatioStore {
	if (!text) return emptyRatioStore();
	try {
		const raw = JSON.parse(text) as { version?: unknown; models?: unknown; backfilledAt?: unknown };
		if (raw.version !== 1 || typeof raw.models !== "object" || raw.models === null) return emptyRatioStore();
		const models: RatioStore["models"] = {};
		for (const [model, entry] of Object.entries(raw.models as Record<string, { samples?: unknown; updatedAt?: unknown }>)) {
			const samples = Array.isArray(entry?.samples) ? entry.samples.filter((x): x is number => Number.isFinite(x)) : [];
			models[model] = { samples: samples.slice(-MAX_SAMPLES), updatedAt: typeof entry?.updatedAt === "string" ? entry.updatedAt : "" };
		}
		return { version: 1, models, ...(typeof raw.backfilledAt === "string" ? { backfilledAt: raw.backfilledAt } : {}) };
	} catch {
		return emptyRatioStore();
	}
}

/** One request's chars per token, or null when it says nothing about the tokenizer (too small, implausible). */
export function sampleRatio(chars: number, inputTokens: number): number | null {
	if (inputTokens < MIN_SAMPLE_TOKENS) return null;
	const ratio = chars / inputTokens;
	return ratio >= RATIO_RANGE[0] && ratio <= RATIO_RANGE[1] ? ratio : null;
}

/** `store` with `ratios` appended to `model`'s samples (the oldest dropped past `MAX_SAMPLES`); a new object. */
export function recordSamples(store: RatioStore, model: string, ratios: number[], at: string): RatioStore {
	if (ratios.length === 0) return store;
	const samples = [...(store.models[model]?.samples ?? []), ...ratios].slice(-MAX_SAMPLES);
	return { ...store, models: { ...store.models, [model]: { samples, updatedAt: at } } };
}

/** `model`'s chars per token: the median of its samples, null below `MIN_SAMPLES`. */
export function learnedRatio(store: RatioStore, model: string | null): LearnedRatio | null {
	const samples = model ? store.models[model]?.samples ?? [] : [];
	if (samples.length < MIN_SAMPLES) return null;
	const sorted = [...samples].sort((a, b) => a - b);
	const middle = Math.floor(sorted.length / 2);
	const value = sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
	return { value, samples: samples.length };
}

/** `950`, `11.5k`, `388k`, `1.05M`: three significant digits at most. */
export function formatCount(value: number): string {
	const scale = (n: number, unit: string) => `${Number(n.toPrecision(3))}${unit}`;
	if (value < 1_000) return String(value);
	if (value < 999_500) return scale(value / 1_000, "k");
	return scale(value / 1_000_000, "M");
}

/** `12%`, `<1%` for a non-zero share under one percent, `0%`. */
export function formatPercent(part: number, whole: number): string {
	if (whole <= 0 || part <= 0) return "0%";
	const percent = (part / whole) * 100;
	return percent < 1 ? "<1%" : `${Math.round(percent)}%`;
}

/** The footer status `12.3k 4.5%`, `~12.3k ~4.5%` while estimated; undefined without a window. */
export function formatFooter(breakdown: ContextBreakdown): string | undefined {
	const { tokens, contextWindow, estimated, totalChars } = breakdown;
	if (!contextWindow || (estimated && totalChars === 0)) return undefined;
	const mark = estimated ? "~" : "";
	return `${mark}${formatCount(tokens)} ${mark}${((tokens / contextWindow) * 100).toFixed(1)}%`;
}

/** A bar segment: a category's share of the used tokens, the free space, or the compaction buffer. */
export type BarSegmentId = CategoryId | "free" | "buffer";

/**
 * The context window as `width` cells, left to right: the categories (their share of `tokens`, by characters), free
 * space, then the compaction buffer (`reserveTokens`, only while auto-compaction is on). Every non-zero category gets
 * at least one cell. Without a window or any characters the whole bar is `free`.
 */
export function barCells(breakdown: ContextBreakdown, width: number): BarSegmentId[] {
	const { contextWindow, tokens, compaction, totalChars } = breakdown;
	if (width <= 0) return [];
	if (!contextWindow || totalChars === 0) return Array(width).fill("free");
	const cellsOf = (count: number) => Math.round((Math.min(count, contextWindow) / contextWindow) * width);
	const bufferCells = compaction.enabled ? Math.min(cellsOf(compaction.reserveTokens), width) : 0;
	const usedCells = Math.min(Math.max(cellsOf(tokens), 1), width - bufferCells);
	const visible = breakdown.categories.filter((category) => category.chars > 0);
	const cells: BarSegmentId[] = [];
	let charsBefore = 0;
	for (const [index, category] of visible.entries()) {
		charsBefore += category.chars;
		// At least one cell for this category, and one left for every later one while the used cells allow it.
		const latest = Math.max(usedCells - (visible.length - index - 1), cells.length + 1);
		const end = Math.min(Math.max(Math.round((charsBefore / totalChars) * usedCells), cells.length + 1), latest);
		while (cells.length < Math.min(end, usedCells)) cells.push(category.id);
	}
	while (cells.length < width - bufferCells) cells.push("free");
	while (cells.length < width) cells.push("buffer");
	return cells;
}

/** One legend line: a category (tokens and its exact characters), or free space / compaction buffer (tokens). */
export interface LegendRow {
	id: BarSegmentId;
	label: string;
	group: CategoryGroup | "window";
	tokens: number;
	/** Exact characters; null for free space and buffer. */
	chars: number | null;
	/** A category's of the context used (`tokens`), free space's and buffer's of the window. */
	percent: string;
	images: number;
}

/** The legend: every category, then free space and compaction buffer when the window is known. */
export function legendRows(breakdown: ContextBreakdown): LegendRow[] {
	const { contextWindow, tokens, compaction } = breakdown;
	const rows: LegendRow[] = breakdown.categories.map((category) => ({
		id: category.id,
		label: category.label,
		group: category.group,
		tokens: category.tokens,
		chars: category.chars,
		percent: formatPercent(category.chars, breakdown.totalChars),
		images: category.images,
	}));
	if (!contextWindow) return rows;
	const buffer = compaction.enabled ? Math.min(compaction.reserveTokens, contextWindow) : 0;
	const free = Math.max(contextWindow - tokens - buffer, 0);
	const windowRow = (id: "free" | "buffer", label: string, value: number): LegendRow => ({
		id,
		label,
		group: "window",
		tokens: value,
		chars: null,
		percent: formatPercent(value, contextWindow),
		images: 0,
	});
	rows.push(windowRow("free", "Free space", free));
	if (compaction.enabled) rows.push(windowRow("buffer", "Compaction buffer", buffer));
	return rows;
}
