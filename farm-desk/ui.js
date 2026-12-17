// Renders the page's own forms and results. The assistant uses the same App.page methods.
import { App } from "./app.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const page = App.page;

function renderDiagnosis(r) {
  const box = $("#check-result");
  if (!r.ok) { box.innerHTML = `<p class="warn">${esc(r.reason)}</p>`; return; }
  if (!r.matches.length) { box.innerHTML = `<p class="warn">No clear match in the guide for ${esc(r.crop)}. Describe which part of the plant is affected, or contact an extension officer.</p>`; return; }
  box.innerHTML = (r.confident ? "" : `<p class="note">More than one cause fits. Use "How to check" to tell them apart.</p>`)
    + r.matches.map((m, i) => `
    <details class="match" ${i === 0 ? "open" : ""}>
      <summary><b>${esc(m.name)}</b> <span class="pill ${m.urgency}">${esc(m.urgency)} urgency</span></summary>
      <p><b>How to check:</b> ${esc(m.how_to_check)}</p>
      <p><b>Cause:</b> ${esc(m.cause)}</p>
      <p><b>What to do:</b></p><ul>${m.what_to_do.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p><b>Next season:</b> ${esc(m.prevention)}</p>
      <button type="button" class="ghost" data-save="${esc(m.problem_id)}">Save to notebook</button>
    </details>`).join("") + `<p class="small">${esc(r.safety_note)}</p>`;
  box.querySelectorAll("[data-save]").forEach((b) => b.addEventListener("click", () => {
    const res = page.saveToNotebook({ crop: r.crop, problem_id: b.dataset.save, place: $("#place").value });
    b.textContent = res.ok ? "Saved" : res.reason;
    b.disabled = res.ok;
  }));
}

function renderWeather(r) {
  const box = $("#spray-result");
  if (!r.ok) { box.innerHTML = `<p class="warn">${esc(r.reason)}</p>`; return; }
  box.innerHTML = `<p><b>${esc(r.place)}</b></p><p>${esc(r.spray_advice)}</p><p>${esc(r.planting_advice)}</p>
    <p class="small">Rain chance next 12 hours: ${r.rain_chance_next_12h_percent}% · Wind next 6 hours up to ${r.max_wind_next_6h_kmh} km/h · Rain this week: ${r.rain_next_7_days_mm} mm</p>`;
}

function renderNotebook() {
  const { entries } = page.getState().notebook;
  const ul = $("#notebook");
  ul.innerHTML = entries.length ? entries.map((e) => `<li><b>${esc(e.problem)}</b> on ${esc(e.crop)}${e.place ? " near " + esc(e.place) : ""} <span class="small">· ${esc(e.saved)}</span>${e.note ? `<br><span class="small">${esc(e.note)}</span>` : ""} <button type="button" class="ghost" data-remove="${esc(e.id)}">Remove</button></li>`).join("") : `<li class="small">Nothing saved yet.</li>`;
  ul.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => page.removeFromNotebook(b.dataset.remove)));
}

function init() {
  $("#crop").innerHTML = page.cropIds().map((c) => `<option value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join("");
  $("#check-form").addEventListener("submit", (e) => { e.preventDefault(); page.diagnose($("#crop").value, $("#symptoms").value); });
  $("#spray-form").addEventListener("submit", async (e) => { e.preventDefault(); $("#spray-result").textContent = "Checking the forecast…"; renderWeather(await page.weather($("#place").value)); });
  page.onChange((ev) => {
    if (ev.type === "diagnosis") renderDiagnosis(ev.result);
    if (ev.type === "weather") renderWeather(ev.result);
    if (ev.type === "notebook") renderNotebook();
  });
  const s = page.getState();
  $("#link-inputs").href = s.partners.agro_inputs.url;
  $("#link-watch").href = s.partners.pest_watch.url;
  if (s.phone_line) { const p = $("#phone-line"); p.hidden = false; p.textContent = `No smartphone? Call the Gona Line farm helpline: ${s.phone_line}`; }
  renderNotebook();
}

init();
