import { strings, names } from "./i18n.js";
import { route, RULES } from "./route.js";

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null));
  return n;
};
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};

// Language: interface strings only.
const picker = $("#lang");
function applyLang(l) {
  const s = strings[l] || strings.en;
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = s[n.dataset.i18n]; n.lang = l; });
  document.querySelectorAll("[data-i18n-ph]").forEach((n) => { n.placeholder = s[n.dataset.i18nPh]; });
}
if (picker) {
  for (const [code, name] of Object.entries(names)) picker.append(el("option", { value: code, textContent: name, lang: code }));
  picker.value = store.get("lang", "en");
  applyLang(picker.value);
  picker.addEventListener("change", () => { store.set("lang", picker.value); applyLang(picker.value); });
}

// Instant search over the static index.
const q = $("#q");
if (q) {
  const out = $("#results"), count = $("#count");
  let index;
  const load = () => (index ||= fetch("/search.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  const run = async () => {
    const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { out.replaceChildren(); count.textContent = ""; return; }
    let rows;
    try { rows = await load(); } catch { index = null; count.textContent = "Search could not load. Browse the lists instead."; return; }
    const hits = rows
      .map((r) => {
        const title = r.t.toLowerCase(), all = `${title} ${r.d.toLowerCase()}`;
        return terms.every((t) => all.includes(t)) ? { r, score: terms.filter((t) => title.includes(t)).length * 10 + (r.k === "Service" ? 1 : 0) } : null;
      })
      .filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    out.replaceChildren(...hits.map(({ r }) => el("li", {}, el("a", { href: r.u, textContent: r.t }), el("p", { className: "meta", textContent: `${r.k} · ${r.d}`.replace(/ · $/, "") }))));
    count.textContent = hits.length ? `${hits.length} result${hits.length > 1 ? "s" : ""}` : "No results. Try a shorter word, or report it in your own words.";
  };
  q.addEventListener("focus", () => load().catch(() => { index = null; }), { once: true });
  q.addEventListener("input", run);
  q.form?.addEventListener("submit", (e) => { e.preventDefault(); run().then(() => $("a", out)?.focus()); });
  if (q.value) run();
}

// Service list filter.
const filter = $("#filter");
if (filter) {
  filter.addEventListener("input", () => {
    const t = filter.value.toLowerCase();
    let n = 0;
    document.querySelectorAll("[data-row]").forEach((li) => { li.hidden = !li.textContent.toLowerCase().includes(t); if (!li.hidden) n++; });
    $("#filtercount").textContent = `${n} shown`;
  });
}

// Demo cases live only in this browser.
const SEEDS = [
  { id: "DEMO-1001", type: "pothole", text: "Deep pothole in the right lane (sample data).", place: "Sample Block of Example St NW", created: "2026-12-20T15:00:00Z", stage: 3 },
  { id: "DEMO-1002", type: "streetlight", text: "Streetlight out on the corner (sample data).", place: "Sample corner, Ward 6", created: "2026-12-26T23:10:00Z", stage: 2 },
  { id: "DEMO-1003", type: "dumping", text: "Mattress left in the alley (sample data).", place: "Sample alley, Ward 8", created: "2026-12-28T13:30:00Z", stage: 1 },
];
const STAGES = ["Received", "Routed to agency", "Work scheduled", "Closed"];
const cases = () => [...store.get("cases", []), ...SEEDS];
const ruleFor = (id) => RULES.find((r) => r.id === id) || { name: "Other request", to: "311" };

const form = $("#reportform");
if (form) {
  const receipt = $("#receipt"), text = $("#text");
  let photo = null;
  for (const input of form.querySelectorAll("input[type=file]")) {
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const img = await createImageBitmap(file, { imageOrientation: "from-image" });
        const k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        photo = c.toDataURL("image/jpeg", 0.8); // re-encoding drops EXIF location
        $("#preview").src = photo; $("#preview").hidden = false; $("#photostatus").textContent = "Photo added. It stays on this device.";
      } catch { photo = null; $("#photostatus").textContent = "That file could not be read as a photo."; }
    });
  }
  const show = (...kids) => { receipt.className = "receipt"; receipt.replaceChildren(...kids); receipt.hidden = false; receipt.focus(); };
  const create = (rule) => {
    const mine = store.get("cases", []);
    const id = `DEMO-${2001 + mine.length}`;
    const c = { id, type: rule.id, text: text.value.trim().slice(0, 500), place: $("#place").value.trim().slice(0, 120), created: new Date().toISOString(), stage: 1, photo };
    let ok = store.set("cases", [c, ...mine]);
    if (!ok) ok = store.set("cases", [{ ...c, photo: null }, ...mine]);
    if (ok) location.assign(`/case/${id}`);
    else show(el("p", { textContent: "This browser blocks storage, so the demo case cannot be saved. Nothing was sent anywhere." }));
  };
  const pick = (rules) => el("div", { className: "actions" }, ...rules.map((r) => el("button", { type: "button", className: "ghost", textContent: r.name, onclick: () => confirm(r, []) })));
  const confirm = (rule, matched, strong, others) => {
    const change = el("button", { type: "button", className: "ghost", textContent: "Not this?" });
    change.setAttribute("aria-expanded", "false");
    const list = pick(RULES.filter((r) => r.id !== rule.id)); list.hidden = true;
    change.onclick = () => { list.hidden = !list.hidden; change.setAttribute("aria-expanded", String(!list.hidden)); };
    show(
      el("p", { className: "pill", textContent: matched.length ? (strong ? "Strong match" : "Your call: more than one fits") : "You chose this" }),
      el("h2", { textContent: rule.name }),
      el("p", { textContent: `Would go to: ${rule.to} (demo mapping).${matched.length ? ` Matched words: ${matched.join(", ")}.` : ""}` }),
      el("div", { className: "actions" }, el("button", { type: "button", textContent: "Create demo case", onclick: () => create(rule) }), change),
      list,
    );
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = route(text.value);
    if (!text.value.trim()) { show(el("p", { textContent: "Say what happened in a few words first." })); return; }
    if (r.kind === "emergency") {
      show(el("h2", {}, el("strong", { textContent: "This may be an emergency. Call 911 now." })), el("p", { textContent: "This concept site cannot send help." }), el("div", { className: "actions" }, el("a", { className: "btn", href: "tel:911", textContent: "Call 911" })));
      receipt.classList.add("sos");
    } else if (r.kind === "ask") show(el("h2", { textContent: "Which one is closest?" }), el("p", { textContent: "If anyone is in danger, call 911. This demo reads English words only." }), pick(r.choices));
    else confirm(r.rule, r.matched, r.strong, r.others);
  });
}

