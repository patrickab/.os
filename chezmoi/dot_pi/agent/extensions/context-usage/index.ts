/**
 * context-usage: what the model's context is made of, in exact characters and in tokens.
 *
 *   /context    TUI: the context screen (bar + legend, `view.ts`). RPC: publishes the breakdown again at once
 *
 * - The host side of `core.ts`: `collectInput` builds a `ContextInput` from the Pi session; `core.measureContext`
 *   does the counting
 * - The transcript is the last request as sent: `context_with_system` captures it after every other extension's
 *   `context` handler has run (pruning, windowing), so their rewrites count. Session messages added after that request
 *   follow it as they are. The capture holds until compaction, a branch switch or a new session
 * - Without a capture (no request yet in this process) the transcript is the session's (`buildSessionContext`,
 *   compaction-aware) in LLM form. Its system messages carry the prompt and tool declarations; before the first
 *   request it has none, so the prompt and tools the next request would declare lead it. For a model without
 *   `compat.supportsMidConvoSystemMessages` the system messages collapse into one leading message, as pi-ai's
 *   providers send them
 * - Not measured: rewrites by `context_with_system` handlers loaded after this one, `before_provider_request`
 *   handlers and provider wire framing
 * - Chars per token are learned per model: after every response its request (the captured request, else the session
 *   transcript before it, against the input tokens the provider counted) is one sample in
 *   `<agent dir>/context-usage-ratios.json`. Until that store has
 *   `backfilledAt`, a session start fills it in the background from the existing sessions (`backfillRatios`) under the
 *   lock `context-usage-ratios.json.backfill` (its pid); a process that exits mid-way leaves the work to the next one
 * - Every breakdown goes out as the `context_usage` event (`contextUsageEvent`): on `pi.events` for extensions in the
 *   same process, and in RPC mode as the widget `context_usage` whose one line is the event's JSON (see README)
 * - TUI: the footer status `context-usage` (`12.3k 4.5%`, `~` while estimated). Not in RPC mode: a client shows its
 *   own meter, and a status is genai-host session state
 * - Published at session start, after every turn, compaction, branch switch and model change
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type { ExtensionAPI, ExtensionContext, SessionEntry } from "@earendil-works/pi-coding-agent";
import { buildSessionContext, convertToLlm, DEFAULT_COMPACTION_SETTINGS } from "@earendil-works/pi-coding-agent";
import {
	createInitialSystemMessage,
	getCurrentSystemMessage,
	type Api,
	type AssistantMessage,
	type Message,
	type Model,
	type Tool,
} from "@earendil-works/pi-ai";
import type { TUI } from "@earendil-works/pi-tui";
import {
	CONTEXT_USAGE_EVENT,
	contextUsageEvent,
	formatFooter,
	learnedRatio,
	MAX_SAMPLES,
	measureContext,
	parseRatioStore,
	recordSamples,
	sampleRatio,
	type ContentBlock,
	type ContextBreakdown,
	type ContextInput,
	type InputMessage,
	type LearnedRatio,
	type RatioStore,
} from "./core.ts";
import { ContextView } from "./view.ts";

const STATUS_KEY = "context-usage";
export const RATIO_FILE = "context-usage-ratios.json";
/** The backfill reads at most this many requests per session, spread over it. */
const BACKFILL_PER_SESSION = 25;

/** The system prompt inputs the input needs; only command contexts and `before_agent_start` carry them. */
export interface PromptOptions {
	selectedTools?: string[];
	hiddenTools?: string[];
	contextFiles?: { path: string; content: string }[];
}

/** Pi's agent config dir, resolved like Pi does. */
export function agentDir(): string {
	const override = process.env.PI_CODING_AGENT_DIR;
	if (!override) return join(homedir(), ".pi", "agent");
	if (override === "~") return homedir();
	return override.startsWith("~/") ? join(homedir(), override.slice(2)) : resolve(override);
}

/** Whether the model keeps system messages in place mid-conversation (else they collapse into the leading one). */
function keepsSystemPatches(model: Model<Api> | undefined): boolean {
	return (model?.compat as { supportsMidConvoSystemMessages?: boolean } | undefined)?.supportsMidConvoSystemMessages === true;
}

type Tagged = { role: string; llm: Message };

/** The context up to `leafId` in LLM form, each message tagged with its session role. */
function tagged(entries: SessionEntry[], leafId: string | null, byId?: Map<string, SessionEntry>): Tagged[] {
	const { messages } = buildSessionContext(entries, leafId, byId);
	return messages.flatMap((message) => convertToLlm([message]).map((llm) => ({ role: message.role, llm })));
}

