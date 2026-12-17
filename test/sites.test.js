// Checks that each site's network, manifest, page actions and shared bridge agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { root, SITES, json, registry } from "./helpers.js";
import { checkSchema } from "../farm-desk/runtime/actions.js";

for (const site of SITES) {
  test(`${site.dir}: network file, manifest and actions agree`, async () => {
    const manifest = json(`${site.dir}/agent-manifest.json`);
    const network = json(`${site.dir}/${site.network}.network.json`);
    assert.equal(manifest.networks[0].name, site.network);
    assert.equal(network.llm_config.model_name, "alibaba/qwen3.8-flash");
    const front = network.tools.find((t) => t.name === manifest.networks[0].front_man);
    assert.ok(front, "front agent exists");
    const toolboxes = network.tools.filter((t) => t.toolbox).map((t) => t.name.slice(8)).sort();
    assert.deepEqual(toolboxes, [...manifest.actions.agentTools].sort());
    for (const f of ["bridge/action-bridge.html", "bridge/agent-manifest.json", "agent-mcp.json", ".well-known/nsdeploy.json", ".well-known/nsdeploy-agent.json", "links.json", "runtime/action-bridge.js", "favicon.svg"]) {
      assert.ok(existsSync(`${root}${site.dir}/${f}`), `${f} exists`);
    }
    const { SiteActions } = await import(`${root}${site.dir}/site-actions.js`);
    const page = SiteActions.definitions();
    const bridge = registry();
    (await import(`${root}${site.dir}/bridge/bridge-actions.js`)).registerActions(bridge);
    const all = new Set([...page.map((d) => d.name), ...bridge.list.map((d) => d.name)]);
    for (const name of manifest.actions.agentTools) assert.ok(all.has(name), `${name} is registered`);
    for (const def of [...page, ...bridge.list]) {
      assert.match(def.effect, /^(read|write|irreversible)$/, def.name);
      assert.equal(def.inputSchema.type, "object", def.name);
      assert.equal(typeof def.execute, "function", def.name);
      assert.ok(def.description.length > 40, def.name);
      checkSchema(def.inputSchema);
    }
    for (const def of bridge.list) {
      assert.equal(def.availability, "bridge", def.name);
      if (def.effect === "read") assert.deepEqual(def.callerOrigins, ["*"], def.name);
      else {
        assert.ok(def.confirmsInWindow, `${def.name} confirms in its own window`);
        assert.ok(def.callerOrigins.length && !def.callerOrigins.includes("*"), `${def.name} names exact callers`);
      }
    }
  });
}

test("farm desk calls exactly its two partners, with labels and allowed origins", () => {
  const network = json("farm-desk/gona_farm_desk.network.json");
  const manifest = json("farm-desk/agent-manifest.json");
  const partners = network.tools[0].tools.filter((t) => t.startsWith("http"));
  assert.deepEqual(partners, ["http://localhost:8082/tsiro_agro_inputs", "http://localhost:8083/gona_pest_watch"]);
  for (const p of partners) {
    assert.ok(network.link_labels[p]);
    assert.ok(manifest.allowed_peers.includes(new URL(p).origin));
  }
  assert.equal(manifest.peer_policy.mode, "closed");
});

test("the pest watch lets only the farm desk open its report window", async () => {
  const { CONFIG } = await import(`${root}pest-watch/config.js`);
  const { CONFIG: farm } = await import(`${root}farm-desk/config.js`);
  assert.deepEqual(CONFIG.reportCallers, ["http://localhost:8081"]);
  assert.equal(new URL(farm.pestWatchUrl).port, "8083");
});

test("shared reads show only public facts, never a visitor's own records", async () => {
  const agro = registry();
  (await import(`${root}agro-inputs/bridge/bridge-actions.js`)).registerActions(agro);
  const shop = await agro.byName("get_shop_state").execute({});
  assert.equal(shop.my_reservations, undefined);
  assert.ok(shop.products.length > 10 && shop.page_link.startsWith("http"));
  const pest = registry();
  (await import(`${root}pest-watch/bridge/bridge-actions.js`)).registerActions(pest);
  const watch = await pest.byName("get_watch_state").execute({});
  assert.equal(watch.my_reports, undefined);
  assert.ok(watch.latest_reports.every((r) => r.source === "demo"));
  const farm = registry();
  (await import(`${root}farm-desk/bridge/bridge-actions.js`)).registerActions(farm);
  assert.deepEqual(farm.list.map((d) => d.name).sort(), ["diagnose_crop_problem", "farm_weather", "get_problem_details"]);
});

test("the report window refuses a bad report before showing any form", async () => {
  const { ReportWindow } = await import(`${root}pest-watch/bridge/report-window.js`);
  const res = ReportWindow.start({ crop: "maize", problem_id: "tuta-absoluta", place: "Zaria" }, { callerOrigin: "http://localhost:8081" });
  assert.equal(res.ok, false);
  assert.match(res.reason, /not in the Gona crop guide/);
  const def = ReportWindow.definition();
  assert.equal(def.name, "submit_report");
  assert.ok(!JSON.stringify(def.inputSchema).match(/name|phone|email/i), "asks for no personal details");
});

test("instructions never tell the model to give doses", () => {
  for (const site of SITES) {
    const text = JSON.stringify(json(`${site.dir}/${site.network}.network.json`));
    assert.doesNotMatch(text, /mix \d|ml per|millilitres per/i);
  }
  const farm = json("farm-desk/gona_farm_desk.network.json").commondefs.replacement_strings.safety_rules;
  assert.match(farm, /Never give chemical doses/);
  assert.match(farm, /112/);
});
