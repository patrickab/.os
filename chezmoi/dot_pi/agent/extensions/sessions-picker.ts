/**
 * `pi --sessions` and `/sessions`: full-screen session picker with a rendered, scrollable transcript preview.
 *
 * - Left column: one line of projects (session working folders, most recently active first, "All" in front),
 *   switched with ←/→, and below it the sessions of the selected project, moved through with ↑/↓.
 * - Right column: the selected session's active branch, drawn with pi's own message components
 *   (`AssistantMessageComponent`, `ToolExecutionComponent`, ...). Starts at the end; mouse wheel and PgUp/PgDn
 *   scroll it, older entries render in chunks as you scroll up. These components are exported but undocumented,
 *   so a pi update can change their constructors.
 * - Typing filters sessions (name, first message, folder, message text); Backspace edits; Esc clears the
 *   filter, then closes; Ctrl+C closes. Enter resumes through `ctx.switchSession`.
 * - `--sessions` opens the picker at startup and quits pi when it closes without a pick, like `pi -r`.
 *   `~/.bashrc_appendix` maps `pi -r` / `pi --resume` to it.
 *
 * Session list and cache:
 * - Every open lists `<agent dir>/sessions/<project>/*.jsonl` (the files pi's own picker lists) and stats them,
 *   so new and deleted sessions always show up. Only parsing is cached.
 * - `<agent dir>/sessions-picker-cache.json` keeps, per file path, size and mtime plus what the list shows
 *   (`readSession`). A file whose size or mtime changed is parsed again. Pi only appends to session files.
 * - The cached list shows at once; changed files are parsed in the background and the list updates.
 * - `readSession` mirrors pi's `buildSessionInfo` (not exported). Bump `CACHE_VERSION` when its output changes.
 */
