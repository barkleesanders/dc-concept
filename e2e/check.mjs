// Browser gate: axe WCAG 2.2 AA, report flow, 320px overflow, console errors, screenshots. Usage: node check.mjs <base> <outdir>
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const failures = [], results = [];
const paths = ["/", "/services", "/services/birth-certificate", "/agencies", "/events", "/news", "/report", "/track", "/case/DEMO-1001", "/about", "/nope"];
for (const scheme of ["light", "dark"]) {
  for (const width of [1280, 320]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
    for (const p of paths) {
      const res = await page.goto(base + p, { waitUntil: "networkidle" });
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      results.push({ scheme, width, path: p, status: res.status(), violations: axe.violations.map((v) => `${v.id}:${v.nodes.length}`), overflow });
      if (res.status() !== (p === "/nope" ? 404 : 200)) failures.push(`${p} status ${res.status()}`);
      if (axe.violations.length) failures.push(`${scheme} ${width} ${p} axe ${axe.violations.map((v) => v.id)}`);
      if (overflow > 0) failures.push(`${width} ${p} overflows ${overflow}px`);
      if (scheme === "light" && ["/", "/report", "/case/DEMO-1001", "/services", "/about"].includes(p)) await page.screenshot({ path: `${out}/${p.replace(/\W+/g, "_") || "home"}-${width}.png` });
    }
    // Flow: search, emergency, route receipt, photo, demo case, language.
    await page.goto(base + "/");
    await page.fill("#q", "birth certificate");
    await page.locator("#results a").first().waitFor();
    await page.selectOption("#lang", "es");
    if (!(await page.textContent("h1")).includes("necesita")) failures.push("language switch did not apply");
    await page.selectOption("#lang", "en");
    await page.goto(base + "/report");
    await page.fill("#text", "there is a fire");
    await page.click("button[type=submit]");
    if (!(await page.textContent("#receipt")).includes("911")) failures.push("no 911 warning");
    await page.fill("#text", "big pothole outside");
    const png = await page.screenshot();
    await page.setInputFiles("#upload", { name: "p.png", mimeType: "image/png", buffer: png });
    await page.locator("#preview:not([hidden])").waitFor();
    await page.click("button[type=submit]");
    await page.getByRole("button", { name: "Create demo case" }).click();
    await page.waitForURL(/\/case\/DEMO-2001$/);
    if (!(await page.textContent("#case")).includes("Pothole repair") || !(await page.locator("#case img").count())) failures.push("case page missing report or photo");
    const axe = await new AxeBuilder({ page }).analyze();
    if (axe.violations.length) failures.push(`new case axe ${axe.violations.map((v) => v.id)}`);
    if (scheme === "light") await page.screenshot({ path: `${out}/flow-case-${width}.png` });
    if (errors.length) failures.push(`console: ${errors.slice(0, 5).join(" | ")}`);
    await ctx.close();
  }
}
await browser.close();
writeFileSync(`${out}/results.json`, JSON.stringify({ base, checks: results.length, failures, results }, null, 1));
console.log(`page checks: ${results.length}, failures: ${failures.length}`);
failures.forEach((f) => console.log("FAIL", f));
process.exit(failures.length ? 1 : 0);
