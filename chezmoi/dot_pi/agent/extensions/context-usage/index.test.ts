/**
 * The extension against a fake `pi` and `ctx` with real session entries: what it reads from the session, and what it
 * publishes in RPC and TUI mode.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import contextUsage, { backfillRatios, collectInput, RATIO_FILE, readRatioStore, requestSample } from "./index.ts";
import { CONTEXT_USAGE_EVENT, emptyRatioStore, type ContextUsageEvent } from "./core.ts";

// Every test runs on its own agent dir: the ratio store and the sessions a backfill reads never touch the real ones.
let agentDir = "";
beforeEach(() => {
	agentDir = mkdtempSync(join(tmpdir(), "context-usage-"));
	process.env.PI_CODING_AGENT_DIR = agentDir;
});
afterEach(() => rmSync(agentDir, { recursive: true, force: true }));

type Handler = (event: unknown, ctx: any) => unknown;

const tools = [
	{ name: "read", description: "Read", parameters: {} },
	{ name: "hidden", description: "Hidden", parameters: {} },
	{ name: "inactive", description: "Inactive", parameters: {} },
];

const entry = (id: string, parentId: string | null, message: object) => ({
	type: "message",
	id,
	parentId,
	timestamp: "2026-01-01T00:00:00.000Z",
	message: { timestamp: 0, ...message },
});

const entries = [
	entry("1", null, { role: "user", content: "hello" }),
	entry("2", "1", {
		role: "assistant",
		content: [{ type: "text", text: "hi" }, { type: "toolCall", id: "t", name: "read", arguments: { path: "a" } }],
		usage: { input: 1, output: 1, cacheRead: 0, cacheWrite: 0, totalTokens: 2, cost: {} },
		stopReason: "toolUse",
	}),
	entry("3", "2", { role: "toolResult", toolCallId: "t", toolName: "read", content: [{ type: "text", text: "body" }], isError: false }),
	entry("4", "3", { role: "bashExecution", command: "ls", output: "x", exitCode: 0, excludeFromContext: true }),
];

interface Setup {
	settings?: object;
	tokens?: number;
	session?: object[];
	compat?: object;
}

function harness(mode: "rpc" | "tui", { settings = {}, tokens = 300, session = entries, compat }: Setup = {}) {
	const handlers = new Map<string, Handler>();
	const commands = new Map<string, (args: string, ctx: any) => Promise<void>>();
	const events: [string, unknown][] = [];
	const widgets: [string, unknown][] = [];
	const statuses: [string, unknown][] = [];
	const pi = {
		on: (name: string, handler: Handler) => handlers.set(name, handler),
		registerCommand: (name: string, command: { handler: (args: string, ctx: any) => Promise<void> }) => commands.set(name, command.handler),
		events: { emit: (channel: string, data: unknown) => events.push([channel, data]) },
		getSettings: () => settings,
		getActiveTools: () => ["read", "hidden"],
		getAllTools: () => tools,
	};
	const ctx = {
		mode,
		model: { provider: "prov", id: "mod", contextWindow: 1_000, compat },
		getContextUsage: () => ({ tokens, contextWindow: 1_000, percent: tokens / 10 }),
		getSystemPrompt: () => "You are pi.",
		getSystemPromptOptions: () => ({ selectedTools: ["read", "hidden"], hiddenTools: ["hidden"], contextFiles: [] }),
		sessionManager: {
			getEntries: () => session,
			getLeafId: () => (session.at(-1) as { id: string }).id,
			getEntry: (id: string) => session.find((candidate) => (candidate as { id: string }).id === id),
		},
		modelRegistry: { find: () => undefined },
		ui: {
			setWidget: (key: string, lines: unknown) => widgets.push([key, lines]),
			setStatus: (key: string, text: unknown) => statuses.push([key, text]),
			custom: async () => undefined,
		},
	};
	contextUsage(pi as any);
	return { pi, ctx, handlers, commands, events, widgets, statuses };
}

const names = (tools: { name: string }[] | undefined) => tools?.map((tool) => tool.name);

/** A session whose first request stored the prompt, then a patch to one section and an added tool. */
const patched = [
	entry("1", null, { role: "system", content: "", sections: { preamble: "You are pi.", cwd: "/a" }, toolsAdded: [tools[0]] }),
	entry("2", "1", { role: "user", content: "hello" }),
	entry("3", "2", { role: "system", content: "", sections: { cwd: "/b" }, toolsAdded: [tools[2]] }),
	entry("4", "3", { role: "user", content: "again" }),
];

