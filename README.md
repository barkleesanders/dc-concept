# District Desk: an unofficial concept for DC's beta site

> **Not the DC government.** This is an independent design study. It is not run, reviewed or endorsed by the District of Columbia and uses no District seal or logo. Nothing you type or photograph is sent to the District. For real requests use [311.dc.gov](https://311.dc.gov/) or call 311; in an emergency call 911. Official site: [beta.dc.gov](https://beta.dc.gov/).

**Live:** https://dc-concept.barkleesanders.workers.dev

## What it does
- Service-first home with instant search over services, agencies, events and news
- One box to report a problem: 911 check first, then a route you confirm; optional photo that stays in your browser
- Demo case pages with short URLs (`/case/DEMO-1001`) and a status timeline
- Agency directory, events, news; interface strings in 7 languages (machine-written, unreviewed; page content is English)

Routing and agency mapping are a demo keyword table, not District rules.

## Compared with beta.dc.gov
| Measure | beta.dc.gov | This concept |
|---|---|---|
| Home: Lighthouse performance | 79 (range 53 to 93) | 83 (range 57 to 100) |
| Home: Lighthouse accessibility | 92 (range 92 to 92) | 100 (range 100 to 100) |
| Home: Largest contentful paint | 4.1 s (range 2.3 s to 7.5 s) | 1.4 s (range 0.9 s to 8.3 s) |
| Home: Total blocking time | 58 ms (range 44 ms to 2011 ms) | 4 ms (range 0 ms to 708 ms) |
| Home: Page weight | 2,275 kB (range 2,250 kB to 2,277 kB) | 16 kB (range 16 kB to 16 kB) |
| Home: Requests | 63 (range 62 to 68) | 6 (range 6 to 6) |
| Home: axe WCAG A/AA rules failing | listitem, target-size | 0 |
| Services: Lighthouse performance | 99 (range 58 to 100) | 99 (range 57 to 100) |
| Services: Lighthouse accessibility | 100 (range 100 to 100) | 100 (range 100 to 100) |
| Services: Largest contentful paint | 1.6 s (range 1.5 s to 7.3 s) | 1.7 s (range 1.4 s to 8.4 s) |
| Services: Total blocking time | 26 ms (range 24 ms to 63 ms) | 0 ms (range 0 ms to 13 ms) |
| Services: Page weight | 873 kB (range 873 kB to 893 kB) | 23 kB (range 23 kB to 24 kB) |
| Services: Requests | 31 (range 31 to 35) | 6 (range 6 to 6) |
| Services: axe WCAG A/AA rules failing | 0 | 0 |

Median of 9 Lighthouse mobile runs per page, same Mac and Chrome, 2026-12-29. The test machine was busy, so read the ranges. The concept does far less than the real site (no analytics, social feed or forms backend), which is a large part of why it is lighter. Automated checks do not prove accessibility.

## Data
Public pages of beta.dc.gov, snapshot 2026-12-29, read by following links at about one request per second. See [CENSUS.md](CENSUS.md) for what was and was not covered. No login, no scraping behind forms.

## Run it
```sh
npm install
npm test
npm run build && npx wrangler dev
node e2e/check.mjs http://localhost:8787 shots   # needs playwright, @axe-core/playwright
```