import { existsSync } from "node:fs";
import { readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import {
	AssistantMessageComponent,
	BashExecutionComponent,
	BranchSummaryMessageComponent,
	CompactionSummaryMessageComponent,
	createBashToolDefinition,
	createEditToolDefinition,
	createFindToolDefinition,
	createGrepToolDefinition,
	createLsToolDefinition,
	createReadToolDefinition,
	createWriteToolDefinition,
	getAgentDir,
	getMarkdownTheme,
	SessionManager,
	sessionEntryToContextMessages,
	ToolExecutionComponent,
	UserMessageComponent,
	type ExtensionAPI,
	type ExtensionCommandContext,
} from "@earendil-works/pi-coding-agent";
import { Container, matchesKey, Spacer, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

const CACHE_VERSION = 1;
/** Branch entries rendered per preview chunk; scrolling past the rendered part adds another chunk. */
const PREVIEW_CHUNK = 40;
const PREVIEW_DEBOUNCE_MS = 60;
const PARSE_CONCURRENCY = 8;
const HOME = homedir();

type SessionInfo = {
	path: string;
	id: string;
	cwd: string;
	name: string | undefined;
	modified: number;
	messageCount: number;
	firstMessage: string;
	allMessagesText: string;
};
type CacheEntry = { size: number; mtimeMs: number; info: SessionInfo | null };
type Cache = { version: number; files: Record<string, CacheEntry> };
type Project = { cwd: string | null; label: string; count: number };
type Preview = { path: string; cwd: string; branch: any[]; shown: number; width: number; lines: string[]; scroll: number };

const TOOL_DEFINITIONS: Record<string, (cwd: string) => unknown> = {
	read: createReadToolDefinition,
	bash: createBashToolDefinition,
	edit: createEditToolDefinition,
	write: createWriteToolDefinition,
	grep: createGrepToolDefinition,
	find: createFindToolDefinition,
	ls: createLsToolDefinition,
};

function cachePath(): string {
	return join(getAgentDir(), "sessions-picker-cache.json");
}

/** A missing, unreadable or outdated cache starts empty: every session file is then parsed once. */
async function loadCache(): Promise<Cache> {
	const empty: Cache = { version: CACHE_VERSION, files: {} };
	const raw = await readFile(cachePath(), "utf8").catch(() => undefined);
	if (raw === undefined) return empty;
	try {
		const cache = JSON.parse(raw);
		return cache?.version === CACHE_VERSION && cache.files ? cache : empty;
	} catch {
		return empty; // torn or hand-edited file: rebuilt and overwritten by this load
	}
}

/** Atomic write, so a second pi saving at the same time never leaves a torn file. */
async function saveCache(cache: Cache): Promise<void> {
	const tmp = `${cachePath()}.${process.pid}.tmp`;
	await writeFile(tmp, JSON.stringify(cache));
	await rename(tmp, cachePath());
}

function messageText(message: any): string {
	if (typeof message.content === "string") return message.content;
	return message.content.filter((block: any) => block.type === "text").map((block: any) => block.text).join(" ");
}

/** What the list shows for one session file, the same values pi's `buildSessionInfo` computes; null if not a session. */
async function readSession(path: string, mtimeMs: number): Promise<SessionInfo | null> {
	let header: any = null;
	let name: string | undefined;
	let messageCount = 0;
	let firstMessage = "";
	let lastActivity: number | undefined;
	const texts: string[] = [];
	for (const line of (await readFile(path, "utf8")).split("\n")) {
		if (!line.trim()) continue;
		let entry: any;
		try {
			entry = JSON.parse(line);
		} catch {
			continue;
		}
		if (!header) {
			if (entry.type !== "session") return null;
			header = entry;
			continue;
		}
		if (entry.type === "session_info") name = entry.name?.trim() || undefined;
		if (entry.type !== "message") continue;
		messageCount++;
		const message = entry.message;
		if (typeof message?.role !== "string" || !("content" in message)) continue;
		if (message.role !== "user" && message.role !== "assistant") continue;
		const time = typeof message.timestamp === "number" ? message.timestamp : new Date(entry.timestamp).getTime();
		if (!Number.isNaN(time)) lastActivity = Math.max(lastActivity ?? 0, time);
		const text = messageText(message);
		if (!text) continue;
		texts.push(text);
		if (!firstMessage && message.role === "user") firstMessage = text;
	}
	if (!header) return null;
	const headerTime = new Date(header.timestamp).getTime();
	return {
		path,
		id: header.id,
		cwd: typeof header.cwd === "string" ? header.cwd : "",
		name,
		modified: lastActivity && lastActivity > 0 ? lastActivity : Number.isNaN(headerTime) ? mtimeMs : headerTime,
		messageCount,
		firstMessage: firstMessage || "(no messages)",
		allMessagesText: texts.join(" "),
	};
}

/** Current session files with size and mtime: one directory level below the sessions dir, like pi's `listAll`. */
async function listSessionFiles(): Promise<Map<string, { size: number; mtimeMs: number }>> {
	const root = join(getAgentDir(), "sessions");
	const files = new Map<string, { size: number; mtimeMs: number }>();
	const dirs = await readdir(root, { withFileTypes: true }).catch(() => []);
	await Promise.all(
		dirs
			.filter((dir) => dir.isDirectory() || dir.isSymbolicLink())
			.map(async (dir) => {
				const names = await readdir(join(root, dir.name)).catch(() => [] as string[]);
				await Promise.all(
					names
						.filter((name) => name.endsWith(".jsonl"))
						.map(async (name) => {
							const path = join(root, dir.name, name);
							const stats = await stat(path).catch(() => undefined);
							if (stats) files.set(path, { size: stats.size, mtimeMs: stats.mtimeMs });
						}),
				);
			}),
	);
	return files;
}

function sortedInfos(cache: Cache): SessionInfo[] {
	return Object.values(cache.files)
		.flatMap((entry) => (entry.info ? [entry.info] : []))
		.sort((a, b) => b.modified - a.modified);
}

function pad(text: string, width: number): string {
	const clipped = truncateToWidth(text, width, "…");
	return clipped + " ".repeat(Math.max(0, width - visibleWidth(clipped)));
}

function ago(time: number): string {
	const minutes = Math.floor((Date.now() - time) / 60_000);
	if (minutes < 1) return "now";
	if (minutes < 60) return `${minutes}m`;
	if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h`;
	if (minutes < 60 * 24 * 14) return `${Math.floor(minutes / 1440)}d`;
	return `${Math.floor(minutes / 10080)}w`;
}

function title(session: SessionInfo): string {
	return (session.name ?? session.firstMessage).replace(/\s+/g, " ").trim();
}

/** The checkout a session belongs to: a worktree `<home>/worktrees/<repo>/<name>` belongs to `<home>/<repo>` where that exists. */
const homes = new Map<string, string>();
function homeOf(cwd: string): string {
	let home = homes.get(cwd);
	if (home === undefined) {
		const match = /^(.*)\/worktrees\/([^/]+)\/[^/]+/.exec(cwd);
		const checkout = match && join(match[1], match[2]);
		home = checkout && existsSync(checkout) ? checkout : cwd;
		homes.set(cwd, home);
	}
	return home;
}

/** Projects by most recent activity; a folder name shared by two projects gets its parent prefixed. */
function projectsOf(sessions: SessionInfo[]): Project[] {
	const counts = new Map<string, number>();
	for (const session of sessions) counts.set(homeOf(session.cwd), (counts.get(homeOf(session.cwd)) ?? 0) + 1); // sorted newest first
	const names = new Map<string, number>();
	for (const cwd of counts.keys()) names.set(basename(cwd), (names.get(basename(cwd)) ?? 0) + 1);
	const label = (cwd: string) => {
		if (!cwd) return "(unknown)";
		if (cwd === HOME) return "~";
		const parts = cwd.split("/").filter(Boolean);
		return (names.get(basename(cwd)) ?? 0) > 1 ? parts.slice(-2).join("/") : (parts.at(-1) ?? "/");
	};
	return [
		{ cwd: null, label: "All", count: sessions.length },
		...[...counts].map(([cwd, count]) => ({ cwd, label: label(cwd), count })),
	];
}

/** Renders branch entries the way pi draws a resumed session. */
function renderEntries(entries: any[], cwd: string, width: number, tui: unknown): string[] {
	const markdown = getMarkdownTheme();
	const root = new Container();
	const pendingTools = new Map<string, any>();
	for (const entry of entries) {
		for (const message of sessionEntryToContextMessages(entry) as any[]) {
			switch (message.role) {
				case "user": {
					const blocks = typeof message.content === "string" ? [{ type: "text", text: message.content }] : message.content;
					const text = blocks.filter((block: any) => block.type === "text").map((block: any) => block.text).join("");
					if (!text) break;
					root.addChild(new Spacer(1));
					root.addChild(new UserMessageComponent(text, markdown));
					break;
				}
				case "assistant": {
					root.addChild(new AssistantMessageComponent(message, false, markdown));
					for (const content of message.content) {
						if (content.type !== "toolCall") continue;
						const definition = TOOL_DEFINITIONS[content.name]?.(cwd);
						const component = new ToolExecutionComponent(content.name, content.id, content.arguments, { showImages: false }, definition as any, tui as any, cwd);
						if (message.stopReason === "aborted" || message.stopReason === "error") {
							const text = message.stopReason === "aborted" ? "Operation aborted" : message.errorMessage || "Error";
							component.updateResult({ content: [{ type: "text", text }], isError: true } as any);
						} else pendingTools.set(content.id, component);
						root.addChild(component);
					}
					break;
				}
				case "toolResult":
					pendingTools.get(message.toolCallId)?.updateResult(message);
					pendingTools.delete(message.toolCallId);
					break;
				case "bashExecution": {
					const component = new BashExecutionComponent(message.command, tui as any, message.excludeFromContext);
					if (message.output) component.appendOutput(message.output);
					component.setComplete(message.exitCode, message.cancelled, message.truncated ? ({ truncated: true } as any) : undefined, message.fullOutputPath, message.fullOutputError);
					root.addChild(component);
					break;
				}
				case "compactionSummary":
					root.addChild(new Spacer(1));
					root.addChild(new CompactionSummaryMessageComponent(message, markdown));
					break;
				case "branchSummary":
					root.addChild(new Spacer(1));
					root.addChild(new BranchSummaryMessageComponent(message, markdown));
					break;
			}
		}
	}
	return root.render(width);
}

class SessionsPicker {
	private sessions: SessionInfo[] = [];
	private projects: Project[] = [{ cwd: null, label: "All", count: 0 }];
	private project = 0;
	private cursor = 0;
	private query = "";
	private status = "Loading sessions…";
	private refreshing = true;
	private closed = false;
	/** Until the user switches project, every list update selects the folder pi started in. */
	private projectPicked = false;
	private leftWidth = 0;
	private bodyHeight = 1;
	private previewPath: string | undefined;
	private previewTimer: ReturnType<typeof setTimeout> | undefined;
	private preview: Preview | undefined;

	constructor(
		private tui: any,
		private theme: any,
		private done: (path: string | null) => void,
		private startCwd: string,
		private currentPath: string | undefined,
	) {
		this.load().catch((error: unknown) => {
			this.status = `Failed to list sessions: ${error instanceof Error ? error.message : String(error)}`;
			this.refreshing = false;
			this.tui.requestRender();
		});
	}

	/** Shows the cached list at once, then parses new and changed files and drops deleted ones. */
	private async load(): Promise<void> {
		const [cache, files] = await Promise.all([loadCache(), listSessionFiles()]);
		let changed = false;
		for (const path of Object.keys(cache.files)) {
			if (files.has(path)) continue;
			delete cache.files[path];
			changed = true;
		}
		const stale = [...files].filter(([path, file]) => {
			const cached = cache.files[path];
			return !cached || cached.size !== file.size || cached.mtimeMs !== file.mtimeMs;
		});
		this.setSessions(sortedInfos(cache), stale.length > 0);
		let next = 0;
		let done = 0;
		const worker = async () => {
			while (next < stale.length && !this.closed) {
				const [path, file] = stale[next++];
				const info = await readSession(path, file.mtimeMs).catch(() => null);
				cache.files[path] = { size: file.size, mtimeMs: file.mtimeMs, info };
				changed = true;
				this.status = `Reading ${++done}/${stale.length} changed sessions…`;
				this.tui.requestRender();
			}
		};
		await Promise.all(Array.from({ length: PARSE_CONCURRENCY }, worker));
		if (changed) await saveCache(cache);
		if (!this.closed) this.setSessions(sortedInfos(cache), false);
	}

	/** Replaces the list, keeping the selected project and session where they still exist. */
	private setSessions(sessions: SessionInfo[], refreshing: boolean): void {
		const first = this.sessions.length === 0 && this.status.startsWith("Loading");
		const projectCwd = this.projectPicked ? this.projects[this.project]?.cwd : homeOf(this.startCwd);
		const selected = this.visible()[this.cursor]?.path;
		this.sessions = sessions;
		this.projects = projectsOf(sessions);
		this.project = Math.max(0, this.projects.findIndex((p) => p.cwd === projectCwd));
		this.cursor = Math.max(0, this.visible().findIndex((s) => s.path === selected));
		this.refreshing = refreshing;
		if (!refreshing) this.status = "";
		else if (first && sessions.length === 0) this.status = "Reading sessions…";
		this.selectionChanged();
	}

	private visible(): SessionInfo[] {
		const cwd = this.projects[this.project]?.cwd ?? null;
		const query = this.query.toLowerCase();
		return this.sessions.filter(
			(s) =>
				(cwd === null || homeOf(s.cwd) === cwd) &&
				(!query || `${s.name ?? ""} ${s.firstMessage} ${s.cwd} ${s.allMessagesText}`.toLowerCase().includes(query)),
		);
	}

	private selectionChanged(): void {
		clearTimeout(this.previewTimer);
		const path = this.visible()[this.cursor]?.path;
		if (path !== this.previewPath) {
			this.previewTimer = setTimeout(() => {
				this.previewPath = path;
				this.tui.requestRender();
			}, PREVIEW_DEBOUNCE_MS);
		}
		this.tui.requestRender();
	}

	private moveCursor(step: number): void {
		this.cursor = Math.max(0, Math.min(this.visible().length - 1, this.cursor + step));
		this.selectionChanged();
	}

	private scrollPreview(lines: number): void {
		if (!this.preview) return;
		this.preview.scroll = Math.max(0, this.preview.scroll + lines);
		this.tui.requestRender();
	}

	handleInput(data: string): void {
		const page = Math.max(1, this.bodyHeight - 2);
		if (matchesKey(data, "ctrl+c")) return this.close(null);
		if (matchesKey(data, "escape")) {
			if (!this.query) return this.close(null);
			this.query = "";
			this.cursor = 0;
		} else if (matchesKey(data, "enter")) {
			const path = this.visible()[this.cursor]?.path;
			if (path) return this.close(path);
			return;
		} else if (matchesKey(data, "left") || matchesKey(data, "right")) {
			const step = matchesKey(data, "left") ? -1 : 1;
			this.project = (this.project + step + this.projects.length) % this.projects.length;
			this.projectPicked = true;
			this.cursor = 0;
		} else if (matchesKey(data, "up")) return this.moveCursor(-1);
		else if (matchesKey(data, "down")) return this.moveCursor(1);
		else if (matchesKey(data, "pageUp")) return this.scrollPreview(page);
		else if (matchesKey(data, "pageDown")) return this.scrollPreview(-page);
		else if (matchesKey(data, "backspace")) {
			this.query = this.query.slice(0, -1);
			this.cursor = 0;
		} else if (data.length === 1 && data >= " " && data !== "\x7f") {
			this.query += data;
			this.cursor = 0;
		} else return;
		this.selectionChanged();
	}

	/** Wheel over the list moves the selection; over the transcript it scrolls (negative delta = up). */
	handleMouse(event: any): { handled: boolean } | undefined {
		if (event.type !== "wheel" || !event.wheelDelta) return undefined;
		if (event.x < this.leftWidth) this.moveCursor(Math.sign(event.wheelDelta));
		else this.scrollPreview(-event.wheelDelta);
		return { handled: true };
	}

	private close(path: string | null): void {
		this.closed = true;
		clearTimeout(this.previewTimer);
		this.done(path);
	}

	invalidate(): void {
		this.preview = undefined;
	}

	render(width: number): string[] {
		const { theme } = this;
		const height = Math.max(5, this.tui.terminal.rows);
		this.leftWidth = Math.max(30, Math.min(70, Math.floor(width * 0.38)));
		const rightWidth = Math.max(10, width - this.leftWidth - 3);
		const left = this.renderLeft(this.leftWidth, height - 1);
		const right = this.renderPreview(rightWidth, height - 1);
		const divider = theme.fg("borderMuted", "│");
		const lines = left.map((line, i) => `${pad(line, this.leftWidth)} ${divider} ${pad(right[i] ?? "", rightWidth)}`);
		const hint = `←/→ project · ↑/↓ session · wheel/PgUp/PgDn scroll · ⏎ resume · type to search · esc ${this.query ? "clear" : "close"}`;
		lines.push(theme.fg("dim", pad(hint, width)));
		return lines;
	}

	private renderProjectBar(width: number): string {
		const { theme } = this;
		const items = this.projects.map((p, i) => {
			const text = `${p.label} ${p.count}`;
			const styled = i === this.project ? theme.fg("accent", theme.bold(`[${p.label}`) + ` ${p.count}]`) : theme.fg("muted", ` ${text} `);
			return { styled, width: visibleWidth(text) + 2 };
		});
		// Scroll so the selected project stays on screen, with "‹"/"›" when projects are cut off.
		let start = 0;
		const fits = (from: number) => items.slice(from, this.project + 1).reduce((sum, item) => sum + item.width, 0) <= width - 2;
		while (start < this.project && !fits(start)) start++;
		let used = start > 0 ? 1 : 0;
		let line = start > 0 ? theme.fg("dim", "‹") : "";
		let end = start;
		while (end < items.length && used + items[end].width <= width - (end < items.length - 1 ? 1 : 0)) {
			line += items[end].styled;
			used += items[end].width;
			end++;
		}
		if (end < items.length) line += theme.fg("dim", "›");
		return line;
	}

	private renderLeft(width: number, height: number): string[] {
		const { theme } = this;
		const search = this.query ? theme.fg("text", `  / ${this.query}`) : theme.fg("dim", "  type to search");
		const lines = [theme.fg("accent", theme.bold("Sessions")) + search + (this.refreshing ? theme.fg("dim", "  ↻") : ""), this.renderProjectBar(width), ""];
		const sessions = this.visible();
		if (this.status) lines.push(theme.fg("muted", this.status));
		else if (sessions.length === 0) lines.push(theme.fg("muted", this.query ? "No matching sessions" : "No sessions"));
		const rows = height - lines.length;
		this.cursor = Math.min(this.cursor, Math.max(0, sessions.length - 1));
		const start = Math.max(0, Math.min(this.cursor - Math.floor(rows / 2), sessions.length - rows));
		for (const [offset, session] of sessions.slice(start, start + rows).entries()) {
			const selected = start + offset === this.cursor;
			const time = ago(session.modified);
			const marker = session.path === this.currentPath ? "●" : selected ? "›" : " ";
			const label = pad(`${marker} ${title(session)}`, width - time.length - 1);
			lines.push(selected ? theme.fg("accent", theme.bold(label)) + " " + theme.fg("accent", time) : theme.fg("text", label) + " " + theme.fg("dim", time));
		}
		while (lines.length < height) lines.push("");
		return lines;
	}

	/** Header plus the visible slice of the transcript; renders older chunks when the scroll reaches them. */
	private renderPreview(width: number, height: number): string[] {
		const { theme } = this;
		const session = this.sessions.find((s) => s.path === this.previewPath);
		if (!session || this.visible()[this.cursor]?.path !== session.path) return [];
		const header = [
			theme.fg("accent", theme.bold(truncateToWidth(title(session), width, "…"))),
			theme.fg("muted", truncateToWidth(`${homeOf(session.cwd).replace(HOME, "~")} · ${session.messageCount} messages · ${new Date(session.modified).toLocaleString()}`, width, "…")),
			theme.fg("borderMuted", "─".repeat(width)),
		];
		this.bodyHeight = Math.max(1, height - header.length);
		try {
			let preview = this.preview;
			if (preview?.path !== session.path) {
				const manager = SessionManager.open(session.path);
				const branch = manager.getBranch();
				preview = { path: session.path, cwd: manager.getCwd(), branch, shown: Math.min(PREVIEW_CHUNK, branch.length), width: -1, lines: [], scroll: 0 };
				this.preview = preview;
			}
			const rerender = () => {
				preview.lines = renderEntries(preview.branch.slice(-preview.shown), preview.cwd, width, this.tui);
				preview.width = width;
			};
			if (preview.width !== width) rerender();
			while (preview.scroll + this.bodyHeight > preview.lines.length && preview.shown < preview.branch.length) {
				preview.shown = Math.min(preview.branch.length, preview.shown + PREVIEW_CHUNK);
				rerender();
			}
			preview.scroll = Math.min(preview.scroll, Math.max(0, preview.lines.length - this.bodyHeight));
			const end = preview.lines.length - preview.scroll;
			return [...header, ...preview.lines.slice(Math.max(0, end - this.bodyHeight), end)];
		} catch (error) {
			return [...header, theme.fg("error", `Preview failed: ${error instanceof Error ? error.message : String(error)}`)];
		}
	}
}

export default function (pi: ExtensionAPI) {
	pi.registerFlag("sessions", {
		description: "Open the session picker with transcript preview (pi -r maps here)",
		type: "boolean",
		default: false,
	});

	async function openPicker(ctx: ExtensionCommandContext, quitOnCancel: boolean): Promise<void> {
		if (ctx.mode !== "tui") {
			ctx.ui.notify("/sessions requires interactive mode", "error");
			return;
		}
		const current = ctx.sessionManager.getSessionFile();
		const path = await ctx.ui.custom<string | null>(
			(tui: any, theme: any, _keybindings: any, done: (value: string | null) => void) => new SessionsPicker(tui, theme, done, ctx.cwd, current),
			{ overlay: true, overlayOptions: { anchor: "top-left", width: "100%", maxHeight: "100%", margin: 0 } },
		);
		if (!path) {
			if (quitOnCancel) ctx.shutdown();
			return;
		}
		if (path === current) return;
		await ctx.switchSession(path);
	}

	pi.registerCommand("sessions", {
		description: "Pick a session to resume, with projects and a transcript preview",
		handler: async (args, ctx) => openPicker(ctx, args.trim() === "--startup"),
	});

	pi.on("session_start", (event, ctx) => {
		if (event.reason !== "startup" || !pi.getFlag("sessions") || ctx.mode !== "tui") return;
		setTimeout(() => pi.sendUserMessage("/sessions --startup", { expandPromptTemplates: true }), 0);
	});
}