describe("captured request", () => {
	const head = { role: "system", content: "", sections: { preamble: "You are pi." }, toolsAdded: [] };
	/** The request as a pruning extension sent it: the tool result replaced by a stub. */
	const sent = [
		head,
		{ role: "user", content: [{ type: "text", text: "hello" }] },
		entries[1]!.message,
		{ role: "toolResult", toolCallId: "t", toolName: "read", content: [{ type: "text", text: "[pruned]" }], isError: false },
	];
	const results = (input: { messages: { role: string; content: unknown }[] }) =>
		input.messages.filter((message) => message.role === "toolResult").map((message) => message.content);

	test("the request as sent is measured, not the session it was built from", async () => {
		const { pi, ctx, handlers } = harness("rpc");
		await handlers.get("context_with_system")!({ messages: sent }, ctx);
		const { messages } = collectInput(pi as any, ctx as any, {}, null, { leafId: "4", messages: sent as any });
		expect(messages.map((message) => message.role)).toEqual(["system", "user", "assistant", "toolResult"]);
		expect(results({ messages })).toEqual([[{ type: "text", text: "[pruned]" }]]);
	});

	test("session messages after the captured request follow it", () => {
		const later = [...entries, entry("5", "4", { role: "user", content: "next" })];
		const { pi, ctx } = harness("rpc", { session: later });
		const { messages } = collectInput(pi as any, ctx as any, {}, null, { leafId: "4", messages: sent as any });
		expect(messages.map((message) => message.role)).toEqual(["system", "user", "assistant", "toolResult", "user"]);
		expect(messages.at(-1)!.content).toBe("next");
	});

	test("a capture from another branch is ignored", () => {
		const { pi, ctx } = harness("rpc");
		const other = { leafId: "x", messages: sent as any };
		expect(results(collectInput(pi as any, ctx as any, {}, null, other))).toEqual([[{ type: "text", text: "body" }]]);
	});

	test("published after a request; a branch switch drops the capture", async () => {
		const { ctx, handlers, events } = harness("rpc");
		const total = () => (events.at(-1)![1] as ContextUsageEvent).breakdown.totalChars;
		await handlers.get("session_start")!({}, ctx);
		await handlers.get("context_with_system")!({ messages: sent }, ctx);
		await handlers.get("turn_end")!({ messageEntryId: "2" }, ctx);
		const pruned = total();
		await handlers.get("session_tree")!({}, ctx);
		expect(total()).not.toBe(pruned);
	});
});

