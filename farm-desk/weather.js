import { findPlace, titleCase } from './places.js';

// Resolve a spoken place name to coordinates: the Open-Meteo geocoder first
// (restricted to Nigeria), then the built-in list.
export async function geocode(name, { fetchFn = fetch, country = 'NG', timeoutMs = 2500 } = {}) {
  const clean = String(name || '').trim();
  if (!clean) return null;
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean.replace(/\b(state|lga|village)\b/gi, '').trim())}&count=5&language=en&format=json&countryCode=${country}`;
    const res = await fetchFn(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (res.ok) {
      const data = await res.json();
      const r = (data.results || [])[0];
      if (r) return { name: r.name, lat: r.latitude, lon: r.longitude, state: r.admin1 || '', source: 'open-meteo' };
    }
  } catch { /* fall back to the built-in list */ }
  return findPlace(clean);
}

// Short-range forecast and a plain-language reading for farm work.
export async function farmWeather(placeName, { fetchFn = fetch, now = new Date(), timeoutMs = 3000 } = {}) {
  const place = await geocode(placeName, { fetchFn });
  if (!place) return { ok: false, error: `I could not find a place called ${placeName} in Nigeria.` };
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}`
    + '&hourly=precipitation_probability,precipitation,wind_speed_10m&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max'
    + '&wind_speed_unit=kmh&timezone=Africa%2FLagos&forecast_days=7';
  let data;
  try {
    const res = await fetchFn(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new Error(`forecast HTTP ${res.status}`);
    data = await res.json();
  } catch (e) {
    return { ok: false, place, error: 'The weather service did not answer just now.' };
  }
  return { ok: true, place, ...summarise(data, now) };
}

export function summarise(data, now = new Date()) {
  const h = data.hourly || {}, d = data.daily || {};
  const lagosNow = new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 13); // UTC+1, hour precision
  let start = (h.time || []).findIndex((t) => t.slice(0, 13) >= lagosNow);
  if (start < 0) start = 0;
  const next = (arr, n) => (arr || []).slice(start, start + n).filter((v) => v != null);
  const rain12 = Math.max(0, ...next(h.precipitation_probability, 12));
  const rainMm12 = next(h.precipitation, 12).reduce((a, b) => a + b, 0);
  const wind6 = Math.max(0, ...next(h.wind_speed_10m, 6));
  const days = (d.time || []).map((t, i) => ({ date: t, rainMm: round(d.precipitation_sum?.[i]), rainChance: d.precipitation_probability_max?.[i] ?? null, maxTempC: round(d.temperature_2m_max?.[i]) }));
  const week = days.reduce((a, x) => a + (x.rainMm || 0), 0);

  let spray;
  if (rain12 >= 50 || rainMm12 >= 2) spray = 'Not a good time to spray: rain is likely in the next 12 hours and would wash the spray off.';
  else if (wind6 > 15) spray = 'Too windy to spray safely right now. Wait for a calmer early morning or evening.';
  else spray = 'Conditions look fine for spraying in the early morning or late evening, with low wind and little chance of rain.';

  let planting;
  if (week >= 25) planting = 'Good rain is expected this week, enough moisture for planting or applying fertiliser.';
  else if (week >= 8) planting = 'Some rain is expected this week, but not much. Plant only if your soil is already moist.';
  else planting = 'Little or no rain is expected this week. Hold planting unless you can irrigate.';

  return { rainChanceNext12h: rain12, rainMmNext12h: round(rainMm12), maxWindKmhNext6h: round(wind6), rainMmNext7Days: round(week), spray, planting, days };
}

function round(v) { return v == null ? null : Math.round(v * 10) / 10; }
export { titleCase };
