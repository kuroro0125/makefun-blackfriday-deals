// Bargain Beacon's search, filter and sort: pure functions over the deals
// in data.js, so the list, the counts and the URL hash all agree.

import { deals, discountOf } from "./data.js";

export const SORTS = {
  "best-deal": "Best deal first",
  "biggest-save": "Biggest $ saved",
  "biggest-off": "Biggest % off",
  "lowest-price": "Lowest price",
  "new-low": "New lows first",
};

export function emptyFilters() {
  return { q: "", category: "All", store: "All", minOff: 0, sort: "best-deal" };
}

function verdictRank(deal) {
  return { "NEW LOW": 0, STRONG: 1, ROUTINE: 2 }[deal.verdict] ?? 3;
}

export function applyFilters(all, f) {
  const q = f.q.trim().toLowerCase();
  let out = all.filter((d) => {
    if (f.category !== "All" && d.category !== f.category) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (discountOf(d) < f.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    "best-deal": (a, b) => verdictRank(a) - verdictRank(b) || discountOf(b) - discountOf(a),
    "biggest-save": (a, b) => (b.was - b.price) - (a.was - a.price),
    "biggest-off": (a, b) => discountOf(b) - discountOf(a),
    "lowest-price": (a, b) => a.price - b.price,
    "new-low": (a, b) => verdictRank(a) - verdictRank(b) || (b.was - b.price) - (a.was - a.price),
  }[f.sort] || (() => 0);
  return [...out].sort(by);
}

export function countBy(list, key) {
  const counts = {};
  for (const d of list) counts[d[key]] = (counts[d[key]] || 0) + 1;
  return counts;
}

export function totals(all) {
  const saved = all.reduce((s, d) => s + (d.was - d.price), 0);
  const offs = all.map(discountOf).sort((a, b) => a - b);
  const medianOff = offs[Math.floor(offs.length / 2)];
  const newLows = all.filter((d) => d.verdict === "NEW LOW").length;
  return {
    count: all.length,
    saved: Math.round(saved),
    medianOff,
    newLows,
    stores: new Set(all.map((d) => d.store)).size,
  };
}

export function findDeal(id) {
  return deals.find((d) => d.id === id) || null;
}

export function fmtMoney(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}

export function fmtChecked(iso) {
  const d = new Date(iso);
  return d.toUTCString().replace(" GMT", " UTC");
}
