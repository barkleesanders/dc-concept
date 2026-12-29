# sitemap-decompile: beta.dc.gov census (as of 2026-12-29)
Method: polite link crawl (about 1 req/s, robots.txt honored) from Oracle. `sitemap.xml` returned HTTP 403 (DC web application firewall, "Access is Blocked"), so this is NOT a sitemap census and pages no link reaches are missed. Wayback's index call was rate-limited (429). No block was routed around.
Counts (census/crawl.json): 471 pages fetched: 391 = 200, 78 = 503 (all under /mayor, same after one retry), 2 = 404. 423 queued links left unfetched (news articles). /search is disallowed by robots and was not crawled.
Sections fetched: news 194, services 111, topics 34, events 18, neighborhoods 9, taxonomy 5, other 20. Extracted: 105 services, 67 agencies, 17 events, 60 news items (site/data/dc.json). 217 distinct external hosts linked.

## Feature inventory (observed)
| Feature | Evidence URL | Note |
|---|---|---|
| Home: search, today/weather card, service status (311, DMV, trash, parking, Metro, roads), popular services by audience, mayor block, social feed | https://beta.dc.gov/ | |
| Search with suggested queries and questions | https://beta.dc.gov/search?key=School%20Calendars%20and%20Holidays | link observed, results not crawled |
| Services list with keyword filter, agency/topic/season facets, sort, load more | https://beta.dc.gov/services | |
| Browse by action (apply / check status), life change, role | https://beta.dc.gov/roles/job-seeker | |
| Agency directory | https://beta.dc.gov/agency-directory | 67 external agency links |
| Events list and detail | https://beta.dc.gov/events | |
| News with type/topic/agency filters and paging | https://beta.dc.gov/news | |
| Neighborhoods / ANC finder | https://beta.dc.gov/neighborhoods | |
| 311 hand-off (no in-page report form) | https://311.dc.gov/ | service card links out |
| Translate toggle in header | https://beta.dc.gov/ | provider not identified |
| Page feedback widget (yes/no, comment, email) | https://beta.dc.gov/services | Drupal webform |
| Beta feedback survey, 8 questions, reCAPTCHA | https://octo.dc.gov/page/betadcgov-website-feedback | SeamlessDocs iframe; s.dc.gov/beta-redesign-public-feedback 308s here |
| Accessibility policy page | https://beta.dc.gov/dcgov-accessibility-policy | |

## Tech stack (observed in headers and markup)
Drupal 11 (meta generator), jQuery 4.0.0, Cloudflare in front of Varnish, `x-ah-environment: prod` (inference: Acquia hosting), Google Tag Manager GTM-NXP2FJ3N, juicer.io social embed, govDelivery overlay. Homepage HTML 140 KB; 16 external/script tags; all 16 <img> have alt.
Performance and accessibility numbers: see lanes/ship-public/evidence (same-machine measurement).
