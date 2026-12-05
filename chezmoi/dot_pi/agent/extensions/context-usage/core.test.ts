import { describe, expect, test } from "bun:test";
import {
	barCells,
	CATEGORIES,
	contextUsageEvent,
	DEFAULT_CHARS_PER_TOKEN,
	emptyRatioStore,
	formatCount,
	formatFooter,
	formatPercent,
	learnedRatio,
	legendRows,
	MAX_SAMPLES,
	measureContext,
	MIN_SAMPLES,
	parseRatioStore,
	recordSamples,
	sampleRatio,
	UNTAGGED_SECTION,
	type ContextBreakdown,
	type ContextInput,
} from "./core.ts";

const agents = "# rules\nbe brief";
const prompt = [
	"You are pi.",
	"<tools>\n- read\n</tools>",
	`<project_context>\n<project_instructions path="/a/AGENTS.md">\n${agents}\n</project_instructions>\n</project_context>`,
	"<skills>\n<available_skills>x</available_skills>\n</skills>",
	"<cwd>\n/home\n</cwd>",
].join("\n\n");

const tool = { name: "read", description: "Read a file", parameters: { type: "object" } };

/** The leading system message as Pi's first request stores it: prompt sections and tool declarations. */
const head = (tools: object[] = [tool]) => ({ role: "system", content: prompt, toolsAdded: tools as typeof tool[] });

function input(overrides: Partial<ContextInput> = {}): ContextInput {
	return {
		model: "prov/mod",
		contextWindow: 1_000,
		usedTokens: 400,
		compaction: { enabled: true, reserveTokens: 100 },
		contextFiles: [{ path: "/a/AGENTS.md", content: agents }],
		messages: [
			head(),
			{ role: "user", content: "hello" },
			{
				role: "assistant",
				content: [
					{ type: "thinking", thinking: "hmm" },
					{ type: "text", text: "hi there" },
					{ type: "toolCall", name: "read", arguments: { path: "a" } },
				],
			},
			{ role: "toolResult", content: [{ type: "text", text: "file body" }, { type: "image" }] },
			{ role: "bashExecution", content: [{ type: "text", text: "$ ls" }] },
			{ role: "compactionSummary", content: [{ type: "text", text: "summary" }] },
			{ role: "custom", content: "note" },
		],
		...overrides,
	};
}

const chars = (breakdown: ContextBreakdown, id: string) => breakdown.categories.find((c) => c.id === id)!;
const json = (t: object) => JSON.stringify(t).length;

