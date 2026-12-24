/**
 * agent_terminal tool: long-running and interactive processes in tmux, through the `agent-proc` CLI.
 *
 * - Consumes: `agent-proc` (~/.local/bin, source in ~/.os) as the API. Its `ps` lines are the contract:
 *   session, window name, running|<exit code>|stopped|lost, owner, reported, tab-separated
 * - Provides: one tool for the agent, two statuses, "<n> running" (key agent-proc) and "<n> finished"
 *   (key agent-proc-finished), shown in pi's footer and gigachad-bot's composer through genai-host's setStatus
 *   forwarding, and a follow-up message when a process of this session exits or prints a line matching `notify`
 * - Follow-ups carry no log output: a message stays in context for good, a `logs` result can be pruned.
 *   An exit says only how it ended; a `notify` match carries its latest matching line, cut to NOTIFY_LINE_CHARS
 * - An exit also appends a custom entry (TAIL_KEY) with the log's last TAIL_LINES lines for the user: entries are
 *   shown in the transcript but never sent to the model (Pi), and the t3 fork maps them to `pi.entry/<type>` items
 * - Runs carry this pi session's id as owner, so the counts and the wake-ups survive /reload and resume.
 *   A finished run is marked reported after its message, so a restarted watcher does not report it twice
 * - A finished run's window closes; its log stays on disk (agent-proc), so `logs` works on it indefinitely
 * - Completion is the exit code the window stores, never output going quiet: a silent process stays "running"
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Text } from "@earendil-works/pi-tui";
import { Type } from "typebox";

const run = promisify(execFile);
const POLL_MS = 2_000;
const MAX_CHARS = 6_000;
const NOTIFY_LINE_CHARS = 200;
const STATUS_KEY = "agent-proc";
const FINISHED_KEY = "agent-proc-finished";
const TAIL_KEY = "agent-proc-tail";
const TAIL_LINES = 20;

type Proc = { session: string; name: string; state: string; owner: string; reported: boolean };

/** Run agent-proc; `session` pins the tmux session a name lives in, otherwise agent-proc derives it from cwd. */
async function api(args: string[], cwd: string, env: Record<string, string> = {}): Promise<string> {
	try {
		const { stdout, stderr } = await run("agent-proc", args, { cwd, env: { ...process.env, ...env }, maxBuffer: 16 << 20 });
		return (stdout + stderr).trimEnd();
	} catch (error) {
		const e = error as { stdout?: string; stderr?: string; code?: number; message: string };
		const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trimEnd();
		throw new Error(`agent-proc ${args[0]} failed (exit ${e.code ?? "?"}): ${out || e.message}`);
	}
}

async function ps(cwd: string): Promise<Proc[]> {
	const out = await api(["ps"], cwd).catch(() => "");
	return out.split("\n").filter(Boolean).map((line) => {
		const [session, window, state, owner, reported] = line.split("\t");
		return { session, name: window.replace(/^agent-/, ""), state, owner, reported: reported === "1" };
	});
}

const cap = (text: string) => (text.length > MAX_CHARS ? `…[cut to last ${MAX_CHARS} chars]\n${text.slice(-MAX_CHARS)}` : text);

