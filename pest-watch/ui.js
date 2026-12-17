// Renders the board page. The assistant uses the same App.page methods.
import { App } from "./app.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const board = App.page;
const cropName = (c) => c[0].toUpperCase() + c.slice(1);

function renderBoard() {
  const s = board.getState();
  const max = Math.max(1, ...s.farmers_reporting_by_problem.map((t) => t.farmers));
  $("#totals").innerHTML = s.farmers_reporting_by_problem.map((t) => `<li><span>${esc(t.problem)}</span><span class="bar" style="width:${Math.round((t.farmers / max) * 100)}%"></span><span class="num">${t.farmers}</span></li>`).join("");
  $("#latest").innerHTML = s.latest_reports.map((r) => `<li><b>${esc(r.problem)}</b> on ${esc(r.crop)} near ${esc(r.place)}${r.state ? ", " + esc(r.state) : ""} <span class="small">· ${esc(r.reported_on)} · ${r.farmers} farmer${r.farmers === 1 ? "" : "s"}${r.source === "this browser" ? ` · <span class="code">${esc(r.id)}</span> <button type="button" class="ghost" data-remove="${esc(r.id)}">Remove</button>` : " · demo"}</span></li>`).join("");
  $("#latest").querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => board.removeReport({ id: b.dataset.remove })));
}

function renderNear(r) {
  const box = $("#near-result");
  if (!r.ok) { box.innerHTML = `<p class="warn">${esc(r.reason)}</p>`; return; }
  box.innerHTML = `<p><b>${esc(r.place)}</b>: ${esc(r.summary)}</p>` + (r.reports.length ? `<ul class="list">${r.reports.map((x) => `<li>${esc(x.problem)} on ${esc(x.crop)} near ${esc(x.place)} <span class="small">· ${x.km_away} km · ${esc(x.reported_on)} · ${x.farmers} farmer${x.farmers === 1 ? "" : "s"}</span></li>`).join("")}</ul>` : "");
}

function fillProblems() {
  const crop = $("#report-crop").value;
  $("#report-problem").innerHTML = App.PROBLEMS.filter((p) => p.crops.includes(crop)).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
}

function init() {
  const s = board.getState();
  $("#demo-notice").textContent = s.demo_notice;
  $("#covers").textContent = s.covers;
  $("#how-reports-work").textContent = s.how_reports_work;
  const crops = Object.keys(App.CROPS);
  $("#near-crop").innerHTML = `<option value="">Any crop</option>` + crops.map((c) => `<option value="${c}">${cropName(c)}</option>`).join("");
  $("#report-crop").innerHTML = crops.map((c) => `<option value="${c}">${cropName(c)}</option>`).join("");
  $("#report-crop").addEventListener("change", fillProblems);
  fillProblems();
  $("#near-form").addEventListener("submit", (e) => { e.preventDefault(); board.reportsNear({ place: $("#near-place").value, crop: $("#near-crop").value }); });
  $("#report-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = board.addReport({ crop: $("#report-crop").value, problem_id: $("#report-problem").value, place: $("#report-place").value, note: $("#report-note").value });
    $("#report-result").innerHTML = r.ok ? `<p class="note">${esc(r.summary)}</p>` : `<p class="warn">${esc(r.reason)}</p>`;
  });
  board.onChange((ev) => {
    if (ev.type === "near") renderNear(ev.result);
    if (ev.type === "reports") renderBoard();
  });
  // A report confirmed in this board's window, opened by a partner site, saves to this
  // browser's storage. Show it here when that happens in another tab.
  window.addEventListener("storage", () => { board.mine = board.read().reports; board.version = board.read().version; renderBoard(); });
  renderBoard();
}

init();
