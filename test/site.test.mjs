import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { route, RULES } from "../static/route.js";
import { strings, names } from "../static/i18n.js";
import worker from "../src/worker.js";

execFileSync("node", ["build.mjs"]);
const data = JSON.parse(readFileSync("data/dc.json", "utf8"));
const pages = readdirSync("dist", { recursive: true }).filter((f) => f.endsWith(".html"));

test("emergency wording wins over any service rule", () => {
  for (const t of ["there is a fire by the pothole", "smell of gas in my apartment", "someone has a gun", "downed power line on the sidewalk", "a man with a knife", "hay un incendio"]) assert.equal(route(t).kind, "emergency", t);
});
test("emergency check catches common word forms, not just exact words", () => {
  for (const t of [
    "someone was stabbed next to the pothole", "a man was shot on the sidewalk", "he overdosed on the sidewalk",
    "I heard gunshots near the tree", "she stopped breathing in the apartment", "someone is breaking in to my apartment",
    "there was a stabbing at the bus stop", "two guys with guns by the curb", "knives left on the sidewalk",
    "a person overdosing near the trash", "my neighbor cannot breathe", "I can't breathe", "I can\u2019t breathe",
    "someone broke in last night", "she was assaulted by the streetlight", "a man collapsed on the sidewalk",
  ]) assert.equal(route(t).kind, "emergency", t);
});
test("everyday phrases are not mistaken for emergencies", () => {
  for (const t of [
    "the fire hydrant is leaking", "need a flu shot clinic", "screenshot of the pothole", "booster shots at the clinic",
    "the curb broke in half", "Big pothole outside", "streetlight is out",
  ]) assert.notEqual(route(t).kind, "emergency", t);
});
test("routes plain reports and asks when unsure", () => {
  assert.equal(route("Big pothole outside").rule.id, "pothole");
  assert.notEqual(route("the fire hydrant is leaking").kind, "emergency");
  assert.equal(route("streetlight is out").rule.id, "streetlight");
  assert.equal(route("something odd happened").kind, "ask");
  assert.equal(route("we celebrate on my street").kind, "ask", "no substring match for rat");
  assert.equal(route("trash dumped by a tree").strong, false);
  assert.ok(RULES.length >= 10);
});
test("every language has every interface string", () => {
  for (const lang of Object.keys(names)) for (const k of Object.keys(strings.en)) assert.ok(strings[lang]?.[k], `${lang}.${k}`);
});
test("pages have one h1, a main landmark, lang, skip link and concept notice", () => {
  assert.ok(pages.length > 50);
  for (const f of pages) {
    const s = readFileSync(`dist/${f}`, "utf8");
    assert.equal(s.match(/<h1[\s>]/g)?.length, 1, `${f} h1`);
    for (const need of ['<html lang="en">', '<main id="main"', 'href="#main"', "Unofficial concept", 'content="noindex"']) assert.ok(s.includes(need), `${f} lacks ${need}`);
    assert.ok(!/\sstyle="|<script>(?!<)/.test(s), `${f} has inline style or script (CSP)`);
  }
});
test("internal links resolve", () => {
  for (const f of pages) for (const [, u] of readFileSync(`dist/${f}`, "utf8").matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
    const path = u === "/" ? "index" : u.slice(1);
    assert.ok(existsSync(`dist/${path}`) && path.includes(".") || existsSync(`dist/${path}.html`), `${f} -> ${u}`);
  }
});
test("snapshot links are https and every service points back to the official page", () => {
  assert.ok(data.services.length >= 60);
  for (const s of data.services) assert.ok(s.source.startsWith("https://beta.dc.gov/services/"));
  for (const u of [...data.agencies.map((a) => a.url), ...data.services.flatMap((s) => s.actions.map((a) => a.url))]) assert.match(u, /^https?:\/\//);
});
test("worker adds headers, serves case shell, refuses writes", async () => {
  const seen = [];
  const env = { ASSETS: { fetch: async (r) => { seen.push(new URL(r.url).pathname); return new Response("ok"); } } };
  const res = await worker.fetch(new Request("https://x.test/case/DEMO-1001"), env);
  assert.equal(seen[0], "/case");
  assert.match(res.headers.get("content-security-policy"), /script-src 'self'/);
  await worker.fetch(new Request("https://x.test/case/../../etc"), env);
  assert.notEqual(seen[1], "/case");
  assert.equal((await worker.fetch(new Request("https://x.test/", { method: "POST" }), env)).status, 405);
});