/** `list` with its system messages replayed into one leading message, as models without in-place patches get it. */
function collapse(list: Tagged[]): Tagged[] {
	const head = getCurrentSystemMessage(list.map(({ llm }) => llm));
	const rest = list.filter(({ llm }) => llm.role !== "system");
	return head ? [{ role: "system", llm: head }, ...rest] : rest;
}

/** `list` as the model gets it (`keepPatches` false: the system messages collapse into one leading message). */
function toInput(list: Tagged[], keepPatches: boolean): InputMessage[] {
	return (keepPatches ? list : collapse(list)).map(({ role, llm }) => ({
		role,
		content: llm.content as string | ContentBlock[],
		...(llm.role === "system" ? { sections: llm.sections, toolsAdded: llm.toolsAdded } : {}),
	}));
}

/** One request as sent (`context_with_system`), and the session leaf it was built from. */
export interface CapturedRequest {
	leafId: string | null;
	messages: Message[];
}

const contentKey = (message: Message) => `${message.role}\u0000${JSON.stringify(message.content)}`;

/**
 * `request` tagged with session roles. LLM "user" messages are looked up by content among the session's messages, so a
 * summary, custom message or bash execution keeps its category; one a handler added or rewrote stays "user".
 */
function tagRequest(request: Message[], session: Tagged[]): Tagged[] {
	const roles = new Map(session.map(({ role, llm }) => [contentKey(llm), role]));
	return request.map((llm) => ({ role: llm.role === "user" ? (roles.get(contentKey(llm)) ?? "user") : llm.role, llm }));
}

/**
 * The captured request followed by the session messages added after its leaf. Null when the session no longer
 * continues from that leaf (another branch): then the session transcript is the better guess.
 */
function fromCapture(entries: SessionEntry[], leafId: string | null, capture: CapturedRequest): Tagged[] | null {
	if (capture.leafId !== null && !entries.some((entry) => entry.id === capture.leafId)) return null;
	const before = tagged(entries, capture.leafId);
	const now = tagged(entries, leafId);
	if (now.length < before.length || before.some((item, index) => contentKey(now[index]!.llm) !== contentKey(item.llm))) return null;
	return [...tagRequest(capture.messages, before), ...now.slice(before.length)];
}

/** The transcript the model gets now, in LLM form, each message tagged with its session role (see `InputMessage`). */
export function transcript(pi: ExtensionAPI, ctx: ExtensionContext, options: PromptOptions, capture?: CapturedRequest): InputMessage[] {
	const entries = ctx.sessionManager.getEntries();
	const captured = capture ? fromCapture(entries, ctx.sessionManager.getLeafId(), capture) : null;
	if (captured) return toInput(captured, true);
	const list = tagged(entries, ctx.sessionManager.getLeafId());
	if (!list.some(({ llm }) => llm.role === "system")) {
		const hidden = new Set(options.hiddenTools ?? []);
		const sent = new Set((options.selectedTools ?? pi.getActiveTools()).filter((name) => !hidden.has(name)));
		// SAFETY: `createInitialSystemMessage` only stores the tools; `measureContext` reads name, description, parameters.
		const tools = pi.getAllTools().filter((tool) => sent.has(tool.name)) as unknown as Tool[];
		const head = createInitialSystemMessage(ctx.getSystemPrompt(), tools);
		if (head) list.unshift({ role: "system", llm: head });
	}
	return toInput(list, keepsSystemPatches(ctx.model));
}

const modelKey = (provider: string, id: string) => `${provider}/${id}`;

/**
 * The chars per token one response's request shows: the characters of the transcript before `answer` (an assistant
 * message entry) over the input tokens the provider counted for it. Null without usage, without a stored system
 * message (the prompt is unknown), with images (tokens without characters) or outside `sampleRatio`'s bounds.
 */
export function requestSample(
	entries: SessionEntry[],
	answer: SessionEntry,
	model: Model<Api> | undefined,
	byId?: Map<string, SessionEntry>,
	capture?: CapturedRequest,
): number | null {
	if (answer.type !== "message" || answer.message.role !== "assistant" || !answer.parentId) return null;
	const { usage } = answer.message as AssistantMessage;
	const inputTokens = (usage?.input ?? 0) + (usage?.cacheRead ?? 0) + (usage?.cacheWrite ?? 0);
	if (inputTokens === 0) return null;
	// The captured request is what the provider counted; the session transcript is only right without rewrites.
	const sent = capture?.leafId === answer.parentId;
	const list = sent ? capture.messages.map((llm) => ({ role: llm.role, llm })) : tagged(entries, answer.parentId, byId);
	if (!list.some(({ llm }) => llm.role === "system")) return null;
	const breakdown = measureContext({
		model: null,
		contextWindow: null,
		usedTokens: null,
		compaction: { enabled: false, reserveTokens: 0 },
		contextFiles: [],
		messages: toInput(list, sent || keepsSystemPatches(model)),
	});
	if (breakdown.categories.some((category) => category.images > 0)) return null;
	return sampleRatio(breakdown.totalChars, inputTokens);
}

