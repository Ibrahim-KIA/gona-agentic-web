// Gona Farm Desk page logic. The page's own buttons and the assistant call the same
// methods on App.page, so both follow one set of rules.
import { PROBLEMS, CROPS, SAFETY_NOTE, searchProblems, getProblem, normaliseCrop } from "./crops.js";
import { farmWeather } from "./weather.js";
import { CONFIG } from "./config.js";

const NOTEBOOK_KEY = "gona-farm-desk-notebook-v1";
const LAGOS = { timeZone: "Africa/Lagos" };

/** Plain-data view of one guide entry, as the assistant and the page both show it. */
function entryView(p, score) {
  return {
    problem_id: p.id, name: p.name, kind: p.kind, crops: p.crops, urgency: p.urgency,
    how_to_check: p.check, cause: p.cause, what_to_do: p.actions, prevention: p.prevent,
    worth_reporting: p.track, ...(score != null ? { match_score: score } : {}),
  };
}

class Notebook {
  constructor(storage) {
    this.storage = storage;
    const saved = Notebook.read(storage);
    this.entries = saved.entries;
    this.version = saved.version;
  }
  static read(storage) {
    try {
      const raw = storage?.getItem(NOTEBOOK_KEY);
      if (raw) { const d = JSON.parse(raw); if (Array.isArray(d.entries)) return { entries: d.entries.slice(0, 50), version: d.version | 0 }; }
    } catch { /* fresh notebook */ }
    return { entries: [], version: 0 };
  }
  persist() {
    try { this.storage?.setItem(NOTEBOOK_KEY, JSON.stringify({ entries: this.entries, version: this.version })); } catch { /* private mode */ }
  }
  view() { return { version: this.version, entries: this.entries.map((e) => ({ ...e })) }; }
}

export class FarmDesk {
  constructor({ storage = globalThis.localStorage, fetchFn = (...a) => fetch(...a), now = () => new Date() } = {}) {
    this.notebook = new Notebook(storage);
    this.fetchFn = fetchFn;
    this.now = now;
    this.lastDiagnosis = null;
    this.lastWeather = null;
    this.listeners = new Set();
  }

  onChange(fn) { this.listeners.add(fn); }
  changed(what) { for (const fn of this.listeners) fn(what); }

  /** Everything the page shows, as plain data. */
  getState() {
    const now = this.now();
    return {
      site: "Gona Farm Desk",
      about: "A free crop-problem desk for Nigerian farmers and the extension workers, agro-dealers and cooperative leaders who help them. It covers common pests, diseases and disorders of 14 crops, checks the weather before spraying, and keeps a farm notebook in this browser.",
      today: new Intl.DateTimeFormat("en-GB", { ...LAGOS, dateStyle: "full", timeStyle: "short" }).format(now),
      crops_covered: Object.keys(CROPS),
      guide_entries: PROBLEMS.length,
      safety_note: SAFETY_NOTE,
      what_this_site_is_not: "General guidance from a description, not a diagnosis. Serious or spreading problems need an extension officer who can see the farm.",
      partners: {
        agro_inputs: { name: "Tsiro Agro Inputs (demo shop)", url: CONFIG.agroInputsUrl + "/", offers: "hermetic storage bags, neem and Bt products, registered pesticides by active ingredient, improved seed and protective gear, with stock and prices" },
        pest_watch: { name: "Gona Pest Watch (demo board)", url: CONFIG.pestWatchUrl + "/", offers: "recent pest and disease reports near a town, and a form to report one" },
      },
      phone_line: CONFIG.phoneLine || null,
      notebook: this.notebook.view(),
      last_check: this.lastDiagnosis,
      last_weather: this.lastWeather,
    };
  }

  cropIds() { return Object.keys(CROPS); }
  problemIds() { return PROBLEMS.map((p) => p.id); }

