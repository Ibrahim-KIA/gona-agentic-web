// Tsiro Agro Inputs with the real runtime and a scripted model.
import assert from "node:assert/strict";
import test from "node:test";
import { validateNetwork } from "../runtime/kernel.js";
import { dispatchToolCall, runAgent } from "../runtime/runner.js";
import { ScriptedModel } from "./scripted_model.mjs";
import { loadSite, approve, decline, GROUNDING_LINES, CALL_BUDGET } from "./harness.mjs";

const site = await loadSite("http://localhost:8082", "tsiro_agro_inputs");

test("network is valid and grounded, and calls no partner", () => {
  assert.deepEqual(validateNetwork(site.network).errors, []);
  const front = site.network.getAgentSpec(site.network.findFrontMan());
  for (const line of GROUNDING_LINES) assert.ok(front.instructions.includes(line), line);
  assert.ok(front.instructions.includes("advise doses"));
  assert.ok(!front.instructions.includes("Partner tools ask another site's assistant"));
});

test("the shop's assistant searches the stock, within the call budget", async (t) => {
  const model = new ScriptedModel([{ tool: "website_find_inputs", arguments: { need: "fall armyworm on maize" } }, { text: "Bt biopesticide is in stock." }]);
  const ctx = site.context(await site.registry(), model, approve);
  await runAgent(ctx, ctx.frontMan, "What do you have for armyworm?", null, []);
  const found = model.toolResults(1)[0];
  assert.equal(found.status, "succeeded");
  assert.equal(found.result.results[0].product_id, "bt-biopesticide");
  const sent = model.calls[0];
  const size = sent.messages[0].content.length + JSON.stringify(sent.tools).length;
  t.diagnostic(`tsiro_shop sends ${size} characters per call`);
  assert.ok(size <= CALL_BUDGET);
});

test("a reservation is hidden without confirmation, and declining changes nothing", async () => {
  const registry = await site.registry();
  assert.equal(await site.tool(site.context(registry, new ScriptedModel([]), undefined), "reserve_for_pickup"), undefined);
  const ctx = site.context(registry, new ScriptedModel([]), decline);
  const entry = await site.tool(ctx, "reserve_for_pickup");
  const before = await site.read(registry, "get_shop_state");
  const args = { product_id: "neem-oil-1l", quantity: 2, pickup_day: before.pickup_days[1].date, first_name: "Musa" };
  const receipt = await dispatchToolCall(ctx, entry, args, null, []);
  assert.equal(receipt.status, "cancelled");
  assert.deepEqual(await site.read(registry, "get_shop_state"), before);
});

test("the shop's own dialog refuses what the shop would refuse", async () => {
  const state = await site.read(await site.registry(), "get_shop_state");
  const content = site.AssistantMount.dialogContent({ action: "reserve_for_pickup", origin: site.base, effect: "irreversible", arguments: { product_id: "knapsack-sprayer-16l", quantity: 15, pickup_day: state.pickup_days[0].date, first_name: "Musa" } });
  assert.match(content.refusal, /Only 8/);
  assert.equal(content.confirm, "Reserve it");
});

test("an unknown product id is refused before anything runs", async () => {
  const registry = await site.registry();
  const ctx = site.context(registry, new ScriptedModel([]), approve);
  const entry = await site.tool(ctx, "get_product");
  await assert.rejects(dispatchToolCall(ctx, entry, { product_id: "magic-spray" }, null, []), /Invalid arguments/);
});

test("an approved reservation holds stock, and cancelling frees it", async () => {
  const registry = await site.registry();
  const ctx = site.context(registry, new ScriptedModel([]), approve);
  const before = await site.read(registry, "get_shop_state");
  const stock = before.products.find((p) => p.product_id === "hermetic-bag-100kg").in_stock;
  const receipt = await dispatchToolCall(ctx, await site.tool(ctx, "reserve_for_pickup"), { product_id: "hermetic-bag-100kg", quantity: 4, pickup_day: before.pickup_days[1].date, first_name: "Aisha" }, null, []);
  assert.equal(receipt.status, "succeeded");
  assert.equal(receipt.result.total, "₦14,000");
  const held = await site.read(registry, "get_shop_state");
  assert.equal(held.products.find((p) => p.product_id === "hermetic-bag-100kg").in_stock, stock - 4);
  const cancel = await dispatchToolCall(ctx, await site.tool(ctx, "cancel_pickup"), { code: receipt.result.code }, null, []);
  assert.equal(cancel.result.ok, true);
  assert.equal((await site.read(registry, "get_shop_state")).products.find((p) => p.product_id === "hermetic-bag-100kg").in_stock, stock);
});
