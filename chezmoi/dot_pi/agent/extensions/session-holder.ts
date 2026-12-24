/**
 * Announces the session this Pi process holds, so gigachad-bot opens it read-only instead of starting a second
 * process on the same session file.
 *
 * - Writes `~/.pi/agent/session-holders/<pid>.json` (`{ pid, start, sessionFile, running }`) while a session is
 *   open; `running` is true from a prompt until Pi is idle again. gigachad-bot may take the session over (ending
 *   this Pi with SIGTERM) only while it is false
 * - Copy of `~/git/gigachad-bot/genai-host/extensions/session-holder.ts`: the marker's format is a contract with
 *   genai-host, change both together
 */
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

/** Pi's agent config dir, resolved like Pi does. */
function agentDir(): string {
  const override = process.env.PI_CODING_AGENT_DIR;
  if (!override) return join(homedir(), ".pi", "agent");
  if (override === "~") return homedir();
  return override.startsWith("~/") ? join(homedir(), override.slice(2)) : resolve(override);
}

/** Kernel start time of `pid` qualified by the boot id, null without `/proc`. */
function processStartIdentity(pid: number): string | null {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    // After the parenthesised command name (it may contain spaces): start time is field 22.
    const start = stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19];
    if (!/^\d+$/.test(start ?? "")) return null;
    const boot = readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim();
    return `linux:${boot}:${start}`;
  } catch {
    return null;
  }
}

export default function (pi: ExtensionAPI) {
  const start = processStartIdentity(process.pid);
  if (start === null) return;
  const dir = join(agentDir(), "session-holders");
  const markerPath = join(dir, `${process.pid}.json`);

  // A marker that cannot be written or removed only costs the detection: it must never break this Pi.
  let heldFile: string | undefined;
  let running = false;

  function writeMarker(): void {
    if (heldFile === undefined) return;
    const sessionFile = heldFile;
    try {
      mkdirSync(dir, { recursive: true });
      const tempPath = join(dir, `.${process.pid}.tmp`);
      writeFileSync(tempPath, `${JSON.stringify({ pid: process.pid, start, sessionFile: resolve(sessionFile), running })}\n`);
      renameSync(tempPath, markerPath);
    } catch {
      // Only the detection is lost
    }
  }

  function removeMarker(): void {
    heldFile = undefined;
    try {
      rmSync(markerPath, { force: true });
    } catch {
      // Only the detection is lost
    }
  }

  pi.on("session_start", (_event, ctx) => {
    const sessionFile = ctx.sessionManager.getSessionFile();
    if (!sessionFile) return removeMarker();
    heldFile = sessionFile;
    writeMarker();
  });
  // `agent_end` is not idle (a retry or a queued message follows it): `agent_settled` is
  pi.on("agent_start", () => {
    running = true;
    writeMarker();
  });
  pi.on("agent_settled", () => {
    running = false;
    writeMarker();
  });
  pi.on("session_shutdown", () => removeMarker());
}
