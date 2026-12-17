// Shared helpers for the Gona agent website tests.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
export const SITES = [
  { dir: "farm-desk", network: "gona_farm_desk" },
  { dir: "agro-inputs", network: "tsiro_agro_inputs" },
  { dir: "pest-watch", network: "gona_pest_watch" },
];
export const json = (rel) => JSON.parse(readFileSync(root + rel, "utf8"));

/** A storage object like localStorage, kept in memory. */
export function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

/** Collects what registerActions registers. */
export function registry() {
  const list = [];
  return { list, register: (def) => list.push(def), byName: (n) => list.find((d) => d.name === n) };
}

/** A fixed clock: Wednesday 16 December 2026, 10:00 in Lagos. */
export const NOW = () => new Date("2026-12-16T09:00:00Z");
