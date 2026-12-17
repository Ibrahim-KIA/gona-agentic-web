// Tsiro Agro Inputs page logic. The page's own forms and the assistant call the same
// methods, so both follow one set of rules. Reservations stay in this browser: a real
// shop would send them to its own server.
import { SHOP, PRODUCTS } from "./data.js";

const KEY = "tsiro-agro-reservations-v1";
const LAGOS = { timeZone: "Africa/Lagos" };
// Crop names alone say little about what to buy, so they count for less.
const CROP_WORDS = new Set("maize corn beans bean cowpea tomato tomatoes cassava rice yam groundnut pepper onion soybean sorghum millet banana plantain".split(" "));
const naira = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
// Words that say nothing about what to buy.
const STOP = new Set("leaf leaves plant plants the and for with are have has all see some small new old farm crop crops field what where buy need want".split(" "));
const words = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

/** YYYY-MM-DD of a date in Lagos. */
export function lagosDate(d) {
  return new Intl.DateTimeFormat("en-CA", { ...LAGOS, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export class AgroShop {
  constructor({ storage = globalThis.localStorage, now = () => new Date() } = {}) {
    this.storage = storage;
    this.now = now;
    this.listeners = new Set();
    const saved = this.read();
    this.reservations = saved.reservations;
    this.version = saved.version;
  }

  static productIds() { return PRODUCTS.map((p) => p.id); }

  read() {
    try {
      const raw = this.storage?.getItem(KEY);
      if (raw) { const d = JSON.parse(raw); if (Array.isArray(d.reservations)) return { reservations: d.reservations, version: d.version | 0 }; }
    } catch { /* fresh */ }
    return { reservations: [], version: 0 };
  }
  persist() { try { this.storage?.setItem(KEY, JSON.stringify({ reservations: this.reservations, version: this.version })); } catch { /* private mode */ } }
  onChange(fn) { this.listeners.add(fn); }
  changed(what) { for (const fn of this.listeners) fn(what); }

  /** Units of a product held by this browser's active reservations. */
  held(id) { return this.reservations.filter((r) => r.status === "reserved" && r.product_id === id).reduce((n, r) => n + r.quantity, 0); }

  productView(p) {
    return { product_id: p.id, name: p.name, category: p.category, unit: p.unit, price: naira(p.price), price_naira: p.price, in_stock: Math.max(0, p.stock - this.held(p.id)), helps_with: p.for };
  }

  /** The days a reservation can be collected: today to hold_days ahead, never Sunday. */
  pickupDays() {
    const days = [];
    for (let i = 0; i <= SHOP.hold_days; i++) {
      const d = new Date(this.now().getTime() + i * 864e5);
      const weekday = new Intl.DateTimeFormat("en-GB", { ...LAGOS, weekday: "long" }).format(d);
      if (weekday !== "Sunday") days.push({ date: lagosDate(d), label: new Intl.DateTimeFormat("en-GB", { ...LAGOS, weekday: "long", day: "numeric", month: "long" }).format(d) });
    }
    return days;
  }

  /** The public facts: what any page visitor sees. */
  publicState() {
    return {
      shop: SHOP.name, demo_notice: SHOP.demo_notice, area: SHOP.area, hours: SHOP.hours,
      pickup_rules: SHOP.pickup_rules, advice_rule: SHOP.advice_rule,
      today: new Intl.DateTimeFormat("en-GB", { ...LAGOS, dateStyle: "full", timeStyle: "short" }).format(this.now()),
      page_link: SHOP.page_link || "",
      categories: [...new Set(PRODUCTS.map((p) => p.category))],
      pickup_days: this.pickupDays(),
      products: PRODUCTS.map((p) => this.productView(p)),
    };
  }

  /** Everything this page shows, including this browser's reservations. */
  getState() {
    return { ...this.publicState(), my_reservations: { version: this.version, items: this.reservations.map((r) => ({ ...r })) } };
  }

  /** Find stock for a need, such as a pest name, a problem_id, a crop or a product type. */
  findInputs({ need = "", problem_id = "" } = {}) {
    const q = words(need);
    const scored = PRODUCTS.map((p) => {
      let s = 0;
      if (problem_id && p.for.includes(problem_id)) s += 5;
      const hit = (list, w) => list.some((h) => h.startsWith(w) || w.startsWith(h));
      const pests = words(p.for.join(" ").replace(/-/g, " "));
      const hay = words(`${p.name} ${p.category} ${p.keywords}`);
      for (const w of q) {
        const weight = CROP_WORDS.has(w) ? 0.3 : 1;
        if (hit(pests, w)) s += 2 * weight; else if (hit(hay, w)) s += weight;
      }
      return { p, s };
    }).filter((x) => x.s >= 1).sort((a, b) => b.s - a.s).slice(0, 6);
    const results = scored.map((x) => this.productView(x.p));
    if (results.length && !results.some((r) => r.category === "safety") && results.some((r) => ["insecticide", "fungicide"].includes(r.category))) {
      results.push(this.productView(PRODUCTS.find((p) => p.id === "ppe-kit")));
    }
    const out = { ok: true, query: need || problem_id, results, advice_rule: SHOP.advice_rule, pickup_rules: SHOP.pickup_rules };
    this.changed({ type: "search", result: out });
    return out;
  }

  getProduct(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    return p ? { ok: true, ...this.productView(p), advice_rule: SHOP.advice_rule } : { ok: false, reason: `No product has the id ${id}.` };
  }

  /** The shop's reason to refuse a reservation, or "" when it would go through. */
  problem({ product_id, quantity, pickup_day, first_name }) {
    const p = PRODUCTS.find((x) => x.id === product_id);
    if (!p) return "That product is not in the shop. Search the stock first.";
    if (!Number.isInteger(quantity) || quantity < 1) return "Give how many to reserve, 1 or more.";
    if (quantity > SHOP.max_per_reservation) return `One reservation can hold at most ${SHOP.max_per_reservation} of an item.`;
    const free = p.stock - this.held(p.id);
    if (quantity > free) return `Only ${free} ${p.unit}${free === 1 ? "" : "s"} of ${p.name} are in stock.`;
    if (!this.pickupDays().some((d) => d.date === pickup_day)) return "Pick a pickup day from today to 7 days ahead, Monday to Saturday.";
    if (!String(first_name || "").trim()) return "Give the first name to hold the reservation under.";
    return "";
  }

  /** What a reservation would hold and cost, for the confirmation dialog. */
  quote(args) {
    const p = PRODUCTS.find((x) => x.id === args.product_id);
    const day = this.pickupDays().find((d) => d.date === args.pickup_day);
    return { item: p ? `${args.quantity} × ${p.name}` : args.product_id, total: p ? naira(p.price * args.quantity) : "", pickup: day ? `${day.label}, by 6 pm, at ${SHOP.area}` : args.pickup_day, name: String(args.first_name || "").trim(), payment: "Pay when you collect: cash or bank transfer." };
  }

  reserveForPickup(args) {
    const reason = this.problem(args);
    if (reason) return { ok: false, reason };
    const p = PRODUCTS.find((x) => x.id === args.product_id);
    const code = "TS-" + Array.from({ length: 4 }, () => "ACDEFGHJKMNPQRTUVWXY3479"[Math.floor(Math.random() * 24)]).join("");
    const r = { code, product_id: p.id, product: p.name, quantity: args.quantity, total: naira(p.price * args.quantity), pickup_day: args.pickup_day, first_name: String(args.first_name).trim().slice(0, 40), status: "reserved" };
    this.reservations.unshift(r);
    this.version++;
    this.persist();
    this.changed({ type: "reservations" });
    return { ok: true, code, reserved: `${r.quantity} × ${r.product}`, total: r.total, pickup: this.quote(args).pickup, payment: "Pay when you collect.", note: "Demo reservation: no real goods are held." };
  }

  cancelPickup({ code }) {
    const r = this.reservations.find((x) => x.code === String(code || "").trim().toUpperCase());
    if (!r) return { ok: false, reason: "No reservation in this browser has that code.", field: "code" };
    if (r.status !== "reserved") return { ok: false, reason: "That reservation is already cancelled." };
    r.status = "cancelled";
    this.version++;
    this.persist();
    this.changed({ type: "reservations" });
    return { ok: true, cancelled: r.code, item: `${r.quantity} × ${r.product}` };
  }
}
