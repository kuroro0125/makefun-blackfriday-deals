// Bargain Beacon's bootstrap: hash routing, filter state, and the top
// navigation. Routes: #/ (deal list), #/deal/<id> (one deal),
// #/compare (same product across stores). Filter state lives in the hash
// query so a filtered view is a link you can share.

import { deals, CATEGORIES, STORES } from "./data.js";
import { emptyFilters, findDeal } from "./filters.js";
import { renderList, renderDetail, renderCompare } from "./views.js";

window.__BF_ALL = deals;

const app = document.getElementById("app");

function parseHash() {
  const raw = location.hash.slice(2);
  const [pathPart, queryPart] = raw.split("?");
  const params = new URLSearchParams(queryPart || "");
  const filters = emptyFilters();
  if (params.get("q")) filters.q = params.get("q");
  if (CATEGORIES.includes(params.get("category"))) filters.category = params.get("category");
  if (STORES.includes(params.get("store"))) filters.store = params.get("store");
  if (["0", "20", "40", "50"].includes(params.get("minOff"))) filters.minOff = Number(params.get("minOff"));
  if (params.get("sort")) filters.sort = params.get("sort");
  return { path: pathPart || "", filters };
}

function filtersToQuery(f) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category !== "All") p.set("category", f.category);
  if (f.store !== "All") p.set("store", f.store);
  if (f.minOff > 0) p.set("minOff", String(f.minOff));
  if (f.sort !== "best-deal") p.set("sort", f.sort);
  const s = p.toString();
  return s ? "?" + s : "";
}

function setFilters(f) {
  const { path } = parseHash();
  location.hash = "#/" + (path.startsWith("deal/") ? path : "") + filtersToQuery(f);
}

function render() {
  const { path, filters } = parseHash();
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#/" + path.split("/")[0]);
  });
  if (path === "compare") {
    renderCompare(app);
  } else if (path.startsWith("deal/")) {
    const deal = findDeal(path.slice(5));
    if (deal) renderDetail(app, deal);
    else renderList(app, filters, setFilters);
  } else {
    renderList(app, filters, setFilters);
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
