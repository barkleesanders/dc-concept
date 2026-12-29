// Static site generator: data/dc.json + static/ -> dist/. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from "node:fs";

const data = JSON.parse(readFileSync("data/dc.json", "utf8"));
const REPO = "https://github.com/barkleesanders/dc-concept";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (k, en) => `<span data-i18n="${k}">${en}</span>`;
const NAV = [["services", "/services", "Services"], ["report", "/report", "Report a problem"], ["track", "/track", "Track a case"], ["agencies", "/agencies", "Agencies"], ["events", "/events", "Events"], ["news", "/news", "News"], ["about", "/about", "About"]];

function write(path, title, desc, body) {
  const file = `dist/${path}.html`;
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  const nav = NAV.map(([k, href, label]) => `<a href="${href}"${path === href.slice(1) ? ' aria-current="page"' : ""}>${t(k, label)}</a>`).join("");
  writeFileSync(file, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · DC services concept (unofficial)</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/app.css"></head><body>
<a class="skip" href="#main">Skip to main content</a>
<aside class="concept" aria-label="Notice"><div class="wrap">${t("concept", "Unofficial concept. Not the DC government. Nothing you enter is sent to the District.")} <a href="https://beta.dc.gov/">Official site: beta.dc.gov</a></div></aside>
<header class="top"><div class="wrap"><a class="brand" href="/">District Desk</a><nav aria-label="Main">${nav}</nav>
<label class="skip" for="lang">Language</label><select id="lang" aria-label="Language"></select></div></header>
<main id="main" class="wrap">${body}</main>
<footer><div class="wrap"><p>An independent design study by a resident-tech builder. <a href="${REPO}">Source code</a>. Service, agency, event and news text comes from public pages on <a href="https://beta.dc.gov/">beta.dc.gov</a>, snapshot ${esc(data.asof)}; check the official page before you act. ${t("note", "Page content is in English.")}</p>
<p>Emergency: call 911. Real DC non-emergency requests: call 311 or use <a href="https://311.dc.gov/">311.dc.gov</a>.</p></div></footer>
<script type="module" src="/app.js"></script></body></html>`);
}

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("static", "dist", { recursive: true });

const by = Object.fromEntries(data.services.map((s) => [s.slug, s]));
const card = (s) => `<li class="card"><h3><a href="/services/${esc(s.slug)}">${esc(s.title)}</a></h3><p>${esc(s.summary)}</p></li>`;
// Winter list for this snapshot; missing slugs are skipped, never invented.
const season = ["cold-weather-information", "snow-emergency", "emergency-shelters", "winter-wellness", "tis-season-recycle", "bulk-trash-collection", "residential-parking-permits", "benefits-assistance"].map((s) => by[s]).filter(Boolean);
const popular = ["birth-certificate", "building-permit", "business-license", "marriage-license", "unemployment-compensation", "vehicle-registration"].map((s) => by[s]).filter(Boolean);
const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const newsRow = (n) => `<li><a href="${esc(n.source)}">${esc(n.title)}</a><p class="meta">${n.date ? day(n.date) : ""}</p></li>`;
const eventRow = (e) => `<li><a href="${esc(e.source)}">${esc(e.title)}</a><p class="meta">${esc([e.when, e.where].filter(Boolean).join(" · "))}</p></li>`;

write("index", "Home", "Find a DC service, report a street problem, or track a demo case.", `
<section class="hero"><h1>${t("help", "What do you need today?")}</h1>
<form role="search"><label for="q">${t("search", "Search services, agencies, news")}</label><input id="q" type="search" autocomplete="off"></form>
<p id="count" class="meta" role="status"></p><ul id="results" class="rows"></ul>
<div class="actions"><a class="btn" href="/report">${t("report", "Report a problem")}</a><a class="btn ghost" href="/track">${t("track", "Track a case")}</a><a class="btn ghost" href="https://311.dc.gov/">311.dc.gov</a></div></section>
<h2>This winter</h2><ul class="grid">${season.map(card).join("")}</ul>
<h2>Often needed</h2><ul class="grid">${popular.map(card).join("")}</ul>
<p><a href="/services">All ${data.services.length} services</a></p>
<h2>Latest from the District</h2><ul class="rows">${data.news.slice(0, 5).map(newsRow).join("")}</ul>`);

write("services", "Services", "All DC services in this snapshot, filterable.", `
<h1>${t("services", "Services")}</h1><label for="filter">Filter the list</label><input id="filter" type="text" autocomplete="off">
<p id="filtercount" class="meta" role="status"></p>
<ul class="rows">${data.services.map((s) => `<li data-row><a href="/services/${esc(s.slug)}">${esc(s.title)}</a><p class="meta">${esc(s.summary)}</p></li>`).join("")}</ul>`);

for (const s of data.services) {
  write(`services/${s.slug}`, s.title, s.summary, `
<p><a href="/services">All services</a></p><h1>${esc(s.title)}</h1><p>${esc(s.summary)}</p>
<div class="actions">${s.actions.map((a) => `<a class="btn" href="${esc(a.url)}">${esc(a.label)}</a>`).join("")}<a class="btn ghost" href="${esc(s.source)}">Full official page</a></div>`);
}

write("agencies", "Agencies", "Directory of DC agencies and offices.", `
<h1>${t("agencies", "Agencies")}</h1><label for="filter">Filter the list</label><input id="filter" type="text" autocomplete="off">
<p id="filtercount" class="meta" role="status"></p>
<ul class="rows">${data.agencies.map((a) => `<li data-row><a href="${esc(a.url)}">${esc(a.name)}</a></li>`).join("")}</ul>`);
const ends = (e) => { const d = e.when.match(/[A-Z][a-z]+ \d{1,2}, 20\d\d/g); return d ? new Date(`${d.at(-1)} 23:59 UTC`).toISOString().slice(0, 10) : ""; };
const list = (title, rows) => rows.length ? `<h2>${title}</h2><ul class="rows">${rows.map(eventRow).join("")}</ul>` : "";
write("events", "Events", "Events listed on beta.dc.gov.", `<h1>${t("events", "Events")}</h1><p class="meta">As of ${esc(data.asof)}. Check the official page for changes.</p>
${list("Now and upcoming", data.events.filter((e) => ends(e) >= data.asof).sort((a, b) => ends(a).localeCompare(ends(b))))}
${list("Date not stated", data.events.filter((e) => !ends(e)))}
${list("Already ended", data.events.filter((e) => ends(e) && ends(e) < data.asof))}`);
write("news", "News", "Recent District news.", `<h1>${t("news", "News")}</h1><ul class="rows">${data.news.map(newsRow).join("")}</ul>`);

write("report", "Report a problem", "One box, one photo, a clear route. Demo only.", `
<h1>${t("report", "Report a problem")}</h1><ol class="steps"><li>Describe it</li><li>See where it would go</li><li>You confirm</li></ol>
<p><strong>Demo: nothing is sent to DC.</strong> In an emergency call <a href="tel:911">911</a>.</p>
<form id="reportform" novalidate>
<label for="text">What happened?</label><textarea id="text" maxlength="500" placeholder="Big pothole outside my building"></textarea>
<p><label for="place">Where? (optional)</label><input id="place" type="text" maxlength="120" autocomplete="off"></p>
<p><label for="camera">Take a photo (optional)</label><input id="camera" type="file" accept="image/*" capture="environment"></p>
<p><label for="upload">Or choose one</label><input id="upload" type="file" accept="image/*"></p>
<p id="photostatus" class="meta" role="status"></p><img id="preview" class="photo" alt="Your photo preview" hidden>
<p><button type="submit">Find where it goes</button></p></form>
<section id="receipt" class="receipt" tabindex="-1" aria-live="polite" hidden></section>
<noscript><p>This demo needs JavaScript. For a real request use <a href="https://311.dc.gov/">311.dc.gov</a>.</p></noscript>`);

write("track", "Track a case", "Look up a demo case.", `
<h1>${t("track", "Track a case")}</h1><form id="lookup"><label for="caseid">Case number</label><input id="caseid" type="text" placeholder="DEMO-1001" autocomplete="off"><p><button type="submit">Open case</button></p></form>
<p id="lookupmsg" role="status"></p><h2>Cases on this device and samples</h2><ul id="tracklist" class="rows"></ul>`);
write("case", "Demo case", "A demo case page.", `<article id="case"><h1>Demo case</h1><p>Loading. This page needs JavaScript.</p></article>`);
write("404", "Page not found", "Page not found.", `<h1>Page not found</h1><p><a href="/">Start from the home page</a> or <a href="/services">browse services</a>.</p>`);

let compare = null;
try { compare = JSON.parse(readFileSync("data/compare.json", "utf8")); } catch (e) { if (e.code !== "ENOENT") throw e; }
write("about", "About this concept", "What this is, what it is not, and how it compares.", `
<h1>${t("about", "About")}</h1>
<p>This is an unofficial concept for how <a href="https://beta.dc.gov/">beta.dc.gov</a> could put tasks first. It is not run, reviewed or endorsed by the District of Columbia, and it uses no District seal or logo.</p>
<h2>What is real and what is demo</h2><ul><li>Real: service, agency, event and news text from public pages, snapshot ${esc(data.asof)}.</li><li>Demo: reporting, routing, case numbers and status. Nothing leaves your browser.</li><li>Interface translations are machine-written and not yet reviewed by native speakers.</li></ul>
<h2>Census</h2><p>${data.census.pages_fetched} public pages read by following links (the sitemap returned HTTP 403). ${data.services.length} services, ${data.agencies.length} agencies, ${data.events.length} events, ${data.news.length} news items.</p>
${compare ? `<h2>Measured comparison</h2><p class="meta">${esc(compare.method)}</p><div class="scroll" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr><th scope="col">Measure</th><th scope="col">beta.dc.gov</th><th scope="col">This concept</th></tr></thead><tbody>${compare.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table></div>` : ""}`);

const index = [
  ...data.services.map((s) => ({ t: s.title, d: s.summary, u: `/services/${s.slug}`, k: "Service" })),
  ...data.agencies.map((a) => ({ t: a.name, d: "", u: a.url, k: "Agency" })),
  ...data.events.map((e) => ({ t: e.title, d: e.when, u: e.source, k: "Event" })),
  ...data.news.map((n) => ({ t: n.title, d: n.date, u: n.source, k: "News" })),
];
writeFileSync("dist/search.json", JSON.stringify(index));
writeFileSync("dist/icon.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0a5a63"/><path d="M8 9h16v4H8zm0 6h11v4H8zm0 6h14v3H8z" fill="#f2b134"/></svg>');
writeFileSync("dist/robots.txt", "User-agent: *\nDisallow: /\n");
console.log(`built ${data.services.length + 11} pages, ${index.length} search rows`);