export default function (pi: ExtensionAPI) {
	let ctx: ExtensionContext | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;
	/** notify patterns by name, and the matching lines already reported, in memory only */
	const watches = new Map<string, { pattern: string; seen: Set<string> }>();

	const owner = () => ctx?.sessionManager.getSessionId() ?? "";
	const mine = async () => (ctx ? (await ps(ctx.cwd)).filter((p) => p.owner === owner()) : []);
	const tell = (text: string) => pi.sendMessage({ customType: STATUS_KEY, content: text, display: true }, { triggerTurn: true, deliverAs: "followUp" });

	async function poll() {
		if (!ctx) return;
		const procs = await mine();
		const running = procs.filter((p) => p.state === "running").length;
		const finished = procs.length - running;
		ctx.ui.setStatus(STATUS_KEY, running ? `${running} running` : undefined);
		ctx.ui.setStatus(FINISHED_KEY, finished ? `${finished} finished` : undefined);
		for (const p of procs) {
			const env = { AGENT_PROC_SESSION: p.session };
			const watch = watches.get(p.name);
			if (watch && p.state === "running") {
				const hits = (await api(["logs", p.name, "50", watch.pattern], ctx.cwd, env).catch(() => "")).split("\n").filter((l) => l && !watch.seen.has(l));
				if (hits.length) {
					for (const l of hits) watch.seen.add(l);
					ctx.ui.notify(`agent-${p.name}: ${hits.at(-1)}`, "info");
					const line = hits.at(-1) ?? "";
					const shown = line.length > NOTIFY_LINE_CHARS ? `${line.slice(0, NOTIFY_LINE_CHARS)}…` : line;
					const more = hits.length > 1 ? ` (+${hits.length - 1} earlier matching lines)` : "";
					tell(`agent-${p.name} matched /${watch.pattern}/, still running: ${shown}${more}`);
				}
			}
			if (p.state !== "running" && !p.reported) {
				await api(["mark", p.name], ctx.cwd, env).catch(() => {});
				watches.delete(p.name);
				const how = p.state === "lost" ? "was lost (its tmux window is gone without an exit code)" : `exited ${p.state}`;
				ctx.ui.notify(`agent-${p.name} ${how}`, p.state === "0" ? "info" : "error");
				const tail = await api(["logs", p.name, String(TAIL_LINES)], ctx.cwd, env).catch(() => "");
				if (tail) pi.appendEntry(TAIL_KEY, { name: p.name, how, tail: cap(tail) });
				tell(`agent-${p.name} ${how}. Read its output with agent_terminal logs (grep, lines).`);
			}
		}
	}

	pi.registerEntryRenderer(TAIL_KEY, (entry, { expanded }, theme) => {
		const data = entry.data as { name: string; how: string; tail: string };
		const lines = data.tail.split("\n");
		const shown = expanded ? lines : lines.slice(-5);
		return new Text(`${theme.fg("muted", `agent-${data.name} ${data.how}, last lines (not in context):`)}\n${shown.join("\n")}`, 0, 0);
	});

	pi.on("session_start", async (_event, c) => {
		ctx = c;
		clearInterval(timer);
		timer = setInterval(() => void poll().catch(() => {}), POLL_MS);
		await poll().catch(() => {});
	});
	pi.on("session_shutdown", async () => {
		clearInterval(timer);
		ctx?.ui.setStatus(STATUS_KEY, undefined);
		ctx?.ui.setStatus(FINISHED_KEY, undefined);
		ctx = undefined;
	});

	pi.registerTool({
		name: "agent_terminal",
		label: "Agent terminal",
		description: [
			"Run long-running or interactive commands in tmux (window agent-<name>); the user can watch with `tmux attach -t <repo>`.",
			"start returns at once. When the process exits (or prints a line matching `notify`) you get a follow-up message with the exit code only (or the matching line); do not poll.",
			"Read output with logs + grep (ERE) and few lines; never dump whole logs. Logs of finished processes stay readable. Silence is not completion: only the exit message is.",
			"stop servers and watchers once no longer needed.",
		].join(" "),
		promptSnippet: "Run long-running or interactive processes in tmux, woken when they exit",
		parameters: Type.Object({
			op: Type.Union(["start", "logs", "send", "keys", "stop", "ls"].map((v) => Type.Literal(v))),
			name: Type.Optional(Type.String({ description: "Process name; window agent-<name>" })),
			command: Type.Optional(Type.String({ description: "start: shell command, run with bash -o pipefail in the cwd" })),
			notify: Type.Optional(Type.String({ description: "start: ERE; a matching output line also wakes you (e.g. servers: 'listening|error')" })),
			text: Type.Optional(Type.String({ description: "send: text typed followed by Enter. keys: space-separated tmux keys, e.g. 'C-c' or 'Up Enter'" })),
			lines: Type.Optional(Type.Number({ description: "logs: max lines (default 40)" })),
			grep: Type.Optional(Type.String({ description: "logs: ERE filter over the whole log, case-insensitive" })),
		}),
		async execute(_id, p, _signal, _onUpdate, c) {
			ctx = c;
			const text = (t: string) => ({ content: [{ type: "text" as const, text: cap(t) || "(no output)" }], details: {} });
			const need = (v: string | undefined, what: string) => {
				if (!v) throw new Error(`${p.op} needs ${what}`);
				return v;
			};
			if (p.op === "ls") {
				const procs = await mine();
				return text(procs.map((x) => `${x.name}\t${x.state === "running" ? "running" : `exited ${x.state}`}\t${x.session}`).join("\n") || "no processes");
			}
			const name = need(p.name, "name");
			if (p.op === "start") {
				const out = await api(["start", name, need(p.command, "command")], c.cwd, { AGENT_PROC_OWNER: owner() });
				if (p.notify) watches.set(name, { pattern: p.notify, seen: new Set() });
				void poll().catch(() => {});
				return text(out);
			}
			const proc = (await mine()).find((x) => x.name === name);
			const env = proc ? { AGENT_PROC_SESSION: proc.session } : {};
			const args: Record<string, string[]> = {
				logs: ["logs", name, String(p.lines ?? 40), ...(p.grep ? [p.grep] : [])],
				send: ["send", name, need(p.text, "text")],
				keys: ["keys", name, ...need(p.text, "text (keys)").split(/\s+/)],
				stop: ["stop", name],
			};
			// a stop is asked for: its exit code arrives in this result, not as a follow-up
			if (p.op === "stop") {
				watches.delete(name);
				await api(["mark", name], c.cwd, env).catch(() => {});
			}
			const out = await api(args[p.op], c.cwd, env);
			if (p.op === "stop") void poll().catch(() => {});
			return text(out || (p.op === "send" || p.op === "keys" ? "sent" : ""));
		},
	});
}