describe("measureContext", () => {
	test("splits a prompt string by top-level section and accounts for every character", () => {
		const breakdown = measureContext(input({ messages: [head([])] }));
		const section = (tag: string) => prompt.match(new RegExp(`<${tag}>[\\s\\S]*?</${tag}>`))![0].length;
		expect(chars(breakdown, "contextFiles").chars).toBe(section("project_context"));
		expect(chars(breakdown, "skills").chars).toBe(section("skills"));
		expect(chars(breakdown, "system").chars).toBe(prompt.length - section("project_context") - section("skills"));
		expect(breakdown.totalChars).toBe(prompt.length);
		const names = chars(breakdown, "system").items!.map((item) => item.name).sort();
		expect(names).toEqual([UNTAGGED_SECTION, "cwd", "tools"].sort());
	});

	test("a prompt without sections is all system prompt", () => {
		const breakdown = measureContext(input({ messages: [{ role: "system", content: "plain" }], contextFiles: [] }));
		expect(chars(breakdown, "system").chars).toBe(5);
		expect(breakdown.totalChars).toBe(5);
	});

	test("named sections and patches count by section name, wherever they sit", () => {
		const messages = [
			{ role: "system", content: "", sections: { preamble: "pre", project_context: "ctx1", skills: "sk" } },
			{ role: "user", content: "hi" },
			{ role: "system", content: [{ type: "text", text: "extra" }], sections: { project_context: "ctx22", gone: null } },
		];
		const breakdown = measureContext(input({ messages, contextFiles: [] }));
		expect(chars(breakdown, "contextFiles").chars).toBe(4 + 5);
		expect(chars(breakdown, "skills").chars).toBe(2);
		expect(chars(breakdown, "system").chars).toBe(3 + 5);
		expect(chars(breakdown, "system").items).toEqual([
			{ name: UNTAGGED_SECTION, chars: 5 },
			{ name: "preamble", chars: 3 },
		]);
		expect(chars(breakdown, "other").chars).toBe(0);
	});

	test("lists context files found in the prompt, and only those", () => {
		const breakdown = measureContext(input({ contextFiles: [{ path: "/a/AGENTS.md", content: agents }, { path: "/b", content: "absent" }] }));
		expect(chars(breakdown, "contextFiles").items).toEqual([{ name: "/a/AGENTS.md", chars: agents.length }]);
	});

	test("counts tool declarations as JSON of name, description and parameters, summed per tool, largest first", () => {
		const big = { name: "big", description: "x".repeat(50), parameters: {} };
		const later = { role: "system", content: "", toolsAdded: [tool] };
		const breakdown = measureContext(input({ messages: [head([tool, big]), later] }));
		expect(chars(breakdown, "tools").chars).toBe(2 * json(tool) + json(big));
		expect(chars(breakdown, "tools").items).toEqual([
			{ name: "read", chars: 2 * json(tool) },
			{ name: "big", chars: json(big) },
		]);
	});

	test("attributes conversation blocks by role and block type", () => {
		const breakdown = measureContext(input());
		expect(chars(breakdown, "user").chars).toBe("hello".length + "$ ls".length);
		expect(chars(breakdown, "thinking").chars).toBe(3);
		expect(chars(breakdown, "assistant").chars).toBe("hi there".length);
		expect(chars(breakdown, "toolCalls").chars).toBe("read".length + JSON.stringify({ path: "a" }).length);
		expect(chars(breakdown, "toolResults")).toMatchObject({ chars: "file body".length, images: 1 });
		expect(chars(breakdown, "summaries").chars).toBe("summary".length);
		expect(chars(breakdown, "other").chars).toBe("note".length);
	});

	test("lists every category in order and sums them", () => {
		const breakdown = measureContext(input());
		expect(breakdown.categories.map((c) => c.id)).toEqual(CATEGORIES.map((c) => c.id));
		expect(breakdown.totalChars).toBe(breakdown.categories.reduce((sum, c) => sum + c.chars, 0));
	});

	test("the event wraps the breakdown and survives JSON", () => {
		const breakdown = measureContext(input());
		const event = contextUsageEvent(breakdown);
		expect(JSON.parse(JSON.stringify(event))).toEqual({ type: "context_usage", version: 1, breakdown });
	});
});

describe("formatting", () => {
	test("formatCount keeps three significant digits", () => {
		expect([950, 11_500, 388_000, 999_499, 999_500, 1_048_576].map(formatCount)).toEqual([
			"950",
			"11.5k",
			"388k",
			"999k",
			"1M",
			"1.05M",
		]);
	});

	test("formatPercent", () => {
		expect([formatPercent(0, 10), formatPercent(1, 1_000), formatPercent(37, 100), formatPercent(1, 0)]).toEqual(["0%", "<1%", "37%", "0%"]);
	});

	test("formatFooter: measured tokens, or an estimate marked with ~", () => {
		expect(formatFooter(measureContext(input({ usedTokens: 12_345, contextWindow: 200_000 })))).toBe("12.3k 6.2%");
		const estimated = measureContext(input({ usedTokens: null }));
		expect(formatFooter(estimated)).toBe(`~${formatCount(estimated.tokens)} ~${((estimated.tokens / 1_000) * 100).toFixed(1)}%`);
		expect(formatFooter(measureContext(input({ contextWindow: null })))).toBeUndefined();
	});
});

describe("barCells", () => {
	test("categories by character share of the used tokens, then free space, then the buffer", () => {
		const cells = barCells(measureContext(input()), 100);
		expect(cells).toHaveLength(100);
		const count = (id: string) => cells.filter((cell) => cell === id).length;
		expect(count("buffer")).toBe(10);
		expect(count("free")).toBe(50);
		expect(cells.lastIndexOf("free")).toBeLessThan(cells.indexOf("buffer"));
		for (const category of measureContext(input()).categories) {
			if (category.chars > 0) expect(count(category.id)).toBeGreaterThan(0);
		}
	});

	test("no buffer when auto-compaction is off", () => {
		expect(barCells(measureContext(input({ compaction: { enabled: false, reserveTokens: 100 } })), 50)).not.toContain("buffer");
	});

	test("an estimate fills the bar like a measurement", () => {
		const cells = barCells(measureContext(input({ usedTokens: null })), 100);
		expect(cells.filter((cell) => cell !== "free" && cell !== "buffer").length).toBeGreaterThan(0);
	});

	test("all free without a window", () => {
		expect(new Set(barCells(measureContext(input({ contextWindow: null })), 20))).toEqual(new Set(["free"]));
	});
});