describe("collectInput", () => {
	test("reads model and tokens; before the first request the prompt and sent tools lead the transcript", () => {
		const { pi, ctx } = harness("rpc");
		const input = collectInput(pi as any, ctx as any, ctx.getSystemPromptOptions());
		expect(input).toMatchObject({ model: "prov/mod", contextWindow: 1_000, usedTokens: 300 });
		// The `!!` bash execution is excluded from context, so it is not counted.
		expect(input.messages.map((message) => message.role)).toEqual(["system", "user", "assistant", "toolResult"]);
		expect(input.messages[0]).toMatchObject({ content: "You are pi." });
		expect(names(input.messages[0]!.toolsAdded)).toEqual(["read"]);
		expect(input.messages[1]!.content).toBe("hello");
	});

	test("without prompt options the active tools are the sent ones", () => {
		const { pi, ctx } = harness("rpc");
		expect(names(collectInput(pi as any, ctx as any, {}).messages[0]!.toolsAdded)).toEqual(["read", "hidden"]);
	});

	test("stored system messages: kept in place when the model accepts them", () => {
		const { pi, ctx } = harness("rpc", { session: patched, compat: { supportsMidConvoSystemMessages: true } });
		const { messages } = collectInput(pi as any, ctx as any, {});
		expect(messages.map((message) => message.role)).toEqual(["system", "user", "system", "user"]);
		expect(messages[2]).toMatchObject({ sections: { cwd: "/b" } });
	});

	test("stored system messages: collapsed into the current prompt otherwise", () => {
		const { pi, ctx } = harness("rpc", { session: patched });
		const { messages } = collectInput(pi as any, ctx as any, {});
		expect(messages.map((message) => message.role)).toEqual(["system", "user", "user"]);
		expect(messages[0]).toMatchObject({ sections: { preamble: "You are pi.", cwd: "/b" } });
		expect(names(messages[0]!.toolsAdded)).toEqual(["read", "inactive"]);
	});

	test("0 tokens before the first response is unknown", () => {
		const { pi, ctx } = harness("rpc", { tokens: 0 });
		expect(collectInput(pi as any, ctx as any, {}).usedTokens).toBeNull();
	});

	test("compaction reserve: model override, then setting, then Pi's default", () => {
		const reserve = (settings: object) => {
			const { pi, ctx } = harness("rpc", { settings });
			return collectInput(pi as any, ctx as any, {}).compaction;
		};
		expect(reserve({})).toEqual({ enabled: true, reserveTokens: 16_384 });
		expect(reserve({ compaction: { reserveTokens: 500, enabled: false } })).toEqual({ enabled: false, reserveTokens: 500 });
		expect(reserve({ compaction: { reserveTokens: 500, modelOverrides: { "prov/mod": { reserveTokens: 50 } } } }).reserveTokens).toBe(50);
	});
});

describe("publishing", () => {
	test("RPC: the context_usage widget carries the event as one JSON line, and pi.events gets it too", async () => {
		const { handlers, ctx, widgets, events, statuses } = harness("rpc");
		await handlers.get("turn_end")!({}, ctx);
		expect(widgets).toHaveLength(1);
		const [key, lines] = widgets[0] as [string, string[]];
		expect(key).toBe(CONTEXT_USAGE_EVENT);
		const event = JSON.parse(lines[0]!) as ContextUsageEvent;
		expect(event).toMatchObject({ type: "context_usage", version: 1, breakdown: { usedTokens: 300, model: "prov/mod" } });
		expect(events).toEqual([[CONTEXT_USAGE_EVENT, event]]);
		expect(statuses).toEqual([]);
	});

	test("TUI: footer status, no widget", async () => {
		const { handlers, ctx, widgets, statuses } = harness("tui");
		await handlers.get("session_start")!({}, ctx);
		expect(statuses[0]).toEqual(["context-usage", "300 30.0%"]);
		expect(widgets).toEqual([]);
	});

	test("/context in RPC republishes with the command's prompt options", async () => {
		const { commands, ctx, widgets } = harness("rpc");
		await commands.get("context")!("", ctx);
		const event = JSON.parse((widgets[0]![1] as string[])[0]!) as ContextUsageEvent;
		expect(event.breakdown.categories.find((category) => category.id === "tools")!.items!.map((item) => item.name)).toEqual(["read"]);
	});
});

/** A session whose first request stored a 2,500-character prompt, answered at 1,000 input tokens. */
const prompt = "p".repeat(2_500);
const measured = [
	entry("1", null, { role: "system", content: prompt }),
	entry("2", "1", { role: "user", content: "hello" }),
	entry("3", "2", {
		role: "assistant",
		provider: "prov",
		model: "mod",
		content: [{ type: "text", text: "hi" }],
		usage: { input: 400, output: 10, cacheRead: 600, cacheWrite: 0, totalTokens: 1_010, cost: {} },
		stopReason: "stop",
	}),
];
const ratio = (2_500 + "hello".length) / 1_000;

