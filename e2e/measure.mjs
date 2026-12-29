// Same-machine measurement of one page: Lighthouse (mobile default), axe, weight. Usage: node measure.mjs <url> <out.json>
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import lighthouse from "lighthouse";
import { writeFileSync } from "node:fs";
const [url, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: process.env.CHANNEL, args: ["--remote-debugging-port=9222"] });
const page = await (await browser.newContext()).newPage();
const res = await page.goto(url, { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(3000);
const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
const runs = [];
for (let i = 0; i < 3; i++) {
  const { lhr } = await lighthouse(url, { port: 9222, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices"] });
  const n = (id) => lhr.audits[id].numericValue;
  runs.push({ perf: lhr.categories.performance.score * 100, a11y: lhr.categories.accessibility.score * 100, bp: lhr.categories["best-practices"].score * 100, lcp: n("largest-contentful-paint"), tbt: n("total-blocking-time"), bytes: n("total-byte-weight"), requests: lhr.audits["network-requests"].details.items.length, error: lhr.runtimeError?.code });
}
const mid = Object.fromEntries(Object.keys(runs[0]).map((k) => [k, runs.map((r) => r[k]).sort((a, b) => a - b)[1]]));
writeFileSync(out, JSON.stringify({ url, at: new Date().toISOString(), status: res.status(), title: await page.title(), axeRules: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), median: mid, runs }, null, 1));
console.log(url, res.status(), JSON.stringify(mid), "axe", axe.violations.length);
await browser.close();