describe("legendRows", () => {
	test("categories in tokens with their characters, then free space and buffer in tokens", () => {
		const rows = legendRows(measureContext(input()));
		expect(rows.slice(-2)).toEqual([
			{ id: "free", label: "Free space", group: "window", tokens: 500, chars: null, percent: "50%", images: 0 },
			{ id: "buffer", label: "Compaction buffer", group: "window", tokens: 100, chars: null, percent: "10%", images: 0 },
		]);
		expect(rows[0]).toMatchObject({ id: "system", chars: expect.any(Number), tokens: expect.any(Number) });
	});

	test("no window rows without a window", () => {
		expect(legendRows(measureContext(input({ contextWindow: null }))).every((row) => row.chars !== null)).toBe(true);
	});
});

describe("tokens", () => {
	test("measured: the session's chars per token, the parts add up to Pi's measurement", () => {
		const breakdown = measureContext(input());
		expect(breakdown).toMatchObject({ tokens: 400, estimated: false, charsPerToken: { source: "session" } });
		expect(breakdown.charsPerToken.value).toBeCloseTo(breakdown.totalChars / 400);
		const sum = breakdown.categories.reduce((total, category) => total + category.tokens, 0);
		expect(Math.abs(sum - 400)).toBeLessThanOrEqual(breakdown.categories.length);
	});

	test("unmeasured: the learned ratio, else 4", () => {
		const learned = measureContext(input({ usedTokens: null, learned: { value: 2.5, samples: 12 } }));
		expect(learned).toMatchObject({ estimated: true, charsPerToken: { value: 2.5, source: "learned", samples: 12 } });
		expect(learned.tokens).toBe(Math.round(learned.totalChars / 2.5));
		const fallback = measureContext(input({ usedTokens: null }));
		expect(fallback.charsPerToken).toEqual({ value: DEFAULT_CHARS_PER_TOKEN, source: "default", samples: 0 });
		expect(fallback.tokens).toBe(Math.round(fallback.totalChars / 4));
	});
});

describe("ratio store", () => {
	const at = "2026-01-01T00:00:00.000Z";

	test("sampleRatio skips small requests and implausible ratios", () => {
		expect(sampleRatio(24_000, 10_000)).toBe(2.4);
		expect(sampleRatio(2_400, 999)).toBeNull();
		expect(sampleRatio(5_000, 10_000)).toBeNull();
		expect(sampleRatio(90_000, 10_000)).toBeNull();
	});

	test("a model needs MIN_SAMPLES before it has a ratio, then it is the median", () => {
		let store = recordSamples(emptyRatioStore(), "a/m", [2, 3, 2.5, 9], at);
		expect(learnedRatio(store, "a/m")).toBeNull();
		store = recordSamples(store, "a/m", [2.4], at);
		expect(learnedRatio(store, "a/m")).toEqual({ value: 2.5, samples: MIN_SAMPLES });
		expect(learnedRatio(store, "b/other")).toBeNull();
		expect(learnedRatio(store, null)).toBeNull();
	});

	test("keeps the newest MAX_SAMPLES per model", () => {
		const ratios = Array.from({ length: MAX_SAMPLES + 10 }, (_, index) => index);
		const store = recordSamples(emptyRatioStore(), "a/m", ratios, at);
		expect(store.models["a/m"]!.samples).toEqual(ratios.slice(-MAX_SAMPLES));
	});

	test("parseRatioStore round-trips and is empty for anything else", () => {
		const store = recordSamples(emptyRatioStore(), "a/m", [2, 3], at);
		expect(parseRatioStore(JSON.stringify(store))).toEqual(store);
		expect(parseRatioStore(undefined)).toEqual(emptyRatioStore());
		expect(parseRatioStore("{broken")).toEqual(emptyRatioStore());
		expect(parseRatioStore(JSON.stringify({ version: 2, models: {} }))).toEqual(emptyRatioStore());
	});
});
