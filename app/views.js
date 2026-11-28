// Bargain Beacon's views: the deal list, one deal's page, and the
// cross-store compare table. Each view builds plain DOM — no framework,
// no network — and every deal card shows the product, store, sale price,
// usual price, discount, store link, check time and verdict.

import { CATEGORIES, STORES, COMPARE_GROUPS, CHECKED_AT, SALE_ENDS, discountOf, savedOf } from "./data.js";
import { SORTS, applyFilters, countBy, totals, fmtMoney, fmtChecked } from "./filters.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function verdictChip(deal) {
  const chip = el("span", "verdict verdict-" + deal.verdict.toLowerCase().replace(" ", "-"), deal.verdict);
  chip.title = deal.why;
  return chip;
}

export function dealCard(deal) {
  const card = el("article", "card");
  const head = el("div", "card-head");
  head.append(el("span", "store-badge store-" + deal.store.toLowerCase().replace(" ", "-"), deal.store));
  head.append(verdictChip(deal));
  card.append(head);
  const title = el("h3", "card-title");
  const link = el("a", null, deal.title);
  link.href = "#/deal/" + deal.id;
  title.append(link);
  card.append(title);
  card.append(el("div", "card-cat", deal.category));
  const prices = el("div", "prices");
  prices.append(el("span", "price-now", fmtMoney(deal.price)));
  const was = el("span", "price-was", fmtMoney(deal.was));
  prices.append(was);
  prices.append(el("span", "off-badge", "-" + discountOf(deal) + "%"));
  card.append(prices);
  card.append(el("div", "saved", "You save " + fmtMoney(savedOf(deal))));
  card.append(el("p", "why", deal.why));
  const meta = el("div", "card-meta");
  meta.append(el("span", null, "Checked " + fmtChecked(deal.checked)));
  card.append(meta);
  const shop = el("a", "shop-btn", "Shop at " + deal.store + " ↗");
  shop.href = deal.url;
  shop.target = "_blank";
  shop.rel = "noopener";
  card.append(shop);
  return card;
}

export function renderList(root, filters, onFilter) {
  root.innerHTML = "";
  const t = totals(applyFilters(window.__BF_ALL, filters));
  const stats = el("section", "stats");
  const statItems = [
    [t.count + " deals", "checked today"],
    ["$" + t.saved.toLocaleString() + " total saved", "if you bought one of each"],
    [t.medianOff + "% median cut", "across the board"],
    [t.newLows + " new lows", "lowest price ever tracked"],
  ];
  for (const [big, small] of statItems) {
    const s = el("div", "stat");
    s.append(el("div", "stat-big", big));
    s.append(el("div", "stat-small", small));
    stats.append(s);
  }
  root.append(stats);

  const hero = el("section", "hero");
  hero.append(el("h2", null, "The three sharpest cuts of the weekend"));
  const top = applyFilters(window.__BF_ALL, { ...filters, sort: "best-deal" }).slice(0, 3);
  const heroGrid = el("div", "hero-grid");
  for (const d of top) heroGrid.append(dealCard(d));
  hero.append(heroGrid);
  root.append(hero);

  const tools = el("section", "tools");
  const search = el("input", "search");
  search.type = "search";
  search.placeholder = "Search deals, stores, categories…";
  search.value = filters.q;
  search.setAttribute("aria-label", "Search deals");
  search.addEventListener("input", () => onFilter({ ...filters, q: search.value }));
  tools.append(search);

  const mkSelect = (label, value, options, key) => {
    const wrap = el("label", "tool-field", label + " ");
    const sel = el("select");
    for (const [v, text] of options) {
      const o = el("option", null, text);
      o.value = v;
      if (v === value) o.selected = true;
      sel.append(o);
    }
    sel.addEventListener("change", () => onFilter({ ...filters, [key]: sel.value }));
    wrap.append(sel);
    return wrap;
  };
  const catCounts = countBy(window.__BF_ALL, "category");
  tools.append(mkSelect("Category", filters.category,
    [["All", "All categories"], ...CATEGORIES.map((c) => [c, c + " (" + (catCounts[c] || 0) + ")"])], "category"));
  const storeCounts = countBy(window.__BF_ALL, "store");
  tools.append(mkSelect("Store", filters.store,
    [["All", "All stores"], ...STORES.map((s) => [s, s + " (" + (storeCounts[s] || 0) + ")"])], "store"));
  tools.append(mkSelect("Min. discount", String(filters.minOff),
    [["0", "Any discount"], ["20", "20% off or more"], ["40", "40% off or more"], ["50", "50% off or more"]], "minOff"));
  tools.append(mkSelect("Sort", filters.sort,
    Object.entries(SORTS), "sort"));
  root.append(tools);

  const shown = applyFilters(window.__BF_ALL, filters);
  const heading = el("h2", "list-heading", shown.length + " deal" + (shown.length === 1 ? "" : "s") +
    (filters.q || filters.category !== "All" || filters.store !== "All" || filters.minOff > 0 ? " matching your filters" : ""));
  root.append(heading);
  if (shown.length === 0) {
    root.append(el("p", "empty", "Nothing matches those filters — try widening the discount or clearing the search."));
  } else {
    const grid = el("div", "grid");
    for (const d of shown) grid.append(dealCard(d));
    root.append(grid);
  }

  const foot = el("p", "list-foot",
    "All prices checked " + fmtChecked(CHECKED_AT) + " (UTC) and read at the store or in a deals source that names the store. " +
    "Sale prices run through " + SALE_ENDS + "; stores may sell out or change a price, so check the listing before you buy.");
  root.append(foot);
}

