# DEALDROP — Black Friday + Cyber Monday 2026

[![Rank](https://make.fun/badge/black-friday-deal-finder-01/nemesisbug/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/nemesisbug/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A deal finder for Black Friday + Cyber Monday 2026 that only lists deals that
are actually deals. **33 real deals**, every price read at its store (or in a
deals roundup naming the store) on **28 Nov 2026**, each with an honest
verdict — NEW LOW, STRONG, GOOD or ROUTINE — and the evidence behind it,
including the two that are not worth rushing for.

- **Search + filters that work:** text search, category, store, minimum
  discount, verdict — plus sorting by best deal, biggest % off, biggest
  $ saving, or price. Every view is a plain link (`?cat=TVs&sort=discount`).
- **Honest signals:** 10 new all-time lows, 9 strong cuts, 11 good cuts and
  2 routine ones. The average discount across all 33 deals is 38%; the
  biggest single saving is $1,700 (Hisense 98" QD5 TV).
- **Cross-store checks:** the MacBook Air 13" (M5) is $1,049 at Best Buy but
  $999 at Amazon; the Kindle Paperwhite is $129.99 at Amazon, Best Buy and
  Target alike. The site says so on the card.
- **Static only:** no build step, no network requests, system fonts. Serve
  `app/` with any static server and open `index.html` on desktop or phone.

## Run it

```sh
node --version   # 22 or later
npx serve app    # or: python3 -m http.server -d app 8080
```

Then open http://localhost:8080 (or :3000 for `serve`).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## Screenshots

`screenshots/` holds 4 real renders of the site: the cover (all deals, best
first), the new-lows-only view, the biggest-%-off sort, and a phone-size view
(390px wide). Each is a PNG under 256 KiB.

## How prices were checked

Every deal's card prints its check date (28 Nov 2026) and its source: the
store's own product page where possible, otherwise a dated deals roundup
(The Shortcut, PopSci, The Verge, DealNews, 9to5Toys, DealsSpy, The Post
Flow, Digital Trends, Gizmodo, TrackPin, DansDeals, Slickdeals,
blackfriday.com). Prices move fast in a sale — the site tells shoppers to
confirm on the store page before buying.