export function readRatioStore(path: string): RatioStore {
	try {
		return parseRatioStore(readFileSync(path, "utf8"));
	} catch {
		return parseRatioStore(undefined);
	}
}

/** Written whole through a temporary file, so a reader never sees half of it. */
function writeRatioStore(path: string, store: RatioStore): void {
	mkdirSync(resolve(path, ".."), { recursive: true });
	const temporary = `${path}.${process.pid}.tmp`;
	writeFileSync(temporary, `${JSON.stringify(store)}\n`);
	renameSync(temporary, path);
}

/** Whether process `pid` still runs (signal 0 only checks; EPERM means it runs under another user). */
function isRunning(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch (error) {
		return (error as NodeJS.ErrnoException).code === "EPERM";
	}
}

/**
 * Takes the backfill lock `<store>.backfill` (this process's pid); false while another running process holds it. A
 * lock whose process is gone (it exited before the backfill finished) is taken over.
 */
function lockBackfill(lockPath: string): boolean {
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			mkdirSync(resolve(lockPath, ".."), { recursive: true });
			writeFileSync(lockPath, String(process.pid), { flag: "wx" });
			return true;
		} catch {
			let holder = Number.NaN;
			try {
				holder = Number.parseInt(readFileSync(lockPath, "utf8"), 10);
			} catch {
				// Gone between the failed create and this read: the next attempt takes it.
			}
			if (Number.isInteger(holder) && isRunning(holder)) return false;
			rmSync(lockPath, { force: true });
		}
	}
	return false;
}

const nextTick = () => new Promise<void>((done) => setImmediate(done));

/**
 * Fills the store from the sessions in `<agent dir>/sessions`, oldest first, up to `BACKFILL_PER_SESSION` requests
 * each, yielding between requests so the session stays responsive. Samples recorded meanwhile stay the newest.
 */
export async function backfillRatios(path: string, findModel: (provider: string, id: string) => Model<Api> | undefined): Promise<RatioStore> {
	const root = join(agentDir(), "sessions");
	const files = (existsSync(root) ? readdirSync(root, { withFileTypes: true }) : [])
		.filter((dir) => dir.isDirectory())
		.flatMap((dir) => readdirSync(join(root, dir.name)).filter((name) => name.endsWith(".jsonl")).map((name) => join(root, dir.name, name)))
		.map((file) => ({ file, mtime: statSync(file).mtimeMs }))
		.sort((a, b) => a.mtime - b.mtime);
	const found = new Map<string, number[]>();
	for (const { file } of files) {
		try {
			const entries = readFileSync(file, "utf8")
				.split("\n")
				.filter(Boolean)
				.map((line) => JSON.parse(line) as SessionEntry | { type: "session" })
				.filter((entry): entry is SessionEntry => entry.type !== "session");
			const byId = new Map(entries.map((entry) => [entry.id, entry]));
			const answers = entries.filter((entry) => entry.type === "message" && entry.message.role === "assistant");
			const step = Math.max(1, Math.floor(answers.length / BACKFILL_PER_SESSION));
			for (let index = 0; index < answers.length; index += step) {
				await nextTick();
				const answer = answers[index]!;
				const message = (answer as { message: AssistantMessage }).message;
				const ratio = requestSample(entries, answer, findModel(message.provider, message.model), byId);
				const key = modelKey(message.provider, message.model);
				if (ratio !== null) found.set(key, [...(found.get(key) ?? []), ratio]);
			}
		} catch {
			// A session this Pi cannot read (an old format, a partial write) adds nothing.
		}
	}
	const models = { ...readRatioStore(path).models };
	const at = new Date().toISOString();
	for (const [model, ratios] of found) {
		models[model] = { samples: [...ratios, ...(models[model]?.samples ?? [])].slice(-MAX_SAMPLES), updatedAt: at };
	}
	const store: RatioStore = { version: 1, models, backfilledAt: at };
	writeRatioStore(path, store);
	return store;
}

export function collectInput(
	pi: ExtensionAPI,
	ctx: ExtensionContext,
	options: PromptOptions,
	learned: LearnedRatio | null = null,
	capture?: CapturedRequest,
): ContextInput {
	const model = ctx.model;
	const usage = ctx.getContextUsage();
	const settings = pi.getSettings().compaction;
	const override = model ? settings?.modelOverrides?.[`${model.provider}/${model.id}`] : undefined;
	return {
		model: model ? modelKey(model.provider, model.id) : null,
		contextWindow: usage?.contextWindow ?? model?.contextWindow ?? null,
		// Pi reports 0 before the first response: the prompt is not measured yet, so that is unknown, not empty.
		usedTokens: usage?.tokens ? usage.tokens : null,
		compaction: {
			enabled: settings?.enabled ?? DEFAULT_COMPACTION_SETTINGS.enabled,
			reserveTokens: override?.reserveTokens ?? settings?.reserveTokens ?? DEFAULT_COMPACTION_SETTINGS.reserveTokens,
		},
		contextFiles: options.contextFiles ?? [],
		messages: transcript(pi, ctx, options, capture),
		learned,
	};
}

