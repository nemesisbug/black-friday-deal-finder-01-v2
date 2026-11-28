// DEALDROP — rendering, search, filters and sorting for the deal finder.
// All state also lives in the URL query string, so a filtered or sorted
// view is a plain link: ?q=&cat=&store=&min=&verdict=&sort= .

import { CHECKED_ON, DEALS, VERDICTS, discountOf, savedOf, scoreOf } from "./deals.js";

const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const resultLine = document.getElementById("result-line");

const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const verdictSelect = document.getElementById("verdict");
const sortSelect = document.getElementById("sort");

const VERDICT_ORDER = { "new-low": 4, strong: 3, good: 2, routine: 1 };

function fillOptions(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

fillOptions(categorySelect, [...new Set(DEALS.map((d) => d.category))].sort());
fillOptions(storeSelect, [...new Set(DEALS.map((d) => d.store))].sort());

function readState() {
  const params = new URLSearchParams(location.search);
  return {
    q: (params.get("q") || "").trim().toLowerCase(),
    category: params.get("cat") || "",
    store: params.get("store") || "",
    min: Number(params.get("min") || 0),
    verdict: params.get("verdict") || "",
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("cat", state.category);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.verdict) params.set("verdict", state.verdict);
  if (state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? "?" + query : location.pathname);
}

function applyFilters(list, state) {
  let out = list.filter((deal) => {
    if (state.q) {
      const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(state.q)) return false;
    }
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (discountOf(deal) < state.min) return false;
    if (state.verdict === "new-low" && deal.verdict !== "new-low") return false;
    if (state.verdict === "strong" && VERDICT_ORDER[deal.verdict] < 3) return false;
    if (state.verdict === "good" && VERDICT_ORDER[deal.verdict] < 2) return false;
    return true;
  });

  const sorted = [...out];
  if (state.sort === "discount") sorted.sort((a, b) => discountOf(b) - discountOf(a));
  else if (state.sort === "saving") sorted.sort((a, b) => savedOf(b) - savedOf(a));
  else if (state.sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (state.sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else sorted.sort((a, b) => scoreOf(b) - scoreOf(a));
  return sorted;
}

function cardHtml(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const verdict = VERDICTS[deal.verdict];
  return `
    <article class="card">
      <div class="card-top"><span class="store">${deal.store}</span><span class="category">${deal.category}</span></div>
      <h3>${deal.name}</h3>
      <div class="price-row">
        <span class="price">${money(deal.price)}</span>
        <span class="was">${money(deal.was)}</span>
        <span class="off">${off}% off</span>
      </div>
      <p class="save-line">You save ${money(saved)}</p>
      <span class="chip chip-${deal.verdict}">${verdict.label}</span>
      <p class="evidence">${deal.evidence}</p>
      ${deal.note ? `<p class="compare">Compare: ${deal.note}</p>` : ""}
      <p class="checked">Checked ${CHECKED_ON} &middot; ${deal.source}</p>
      <div class="cta"><a href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &rarr;</a></div>
    </article>`;
}

function render() {
  const state = readState();
  // Do not overwrite a control the shopper is typing in — that would jump
  // the cursor to the end of the search box on every keystroke.
  if (document.activeElement !== searchInput) searchInput.value = state.q;
  if (document.activeElement !== categorySelect) categorySelect.value = state.category;
  if (document.activeElement !== storeSelect) storeSelect.value = state.store;
  if (document.activeElement !== discountSelect) discountSelect.value = String(state.min);
  if (document.activeElement !== verdictSelect) verdictSelect.value = state.verdict;
  if (document.activeElement !== sortSelect) sortSelect.value = state.sort;

  const shown = applyFilters(DEALS, state);
  grid.innerHTML = shown.map(cardHtml).join("");
  empty.hidden = shown.length > 0;
  resultLine.innerHTML =
    shown.length === DEALS.length
      ? `Showing <strong>all ${DEALS.length} deals</strong> — best first.`
      : `Showing <strong>${shown.length} of ${DEALS.length} deals</strong>.`;
}

function renderStats() {
  const discounts = DEALS.map(discountOf);
  const avg = Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length);
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const biggest = Math.max(...DEALS.map(savedOf));
  document.getElementById("stat-count").textContent = DEALS.length;
  document.getElementById("stat-newlows").textContent = newLows;
  document.getElementById("stat-avg").textContent = avg + "%";
  document.getElementById("stat-biggest").textContent = money(biggest);
}

function renderCountdown() {
  const end = new Date("2026-11-30T23:59:59-05:00");
  const days = Math.max(0, Math.ceil((end - Date.now()) / 86400000));
  const el = document.getElementById("countdown");
  if (days > 1) el.textContent = `Cyber Monday ends Mon, 30 Nov 2026 — ${days} days left to shop these prices.`;
  else if (days === 1) el.textContent = "Cyber Monday ends tomorrow, Mon 30 Nov 2026 — last day for these prices.";
  else el.textContent = "Cyber Monday ends today, Mon 30 Nov 2026.";
}

function currentStateFromControls() {
  return {
    q: searchInput.value.trim().toLowerCase(),
    category: categorySelect.value,
    store: storeSelect.value,
    min: Number(discountSelect.value),
    verdict: verdictSelect.value,
    sort: sortSelect.value,
  };
}

for (const control of [searchInput, categorySelect, storeSelect, discountSelect, verdictSelect, sortSelect]) {
  control.addEventListener("input", () => {
    writeState(currentStateFromControls());
    render();
  });
}

renderStats();
renderCountdown();
render();
