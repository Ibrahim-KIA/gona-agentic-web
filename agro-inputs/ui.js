// Renders the shop page. The assistant uses the same App.page methods.
import { App } from "./app.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shop = App.page;

function renderStock() {
  const s = shop.getState();
  $("#stock").innerHTML = s.products.map((p) => `<tr><td>${esc(p.name)}<br><span class="tag">${esc(p.product_id)}</span></td><td>${esc(p.category)}</td><td class="num">${esc(p.price)}</td><td class="num">${p.in_stock} ${esc(p.unit)}${p.in_stock === 1 ? "" : "s"}</td></tr>`).join("");
  $("#product").innerHTML = s.products.map((p) => `<option value="${esc(p.product_id)}">${esc(p.name)} (${esc(p.price)})</option>`).join("");
  $("#pickup").innerHTML = s.pickup_days.map((d) => `<option value="${esc(d.date)}">${esc(d.label)}</option>`).join("");
}

function renderMine() {
  const items = shop.getState().my_reservations.items;
  const ul = $("#mine");
  ul.innerHTML = items.length ? items.map((r) => `<li><span class="code">${esc(r.code)}</span> · ${r.quantity} × ${esc(r.product)} · ${esc(r.total)} · pickup ${esc(r.pickup_day)} · ${r.status === "reserved" ? `<button type="button" class="ghost" data-cancel="${esc(r.code)}">Cancel</button>` : "<b>cancelled</b>"}</li>`).join("") : `<li class="small">No reservations yet.</li>`;
  ul.querySelectorAll("[data-cancel]").forEach((b) => b.addEventListener("click", () => shop.cancelPickup({ code: b.dataset.cancel })));
}

function renderSearch(r) {
  const box = $("#find-result");
  box.innerHTML = r.results.length
    ? `<ul class="list">${r.results.map((p) => `<li><b>${esc(p.name)}</b><br>${esc(p.price)} per ${esc(p.unit)} · ${p.in_stock} in stock <button type="button" class="ghost" data-pick="${esc(p.product_id)}">Reserve</button></li>`).join("")}</ul>`
    : `<p class="warn">Nothing in stock matches "${esc(r.query)}". Try a pest name or a product type.</p>`;
  box.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { $("#product").value = b.dataset.pick; $("#quantity").focus(); }));
}

function init() {
  const s = shop.getState();
  $("#demo-notice").textContent = s.demo_notice;
  $("#shop-facts").textContent = `${s.area} · ${s.hours}`;
  $("#pickup-rules").textContent = s.pickup_rules;
  $("#advice-rule").textContent = s.advice_rule;
  renderStock();
  renderMine();
  $("#find-form").addEventListener("submit", (e) => { e.preventDefault(); shop.findInputs({ need: $("#need").value }); });
  $("#reserve-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = shop.reserveForPickup({ product_id: $("#product").value, quantity: Number($("#quantity").value), pickup_day: $("#pickup").value, first_name: $("#first-name").value });
    $("#reserve-result").innerHTML = r.ok ? `<p class="note">Reserved. Your code is <span class="code">${esc(r.code)}</span>. ${esc(r.reserved)}, ${esc(r.total)}, ${esc(r.pickup)}. ${esc(r.payment)}</p>` : `<p class="warn">${esc(r.reason)}</p>`;
  });
  shop.onChange((ev) => {
    if (ev.type === "search") renderSearch(ev.result);
    if (ev.type === "reservations") { renderMine(); renderStock(); }
  });
}

init();
