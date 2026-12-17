// Gona Pest Watch page logic. The page's own form, the assistant's actions and the
// report window share these rules. Reports added here stay in this browser; a real board
// would send them to its own server.
import { BOARD, SEED } from "./data.js";
import { PROBLEMS, getProblem, normaliseCrop } from "./crops.js";
import { findPlace, distanceKm, titleCase } from "./places.js";

const KEY = "gona-pest-watch-reports-v1";
const LAGOS = { timeZone: "Africa/Lagos" };
const DAY = 864e5;

export function lagosDate(d) {
  return new Intl.DateTimeFormat("en-CA", { ...LAGOS, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export class PestBoard {
  constructor({ storage = globalThis.localStorage, now = () => new Date() } = {}) {
    this.storage = storage;
    this.now = now;
    this.listeners = new Set();
    const saved = this.read();
    this.mine = saved.reports;
    this.version = saved.version;
  }

  static problemIds() { return PROBLEMS.map((p) => p.id); }

  read() {
    try {
      const raw = this.storage?.getItem(KEY);
      if (raw) { const d = JSON.parse(raw); if (Array.isArray(d.reports)) return { reports: d.reports.slice(0, 100), version: d.version | 0 }; }
    } catch { /* fresh */ }
    return { reports: [], version: 0 };
  }
  persist() { try { this.storage?.setItem(KEY, JSON.stringify({ reports: this.mine, version: this.version })); } catch { /* private mode */ } }
  onChange(fn) { this.listeners.add(fn); }
  changed(what) { for (const fn of this.listeners) fn(what); }

  /** The seeded demo reports, dated from today, plus this browser's own. */
  allReports() {
    const today = this.now().getTime();
    const seeded = SEED.map((s, i) => {
      const p = findPlace(s.place);
      return { id: `seed-${i + 1}`, crop: s.crop, problem_id: s.problem_id, problem: getProblem(s.problem_id).name, place: p?.name || titleCase(s.place), state: p?.state || "", lat: p?.lat, lon: p?.lon, reported_on: lagosDate(new Date(today - s.days_ago * DAY)), farmers: s.count, source: "demo" };
    });
    return [...this.mine, ...seeded].sort((a, b) => b.reported_on.localeCompare(a.reported_on));
  }

  recent(days = BOARD.window_days) {
    const since = lagosDate(new Date(this.now().getTime() - days * DAY));
    return this.allReports().filter((r) => r.reported_on >= since);
  }

  publicView(r) {
    const { id, crop, problem_id, problem, place, state, reported_on, farmers, source } = r;
    return { id, crop, problem_id, problem, place, state, reported_on, farmers, source };
  }

  /** The public facts: what any page visitor sees. */
  publicState() {
    const recent = this.recent();
    const totals = {};
    for (const r of recent) totals[r.problem] = (totals[r.problem] || 0) + r.farmers;
    return {
      board: BOARD.name, demo_notice: BOARD.demo_notice, covers: BOARD.covers, how_reports_work: BOARD.how_reports_work,
      today: new Intl.DateTimeFormat("en-GB", { ...LAGOS, dateStyle: "full" }).format(this.now()),
      page_link: BOARD.page_link || "",
      window_days: BOARD.window_days,
      farmers_reporting_by_problem: Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([problem, farmers]) => ({ problem, farmers })),
      latest_reports: recent.slice(0, 10).map((r) => this.publicView(r)),
    };
  }

  getState() {
    return { ...this.publicState(), my_reports: { version: this.version, items: this.mine.map((r) => this.publicView(r)) } };
  }

  /** Reports within a radius of a town in the last days, optionally for one crop or problem. */
  reportsNear({ place, crop = "", problem_id = "", days = BOARD.window_days, radius_km = BOARD.radius_km }) {
    const p = findPlace(String(place || ""));
    if (!p) return { ok: false, reason: `"${place}" is not a town this board knows. Give a nearby large town or LGA, such as Zaria, Funtua or Kano.` };
    const c = crop ? normaliseCrop(crop) : "";
    const near = this.recent(days)
      .filter((r) => r.lat != null && distanceKm(p, r) <= radius_km)
      .filter((r) => (!c || r.crop === c) && (!problem_id || r.problem_id === problem_id))
      .map((r) => ({ ...this.publicView(r), km_away: Math.round(distanceKm(p, r)) }));
    const farmers = near.reduce((n, r) => n + r.farmers, 0);
    const out = {
      ok: true, place: p.name + (p.state ? ", " + p.state : ""), radius_km, days,
      summary: near.length ? `${farmers} farmer${farmers === 1 ? "" : "s"} reported ${near.length === 1 ? "1 case" : near.length + " cases"} within ${radius_km} km in the last ${days} days.` : `No reports within ${radius_km} km in the last ${days} days.`,
      reports: near.slice(0, 12), demo_notice: BOARD.demo_notice,
    };
    this.changed({ type: "near", result: out });
    return out;
  }

  /** The board's reason to refuse a report, or "" when it would be accepted. */
  problem({ crop, problem_id, place }) {
    const c = normaliseCrop(crop);
    if (!c) return `"${crop}" is not one of the crops in the Gona crop guide.`;
    const p = getProblem(problem_id);
    if (!p || !p.crops.includes(c)) return "That problem is not in the Gona crop guide for this crop. Check the crop problem first.";
    if (!findPlace(String(place || ""))) return `"${place}" is not a town this board knows. Give a nearby large town or LGA.`;
    return "";
  }

  /** What a report would say, for the confirmation window. */
  summaryLines({ crop, problem_id, place }) {
    const p = getProblem(problem_id);
    return [`Crop: ${normaliseCrop(crop)}`, `Likely problem: ${p ? p.name : problem_id}`, `Near: ${findPlace(String(place))?.name || place}`, "The board shows the crop, problem, town and date. It never shows a name or phone number."];
  }

  addReport({ crop, problem_id, place, note = "" }) {
    const reason = this.problem({ crop, problem_id, place });
    if (reason) return { ok: false, reason };
    const c = normaliseCrop(crop);
    const p = findPlace(String(place));
    const r = { id: "R-" + Date.now().toString(36).toUpperCase().slice(-5), crop: c, problem_id, problem: getProblem(problem_id).name, place: p.name, state: p.state, lat: p.lat, lon: p.lon, reported_on: lagosDate(this.now()), farmers: 1, source: "this browser", note: String(note).slice(0, 200) };
    this.mine.unshift(r);
    this.version++;
    this.persist();
    this.changed({ type: "reports" });
    const near = this.recent().filter((x) => x.problem_id === problem_id && x.id !== r.id && distanceKm(p, x) <= BOARD.radius_km).reduce((n, x) => n + x.farmers, 0);
    return { ok: true, reference: r.id, reported: `${r.problem} on ${c} near ${r.place}`, others_nearby: near, summary: `Report ${r.id} added: ${r.problem} on ${c} near ${r.place}. ${near} other farmer${near === 1 ? "" : "s"} reported it within ${BOARD.radius_km} km in the last ${BOARD.window_days} days.` };
  }

  removeReport({ id }) {
    const i = this.mine.findIndex((r) => r.id === id);
    if (i < 0) return { ok: false, reason: "Only reports made in this browser can be removed, and none has that id.", field: "id" };
    this.mine.splice(i, 1);
    this.version++;
    this.persist();
    this.changed({ type: "reports" });
    return { ok: true, removed: id };
  }
}
