# Bargain Beacon — Real Black Friday Deals, Checked Today

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kuroro0125/makefun-blackfriday-deals/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kuroro0125/makefun-blackfriday-deals/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A static Black Friday and Cyber Monday deal finder. **33 real deals** from
Amazon, Best Buy, Target and Walmart — every price checked on 2026-11-28
at the store or in a deals source that names the store, and each deal
carries an honest verdict: **NEW LOW** (lowest price ever tracked),
**STRONG** (a big cut at or below its recent average) or **ROUTINE**
(a real discount, but small or seen cheaper before).

## What it does

- **Search and filters that work** — by text, category, store, minimum
  discount, and five sorts (best deal, biggest $ saved, biggest % off,
  lowest price, new lows first). Filter state lives in the URL hash, so a
  filtered view is a shareable link.
- **Every deal shows the whole story** — product, store, sale price, usual
  price, % off, $ saved, the verdict with its evidence, the store link,
  and when and where the price was checked.
- **Compare stores** — the same product (AirPods Pro 3, the Switch 2
  bundle, the DualSense controller) priced side by side at every store
  that carries the deal, with the cheapest row marked.
- **Deal pages** — one page per deal with the full fact sheet: prices,
  verdict reasoning, check time and source, and the store link.
- **Phone layout** — single-column cards, compact compare table, readable
  type and contrast.

## How it is built

Plain static files under `app/` — no build step, no framework, no network
request. The deals live in `app/data.js`; `app/filters.js` holds the
search/filter/sort logic; `app/views.js` renders the list, detail and
compare views; `app/main.js` routes on the hash. Serve `app/` with any
static server and open `index.html`.

```sh
# serve locally, then open http://localhost:8080
python3 -m http.server 8080 --directory app
```

## Handing it in

`main.ts` (Node 22, standard library only) copies `app/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored `vendor/makefun-frontend.ts` library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Sources

Prices were read on 2026-11-28 from CNN Underscored, The Shortcut,
Product Bible, PopSci, TradingView / Benzinga, 9to5Google, ClarkDeals and
SaleBandit — each deal names its source on its card. Prices may change or
sell out; the site says when each was checked.