export default function contextUsageExtension(pi: ExtensionAPI): void {
	const storePath = join(agentDir(), RATIO_FILE);
	let options: PromptOptions = {};
	let store: RatioStore = readRatioStore(storePath);
	let active: ExtensionContext | undefined;
	let current: ContextBreakdown | undefined;
	let openView: TUI | undefined;
	let capture: CapturedRequest | undefined;

	const publish = (ctx: ExtensionContext): ContextBreakdown => {
		const learned = ctx.model ? learnedRatio(store, modelKey(ctx.model.provider, ctx.model.id)) : null;
		const breakdown = measureContext(collectInput(pi, ctx, options, learned, capture));
		current = breakdown;
		const event = contextUsageEvent(breakdown);
		pi.events.emit(CONTEXT_USAGE_EVENT, event);
		if (ctx.mode === "rpc") ctx.ui.setWidget(CONTEXT_USAGE_EVENT, [JSON.stringify(event)]);
		if (ctx.mode === "tui") {
			ctx.ui.setStatus(STATUS_KEY, formatFooter(breakdown));
			openView?.requestRender();
		}
		return breakdown;
	};

	/** Records the request behind the response that ended the turn as one sample of its model. */
	const learn = (messageEntryId: string, ctx: ExtensionContext) => {
		const answer = ctx.sessionManager.getEntry(messageEntryId);
		if (answer?.type !== "message" || answer.message.role !== "assistant") return;
		const { provider, model } = answer.message as AssistantMessage;
		const ratio = requestSample(ctx.sessionManager.getEntries(), answer, ctx.modelRegistry.find(provider, model) ?? ctx.model, undefined, capture);
		if (ratio === null) return;
		store = recordSamples(readRatioStore(storePath), modelKey(provider, model), [ratio], new Date().toISOString());
		writeRatioStore(storePath, store);
	};

	const refresh = (_event: unknown, ctx: ExtensionContext) => void publish(ctx);
	/** After compaction or a branch switch the last request no longer describes the context. */
	const reset = (event: unknown, ctx: ExtensionContext) => {
		capture = undefined;
		refresh(event, ctx);
	};
	pi.on("session_start", (_event, ctx) => {
		options = {};
		capture = undefined;
		active = ctx;
		store = readRatioStore(storePath);
		publish(ctx);
		const lockPath = `${storePath}.backfill`;
		if (store.backfilledAt || !lockBackfill(lockPath)) return;
		void backfillRatios(storePath, (provider, id) => ctx.modelRegistry.find(provider, id))
			.then((filled) => {
				store = filled;
				if (active) publish(active);
			})
			// A failed backfill is retried by the next session start: the store stays without `backfilledAt`.
			.catch(() => {})
			.finally(() => rmSync(lockPath, { force: true }));
	});
	pi.on("before_agent_start", (event) => {
		options = event.systemPromptOptions;
	});
	pi.on("turn_end", (event, ctx) => {
		try {
			learn(event.messageEntryId, ctx);
		} catch {
			// Learning is best effort: a failed sample must never break the turn.
		}
		publish(ctx);
	});
	pi.on("context_with_system", (event, ctx) => {
		// SAFETY: after `context` handlers and `convertToLlm`, the request holds LLM messages only (docs/extensions.md).
		capture = { leafId: ctx.sessionManager.getLeafId(), messages: event.messages as Message[] };
	});
	pi.on("session_compact", reset);
	pi.on("session_tree", reset);
	pi.on("model_select", refresh);
	pi.on("session_shutdown", (_event, ctx) => {
		current = undefined;
		active = undefined;
		if (ctx.mode === "tui") ctx.ui.setStatus(STATUS_KEY, undefined);
	});

	pi.registerCommand("context", {
		description: "Show what the context is made of: tokens and exact characters per part",
		handler: async (_args, ctx) => {
			options = ctx.getSystemPromptOptions();
			const breakdown = publish(ctx);
			if (ctx.mode !== "tui") return;
			await ctx.ui.custom<void>((tui, theme, _keybindings, done) => {
				openView = tui;
				return new ContextView(() => current ?? breakdown, theme, () => {
					openView = undefined;
					done();
				});
			});
		},
	});
}