const view = $("#case");
if (view) {
  const id = location.pathname.split("/").pop().toUpperCase();
  const c = cases().find((x) => x.id === id);
  if (!c) view.replaceChildren(el("h1", { textContent: "No such case on this device" }), el("p", { textContent: "Demo cases are stored only in the browser that created them." }), el("p", {}, el("a", { href: "/track", textContent: "See the sample cases" })));
  else {
    const rule = ruleFor(c.type);
    document.title = `${c.id} · ${rule.name} (demo)`;
    const share = el("button", { type: "button", className: "ghost", textContent: "Copy case link" });
    share.onclick = async () => { try { await navigator.clipboard.writeText(location.href); share.textContent = "Link copied"; } catch { share.textContent = location.href; } };
    view.replaceChildren(
      el("p", { className: "pill", textContent: c.stage >= 3 ? "Closed" : "Open" }),
      el("h1", { textContent: rule.name }),
      el("p", { className: "meta", textContent: `${c.id} · Demo only, nothing was sent to DC` }),
      el("p", { textContent: c.text }),
      c.photo?.startsWith("data:image/jpeg") ? el("img", { className: "photo", src: c.photo, alt: "Photo attached to this demo case" }) : null,
      el("p", { textContent: `Where: ${c.place || "not given"}` }),
      el("p", { textContent: `Opened: ${new Date(c.created).toLocaleString()}` }),
      el("p", { textContent: `Handled by: ${rule.to} (demo mapping)` }),
      el("h2", { textContent: "Status" }),
      el("ol", { className: "timeline" }, ...STAGES.map((s, i) => el("li", { className: i <= c.stage ? "done" : "", textContent: `${s}${i <= c.stage ? " ✓" : " (not yet)"}` }))),
      el("div", { className: "actions" }, share),
    );
  }
}

const tracker = $("#tracklist");
if (tracker) {
  tracker.replaceChildren(...cases().map((c) => el("li", {}, el("a", { href: `/case/${c.id}`, textContent: `${c.id}: ${ruleFor(c.type).name}` }), el("p", { className: "meta", textContent: `${STAGES[c.stage]} · ${c.place || "no place given"}` }))));
  $("#lookup").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#caseid").value.trim().toUpperCase();
    if (/^DEMO-\d{4,6}$/.test(v)) location.assign(`/case/${v}`);
    else $("#lookupmsg").textContent = "Case numbers look like DEMO-1001.";
  });
}