export function renderDetail(root, deal) {
  root.innerHTML = "";
  const back = el("a", "back", "← All deals");
  back.href = "#/";
  root.append(back);
  const wrap = el("section", "detail");
  const head = el("div", "card-head");
  head.append(el("span", "store-badge store-" + deal.store.toLowerCase().replace(" ", "-"), deal.store));
  head.append(verdictChip(deal));
  wrap.append(head);
  wrap.append(el("h2", "detail-title", deal.title));
  wrap.append(el("div", "card-cat", deal.category));
  const prices = el("div", "prices prices-big");
  prices.append(el("span", "price-now", fmtMoney(deal.price)));
  prices.append(el("span", "price-was", fmtMoney(deal.was)));
  prices.append(el("span", "off-badge", "-" + discountOf(deal) + "%"));
  wrap.append(prices);
  wrap.append(el("div", "saved", "You save " + fmtMoney(savedOf(deal)) + " off the usual price."));
  const verdictBox = el("div", "verdict-box");
  verdictBox.append(el("h3", null, "Is it really a deal? " + deal.verdict));
  verdictBox.append(el("p", null, deal.why));
  wrap.append(verdictBox);
  const facts = el("dl", "facts");
  const addFact = (k, v) => { facts.append(el("dt", null, k)); facts.append(el("dd", null, v)); };
  addFact("Store", deal.store);
  addFact("Sale price", fmtMoney(deal.price));
  addFact("Usual price", fmtMoney(deal.was));
  addFact("Discount", discountOf(deal) + "% off — save " + fmtMoney(savedOf(deal)));
  addFact("Price checked", fmtChecked(deal.checked));
  addFact("Where read", deal.source);
  addFact("Sale ends", SALE_ENDS);
  wrap.append(facts);
  const shop = el("a", "shop-btn shop-btn-big", "Shop at " + deal.store + " ↗");
  shop.href = deal.url;
  shop.target = "_blank";
  shop.rel = "noopener";
  wrap.append(shop);
  wrap.append(el("p", "detail-note", "The link opens the product's search at " + deal.store + " — the store's own listing shows the live price. Prices were read on 2026-11-28; a store may change one before you buy."));
  root.append(wrap);
}

export function renderCompare(root) {
  root.innerHTML = "";
  root.append(el("h2", null, "Same product, every store"));
  root.append(el("p", "compare-intro", "Where a deal runs at more than one store, here is the price side by side — the cheapest row wins, and a tie means you should buy where you hold credit."));
  for (const group of COMPARE_GROUPS) {
    const section = el("section", "compare-group");
    section.append(el("h3", null, group.product));
    const table = el("table", "compare-table");
    const headRow = el("tr");
    for (const h of ["Store", "Sale price", "Usual price", "Off", ""]) {
      headRow.append(el("th", null, h));
    }
    table.append(headRow);
    const best = Math.min(...group.rows.map((r) => r.price));
    for (const row of group.rows) {
      const tr = el("tr", row.price === best ? "best-row" : "");
      tr.append(el("td", null, row.store + (row.price === best ? " ★ cheapest" : "")));
      tr.append(el("td", "num", fmtMoney(row.price)));
      tr.append(el("td", "num", fmtMoney(row.was)));
      tr.append(el("td", "num", "-" + Math.round((1 - row.price / row.was) * 100) + "%"));
      const cell = el("td");
      const a = el("a", "mini-shop", "Shop ↗");
      a.href = row.url;
      a.target = "_blank";
      a.rel = "noopener";
      cell.append(a);
      tr.append(cell);
      table.append(tr);
    }
    section.append(table);
    section.append(el("p", "compare-note", group.note));
    root.append(section);
  }
  root.append(el("p", "list-foot", "Prices checked " + fmtChecked(CHECKED_AT) + " (UTC)."));
}