describe("learning chars per token", () => {
	test("requestSample: the transcript before the answer over its input tokens, cached ones included", () => {
		expect(requestSample(measured as any, measured[2] as any, undefined)).toBeCloseTo(ratio);
	});

	test("requestSample: nothing without a stored prompt or for a too small request", () => {
		expect(requestSample(entries as any, entries[1] as any, undefined)).toBeNull();
		const small = { ...measured[2]!, message: { ...measured[2]!.message, usage: { input: 10, output: 1, cacheRead: 0, cacheWrite: 0 } } };
		expect(requestSample(measured as any, small as any, undefined)).toBeNull();
	});

	test("turn_end records the response's request as a sample of its model", async () => {
		writeFileSync(join(agentDir, RATIO_FILE), JSON.stringify(emptyRatioStore()));
		const { handlers, ctx } = harness("tui", { session: measured });
		await handlers.get("turn_end")!({ messageEntryId: "3" }, ctx);
		const samples = readRatioStore(join(agentDir, RATIO_FILE)).models["prov/mod"]!.samples;
		expect(samples).toHaveLength(1);
		expect(samples[0]).toBeCloseTo(ratio);
	});

	test("an unmeasured session is estimated with the learned ratio", async () => {
		writeFileSync(join(agentDir, RATIO_FILE), JSON.stringify({ version: 1, models: { "prov/mod": { samples: [2, 2, 2, 2, 2], updatedAt: "" } } }));
		const { handlers, ctx, statuses } = harness("tui", { tokens: 0 });
		await handlers.get("session_start")!({}, ctx);
		const footer = statuses.at(-1)![1] as string;
		expect(footer.startsWith("~")).toBe(true);
	});

	test("backfillRatios reads the existing sessions, oldest first, and keeps newer samples last", async () => {
		const dir = join(agentDir, "sessions", "--project--");
		mkdirSync(dir, { recursive: true });
		const header = { type: "session", id: "s", timestamp: "2026-01-01T00:00:00.000Z", cwd: "/" };
		writeFileSync(join(dir, "a.jsonl"), [header, ...measured].map((line) => JSON.stringify(line)).join("\n"));
		writeFileSync(join(dir, "broken.jsonl"), "{not json");
		const path = join(agentDir, RATIO_FILE);
		writeFileSync(path, JSON.stringify({ version: 1, models: { "prov/mod": { samples: [3.3], updatedAt: "" } } }));
		const store = await backfillRatios(path, () => undefined);
		const samples = store.models["prov/mod"]!.samples;
		expect(samples).toHaveLength(2);
		expect(samples[0]).toBeCloseTo(ratio);
		expect(samples[1]).toBe(3.3);
		expect(JSON.parse(readFileSync(path, "utf8"))).toEqual(store);
	});
});

describe("backfill lock", () => {
	const until = async (check: () => boolean) => {
		for (let tries = 0; tries < 100 && !check(); tries++) await new Promise((done) => setTimeout(done, 20));
		return check();
	};
	const storePath = () => join(agentDir, RATIO_FILE);

	test("a session start backfills a store without backfilledAt and releases the lock", async () => {
		writeFileSync(storePath(), JSON.stringify(emptyRatioStore()));
		const { handlers, ctx } = harness("tui");
		await handlers.get("session_start")!({}, ctx);
		expect(await until(() => readRatioStore(storePath()).backfilledAt !== undefined)).toBe(true);
		expect(await until(() => !existsSync(`${storePath()}.backfill`))).toBe(true);
	});

	test("a lock of a process that is gone is taken over", async () => {
		writeFileSync(`${storePath()}.backfill`, "2147483646");
		const { handlers, ctx } = harness("tui");
		await handlers.get("session_start")!({}, ctx);
		expect(await until(() => readRatioStore(storePath()).backfilledAt !== undefined)).toBe(true);
	});

	test("a lock of a running process is left alone", async () => {
		writeFileSync(`${storePath()}.backfill`, String(process.pid));
		const { handlers, ctx } = harness("tui");
		await handlers.get("session_start")!({}, ctx);
		await new Promise((done) => setTimeout(done, 200));
		expect(readRatioStore(storePath()).backfilledAt).toBeUndefined();
		expect(readFileSync(`${storePath()}.backfill`, "utf8")).toBe(String(process.pid));
	});
});
