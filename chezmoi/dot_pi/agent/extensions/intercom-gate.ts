/**
 * Gate the `intercom` tool behind the `pi-intercom` skill (same behavior as the
 * factory tool's skill gate in agent-factory):
 *
 * - session_start: drop `intercom` from the active tools, so it costs no prompt
 *   space and cannot be called
 * - the user typing `/skill:pi-intercom`: re-add it for the rest of the session
 *   (one prompt patch / cache rebuild on that turn, then stable)
 *
 * Nothing auto-enables the tool; `/reload` and new sessions hide it again.
 * `pi.setActiveTools` is used instead of re-registering so the package's own
 * tool definition (pi-intercom) stays untouched across package updates.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const TOOL = "intercom";
const SKILL_TRIGGER = /^\/skill:pi-intercom(\s|$)/;

export default function intercomGate(pi: ExtensionAPI): void {
  pi.on("session_start", () => {
    const active = pi.getActiveTools();
    if (active.includes(TOOL)) {
      pi.setActiveTools(active.filter((t) => t !== TOOL));
    }
  });

  pi.on("input", (event) => {
    if (!SKILL_TRIGGER.test(event.text)) return;
    const active = pi.getActiveTools();
    if (!active.includes(TOOL)) {
      pi.setActiveTools([...active, TOOL]);
    }
  });
}