  /** Rank likely causes for a crop and a description of what the farmer sees. */
  diagnose(crop, symptoms) {
    const text = String(symptoms || "").trim();
    if (text.length < 3) return { ok: false, reason: "Describe what you see on the plant, such as holes in the leaves or yellow streaks." };
    const { crop: c, matches } = searchProblems(crop, text, 3);
    if (!c) return { ok: false, reason: `"${crop}" is not one of the crops in the guide: ${Object.keys(CROPS).join(", ")}.` };
    const best = matches[0], second = matches[1];
    const result = {
      ok: true, crop: c, described: text.slice(0, 300),
      confident: !!best && (!second || best.score >= second.score * 1.6),
      matches: matches.map((m) => entryView(m, m.score)),
      next_step: !best ? "No clear match in the guide. Ask which part of the plant is affected and what it looks like, or suggest an extension officer."
        : (!second || best.score >= second.score * 1.6) ? "Likely cause found. Give it with the first one or two steps."
          : "Two causes fit. Ask the how_to_check question that tells them apart before advising.",
      safety_note: SAFETY_NOTE,
    };
    this.lastDiagnosis = { crop: c, described: result.described, top: matches.slice(0, 3).map((m) => m.name) };
    this.changed({ type: "diagnosis", result });
    return result;
  }

  problemDetails(problemId) {
    const p = getProblem(problemId);
    if (!p) return { ok: false, reason: `Unknown problem id ${problemId}.` };
    return { ok: true, ...entryView(p), safety_note: SAFETY_NOTE };
  }

  /** Forecast reading for spraying and planting at a Nigerian town or village. */
  async weather(place) {
    const name = String(place || "").trim();
    if (!name) return { ok: false, reason: "Give a town, village or local government area in Nigeria." };
    const w = await farmWeather(name, { fetchFn: this.fetchFn, now: this.now() });
    if (!w.ok) return { ok: false, reason: w.error };
    const result = {
      ok: true, place: `${w.place.name}${w.place.state ? ", " + w.place.state : ""}`, source: "Open-Meteo forecast, read just now",
      spray_advice: w.spray, planting_advice: w.planting, rain_chance_next_12h_percent: w.rainChanceNext12h,
      rain_next_7_days_mm: w.rainMmNext7Days, max_wind_next_6h_kmh: w.maxWindKmhNext6h,
      days: w.days.slice(0, 7),
    };
    this.lastWeather = { place: result.place, spray_advice: result.spray_advice };
    this.changed({ type: "weather", result });
    return result;
  }

  /** Keep a case in this browser's farm notebook. */
  saveToNotebook({ crop, problem_id, place = "", note = "" }) {
    const c = normaliseCrop(crop);
    if (!c) return { ok: false, reason: `"${crop}" is not one of the crops in the guide.`, field: "crop" };
    const p = getProblem(problem_id);
    if (!p || !p.crops.includes(c)) return { ok: false, reason: "That problem is not in the guide for this crop. Check the crop problem first.", field: "problem_id" };
    if (this.notebook.entries.length >= 50) return { ok: false, reason: "The notebook is full (50 entries). Remove an old entry first." };
    const entry = {
      id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, crop: c, problem_id: p.id, problem: p.name,
      place: String(place).slice(0, 60), note: String(note).slice(0, 200),
      saved: new Intl.DateTimeFormat("en-GB", { ...LAGOS, dateStyle: "medium" }).format(this.now()),
    };
    this.notebook.entries.unshift(entry);
    this.notebook.version++;
    this.notebook.persist();
    this.changed({ type: "notebook" });
    return { ok: true, saved: entry, notebook: this.notebook.view() };
  }

  removeFromNotebook(id) {
    const i = this.notebook.entries.findIndex((e) => e.id === id);
    if (i < 0) return { ok: false, reason: "No notebook entry has that id.", field: "id" };
    const [gone] = this.notebook.entries.splice(i, 1);
    this.notebook.version++;
    this.notebook.persist();
    this.changed({ type: "notebook" });
    return { ok: true, removed: gone.id, notebook: this.notebook.view() };
  }
}

export const App = { page: new FarmDesk(), FarmDesk, CROPS, PROBLEMS, CONFIG };
