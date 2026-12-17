// Gona Pest Watch with the real runtime and a scripted model.
import assert from "node:assert/strict";
import test from "node:test";
import { validateNetwork } from "../runtime/kernel.js";
import { dispatchToolCall, runAgent } from "../runtime/runner.js";
import { ScriptedModel } from "./scripted_model.mjs";
import { loadSite, approve, GROUNDING_LINES, CALL_BUDGET } from "./harness.mjs";

const site = await loadSite("http://localhost:8083", "gona_pest_watch");

test("network is valid and grounded, and never asks for personal details", () => {
  assert.deepEqual(validateNetwork(site.network).errors, []);
  const front = site.network.getAgentSpec(site.network.findFrontMan());
  for (const line of GROUNDING_LINES) assert.ok(front.instructions.includes(line), line);
  assert.ok(front.instructions.includes("Never ask for names or phone numbers."));
});

test("the board's assistant finds reports near a town, within the call budget", async (t) => {
  const model = new ScriptedModel([{ tool: "website_reports_near", arguments: { place: "Zaria", problem_id: "fall-armyworm" } }, { text: "Farmers near Zaria reported it." }]);
  const ctx = site.context(await site.registry(), model, approve);
  await runAgent(ctx, ctx.frontMan, "Fall armyworm near Zaria?", null, []);
  const near = model.toolResults(1)[0];
  assert.equal(near.status, "succeeded");
  assert.ok(near.result.reports.length >= 2);
  const sent = model.calls[0];
  const size = sent.messages[0].content.length + JSON.stringify(sent.tools).length;
  t.diagnostic(`pest_watch sends ${size} characters per call`);
  assert.ok(size <= CALL_BUDGET);
});

test("the shared report write is not a page tool; the page adds and removes its own reports", async () => {
  const registry = await site.registry();
  const ctx = site.context(registry, new ScriptedModel([]), approve);
  assert.equal(await site.tool(ctx, "submit_report"), undefined, "submit_report is only shared through the bridge");
  const add = await dispatchToolCall(ctx, await site.tool(ctx, "add_report"), { crop: "tomato", problem_id: "tuta-absoluta", place: "Samaru" }, null, []);
  assert.equal(add.status, "succeeded");
  assert.equal(add.result.ok, true);
  assert.equal((await site.read(registry, "get_watch_state")).my_reports.items.length, 1);
  const bad = await dispatchToolCall(ctx, await site.tool(ctx, "add_report"), { crop: "tomato", problem_id: "fall-armyworm", place: "Samaru" }, null, []);
  assert.equal(bad.result.ok, false);
  const gone = await dispatchToolCall(ctx, await site.tool(ctx, "remove_report"), { id: add.result.reference }, null, []);
  assert.equal(gone.result.ok, true);
});
