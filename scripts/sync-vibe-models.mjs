#!/usr/bin/env node
// Sync the Mistral Vibe plan's model catalog into Pi.
// Consumes: ~/.pi/agent/auth.json (`mistral` api_key), GET api.mistral.ai/v1/model-catalog?surface=vibe-code
// Provides: ~/.pi/agent/models.json `providers.mistral.models` (plan models, with metadata)
//           ~/.pi/agent/vibe-plan-models.json (id allowlist read by gigachad-bot's gateway)
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
const dir = `${homedir()}/.pi/agent`;
const key = JSON.parse(readFileSync(`${dir}/auth.json`, "utf8")).mistral?.key;
if (!key) throw new Error("no mistral key in auth.json");
const H = { authorization: `Bearer ${key}`, "content-type": "application/json" };
const cat = await (await fetch("https://api.mistral.ai/v1/model-catalog?surface=vibe-code", { headers: H })).json();
const models = [];
for (const m of cat.models) {
  const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST", headers: H,
    body: JSON.stringify({ model: m.id, max_tokens: 1, messages: [{ role: "user", content: "hi" }], metadata: { call_source: "vibe_code" } }),
  });
  console.log(m.id, r.status);
  if (!r.ok) continue;
  // Pi's `prompt_mode` is rejected (400 code 3051), but `reasoning_effort` works: probe which values each model accepts
  // and hand Pi the ladder as `thinkingLevelMap` (Pi then sends `reasoning_effort`; `null` hides a level).
  const accepted = [];
  for (const effort of ["none", "low", "medium", "high", "xhigh", "max"]) {
    const probe = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST", headers: H,
      body: JSON.stringify({ model: m.id, max_tokens: 1, reasoning_effort: effort, messages: [{ role: "user", content: "hi" }], metadata: { call_source: "vibe_code" } }),
    });
    if (probe.ok) accepted.push(effort);
  }
  const thinkingLevelMap = {
    off: accepted.includes("none") ? "none" : null,
    minimal: null,
    ...Object.fromEntries(["low", "medium", "high", "xhigh", "max"].map((l) => [l, accepted.includes(l) ? l : null])),
  };
  console.log(m.id, "efforts", accepted.join(","));
  models.push({
    id: m.id, name: m.label,
    reasoning: accepted.length > 0,
    ...(accepted.length > 0 && { thinkingLevelMap }),
    input: m.capabilities?.vision ? ["text", "image"] : ["text"],
    contextWindow: m.max_context_length,
    maxTokens: Math.min(m.max_context_length, 131072),
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  });
}
const cfgPath = `${dir}/models.json`;
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
cfg.providers.mistral = { ...cfg.providers.mistral, models };
writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
writeFileSync(`${dir}/vibe-plan-models.json`, JSON.stringify(models.map((m) => m.id)));
console.log(`wrote ${models.length} models`);
