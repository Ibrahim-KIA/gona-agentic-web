// The business rules each page and its assistant share.
import { test } from "node:test";
import assert from "node:assert/strict";
import { root, memoryStorage, NOW } from "./helpers.js";

const { FarmDesk } = await import(`${root}farm-desk/app.js`);
const { AgroShop } = await import(`${root}agro-inputs/shop.js`);
await import(`${root}agro-inputs/app.js`);
const { PestBoard } = await import(`${root}pest-watch/board.js`);

test("farm desk: diagnosis, refusal and notebook", () => {
  const desk = new FarmDesk({ storage: memoryStorage(), now: NOW });
  const r = desk.diagnose("corn", "ragged holes in the leaves and wet sawdust in the funnel");
  assert.equal(r.ok, true);
  assert.equal(r.matches[0].problem_id, "fall-armyworm");
  assert.equal(desk.diagnose("cotton", "holes").ok, false);
  const saved = desk.saveToNotebook({ crop: "maize", problem_id: "fall-armyworm", place: "Zaria" });
  assert.equal(saved.ok, true);
  assert.equal(desk.saveToNotebook({ crop: "maize", problem_id: "tuta-absoluta" }).ok, false);
  assert.equal(desk.removeFromNotebook(saved.saved.id).ok, true);
  assert.equal(desk.getState().notebook.entries.length, 0);
});

test("agro shop: search ranks the right stock and adds protective gear", () => {
  const shop = new AgroShop({ storage: memoryStorage(), now: NOW });
  const ids = shop.findInputs({ need: "fall armyworm on maize" }).results.map((r) => r.product_id);
  assert.equal(ids[0], "bt-biopesticide");
  assert.ok(ids.includes("ppe-kit"));
  assert.deepEqual(shop.findInputs({ need: "storage bags for beans" }).results.map((r) => r.product_id)[0], "hermetic-bag-100kg");
  assert.ok(shop.findInputs({ problem_id: "tuta-absoluta" }).results.some((r) => r.product_id === "tuta-pheromone-traps"));
});

test("agro shop: reserve, stock held, refusals and cancel", () => {
  const storage = memoryStorage();
  const shop = new AgroShop({ storage, now: NOW });
  const days = shop.pickupDays();
  assert.ok(days.every((d) => !d.label.startsWith("Sunday")));
  const args = { product_id: "knapsack-sprayer-16l", quantity: 3, pickup_day: days[1].date, first_name: "Aisha" };
  const before = shop.getProduct("knapsack-sprayer-16l").in_stock;
  const r = shop.reserveForPickup(args);
  assert.equal(r.ok, true);
  assert.match(r.code, /^TS-[A-Z0-9]{4}$/);
  assert.equal(r.total, "₦84,000");
  assert.equal(shop.getProduct("knapsack-sprayer-16l").in_stock, before - 3);
  assert.match(shop.problem({ ...args, quantity: 50 }), /at most 20/);
  assert.match(shop.problem({ ...args, quantity: 6 }), /Only 5/);
  assert.match(shop.problem({ ...args, pickup_day: "2027-03-01" }), /pickup day/);
  assert.match(shop.problem({ ...args, first_name: " " }), /first name/);
  const again = new AgroShop({ storage, now: NOW });
  assert.equal(again.getState().my_reservations.items.length, 1, "kept in this browser");
  assert.equal(again.cancelPickup({ code: r.code.toLowerCase() }).ok, true);
  assert.equal(again.getProduct("knapsack-sprayer-16l").in_stock, before);
  assert.equal(again.cancelPickup({ code: r.code }).ok, false);
});

test("pest watch: reports near a town, add and remove", () => {
  const board = new PestBoard({ storage: memoryStorage(), now: NOW });
  const near = board.reportsNear({ place: "Zaria", problem_id: "fall-armyworm" });
  assert.equal(near.ok, true);
  assert.ok(near.reports.length >= 2 && near.reports.every((r) => r.km_away <= 60));
  assert.ok(near.reports.every((r) => r.reported_on >= "2026-12-02"), "only the last 14 days");
  assert.equal(board.reportsNear({ place: "Atlantis" }).ok, false);
  const added = board.addReport({ crop: "corn", problem_id: "fall-armyworm", place: "Giwa LGA", note: "many larvae" });
  assert.equal(added.ok, true);
  assert.ok(added.others_nearby >= 5);
  assert.equal(board.addReport({ crop: "maize", problem_id: "cassava-mosaic", place: "Zaria" }).ok, false);
  assert.equal(board.getState().my_reports.items.length, 1);
  assert.equal(board.removeReport({ id: added.reference }).ok, true);
  assert.equal(board.removeReport({ id: "seed-1" }).ok, false, "demo reports cannot be removed");
});

test("site actions run on the page object and report refusals as ok false", async () => {
  const { SiteActions } = await import(`${root}agro-inputs/site-actions.js`);
  const shop = new AgroShop({ storage: memoryStorage(), now: NOW });
  const defs = Object.fromEntries(SiteActions.definitions(shop).map((d) => [d.name, d]));
  assert.equal(defs.reserve_for_pickup.effect, "irreversible");
  const bad = defs.reserve_for_pickup.execute({ product_id: "ppe-kit", quantity: 1, pickup_day: "1999-01-01", first_name: "A" });
  assert.equal(bad.ok, false);
  const { SiteActions: Watch } = await import(`${root}pest-watch/site-actions.js`);
  const board = new PestBoard({ storage: memoryStorage(), now: NOW });
  const w = Object.fromEntries(Watch.definitions(board).map((d) => [d.name, d]));
  assert.match(w.reports_near.execute({ place: "Kano" }).summary, /reported|No reports/);
});

test("the shop's confirmation dialog shows the item, total and pickup, or refuses", async () => {
  const { AssistantMount } = await import(`${root}agro-inputs/site.js`);
  const { App } = await import(`${root}agro-inputs/app.js`);
  App.page.storage = memoryStorage();
  const day = App.page.pickupDays()[1].date;
  const c = AssistantMount.dialogContent({ action: "reserve_for_pickup", origin: "http://localhost:8082", effect: "irreversible", arguments: { product_id: "neem-oil-1l", quantity: 2, pickup_day: day, first_name: "Musa" } });
  assert.equal(c.confirm, "Reserve it");
  assert.equal(c.details.Total, "₦8,000");
  assert.match(c.details.Pickup, /by 6 pm/);
  const no = AssistantMount.dialogContent({ action: "reserve_for_pickup", origin: "x", effect: "irreversible", arguments: { product_id: "neem-oil-1l", quantity: 99, pickup_day: day, first_name: "Musa" } });
  assert.match(no.refusal, /at most 20/);
});
