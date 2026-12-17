// Gona Farm Desk with the real runtime and a scripted model.
import assert from "node:assert/strict";
import test from "node:test";
import { validateNetwork } from "../runtime/kernel.js";
import { dispatchToolCall, runAgent } from "../runtime/runner.js";
import { ScriptedModel } from "./scripted_model.mjs";
import { loadSite, approve, GROUNDING_LINES, CALL_BUDGET } from "./harness.mjs";

const site = await loadSite("http://localhost:8081", "gona_farm_desk");

test("network is valid, grounded, safe, and calls its two partners", () => {
  assert.deepEqual(validateNetwork(site.network).errors, []);
  assert.equal(site.network.findFrontMan(), "gona_desk");
  const front = site.network.getAgentSpec("gona_desk");
  for (const line of GROUNDING_LINES) assert.ok(front.instructions.includes(line), line);
  assert.ok(front.instructions.includes("Never give chemical doses"));
  assert.ok(front.instructions.includes("call 112"));
  assert.ok(front.instructions.includes("Partner tools ask another site's assistant"));
  assert.ok(front.instructions.includes("always give its link from website_get_desk_state"));
  const remote = front.tools.filter((ref) => site.network.classifyTool(ref).kind === "remote");
  assert.deepEqual(remote, ["http://localhost:8082/tsiro_agro_inputs", "http://localhost:8083/gona_pest_watch"]);
  assert.equal(site.manifest.peer_policy.mode, "closed");
  for (const name of ["crop_doctor", "weather_advisor"]) {
    assert.ok(site.network.getAgentSpec(name).instructions.includes("Never give chemical doses") || name === "weather_advisor");
  }
});

test("each agent gets only its own website tools", async () => {
  const ctx = site.context(await site.registry(), new ScriptedModel([]), approve);
  const doctor = await site.toolNames(ctx, "crop_doctor");
  assert.ok(doctor.includes("website_diagnose_crop_problem") && doctor.includes("website_get_problem_details"));
  assert.ok(!doctor.includes("website_save_to_notebook"));
  const weather = await site.toolNames(ctx, "weather_advisor");
  assert.ok(weather.includes("website_farm_weather") && !weather.includes("website_diagnose_crop_problem"));
});

test("the front agent reads the desk, within the call budget", async (t) => {
  const model = new ScriptedModel([{ tool: "website_get_desk_state" }, { text: "Here is the desk." }]);
  const ctx = site.context(await site.registry(), model, approve);
  const result = await runAgent(ctx, ctx.frontMan, "What can you do?", null, []);
  assert.equal(model.toolResults(1)[0].status, "succeeded");
  assert.match(result.text, /desk/);
  const sent = model.calls[0];
  const size = sent.messages[0].content.length + JSON.stringify(sent.tools).length;
  t.diagnostic(`gona_desk sends ${size} characters per call`);
  assert.ok(size <= CALL_BUDGET, `${size} > ${CALL_BUDGET}`);
});

test("the front agent asks the crop doctor, which diagnoses from the guide", async () => {
  const model = new ScriptedModel([
    { tool: "crop_doctor", arguments: { request: "Maize near Zaria: ragged holes in the leaves and wet sawdust in the funnel." } },
    { tool: "website_diagnose_crop_problem", arguments: { crop: "maize", symptoms: "ragged holes in the leaves and wet sawdust in the funnel" } },
    { text: "Likely fall armyworm (problem_id fall-armyworm). Check the whorl for the upside-down Y." },
    { text: "It sounds like fall armyworm." },
  ]);
  const ctx = site.context(await site.registry(), model, approve);
  const result = await runAgent(ctx, ctx.frontMan, "My maize has ragged holes and sawdust in the funnel, near Zaria.", null, []);
  const diagnosis = model.toolResults(2)[0];
  assert.equal(diagnosis.status, "succeeded");
  assert.equal(diagnosis.result.matches[0].problem_id, "fall-armyworm");
  assert.match(result.text, /fall armyworm/);
  assert.ok(model.toolNames(1).includes("website_diagnose_crop_problem"), "the crop doctor is offered its own tool");
});

test("saving to the notebook changes the page state, and a wrong problem changes nothing", async () => {
  const registry = await site.registry();
  const ctx = site.context(registry, new ScriptedModel([]), approve);
  const entry = await site.tool(ctx, "save_to_notebook");
  const before = (await site.read(registry, "get_desk_state")).notebook.version;
  const ok = await dispatchToolCall(ctx, entry, { crop: "maize", problem_id: "fall-armyworm", place: "Zaria" }, null, []);
  assert.equal(ok.status, "succeeded");
  assert.equal(ok.result.ok, true);
  assert.equal((await site.read(registry, "get_desk_state")).notebook.version, before + 1);
  const bad = await dispatchToolCall(ctx, entry, { crop: "maize", problem_id: "tuta-absoluta" }, null, []);
  assert.equal(bad.result.ok, false);
  assert.equal((await site.read(registry, "get_desk_state")).notebook.version, before + 1);
});

test("the chat asks for a key only when the visitor has none", () => {
  assert.equal(site.AssistantMount.needsKey({ mockLLM: false, publisherFundedLLM: false, byokKey: "" }), true);
  assert.equal(site.AssistantMount.needsKey({ mockLLM: false, publisherFundedLLM: false, byokKey: "sk-visitor-0000" }), false);
});
