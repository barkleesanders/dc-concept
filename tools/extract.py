#!/usr/bin/env python3
"""Turn a census directory (crawl.json + saved pages) into data/dc.json. Usage: extract.py <census_dir> <out.json>"""
import collections, html, json, re, sys

src, out = sys.argv[1], sys.argv[2]
crawl = json.load(open(f"{src}/crawl.json"))
B = "https://beta.dc.gov"

def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()

def page(path):
    name = re.sub(r"[^a-z0-9]+", "_", path.lower()).strip("_") or "home"
    try:
        s = open(f"{src}/{name}.html", encoding="utf-8", errors="replace").read()
    except OSError:
        return ""
    m = re.search(r"(?s)<main.*?</main>", s)
    return re.sub(r"(?s)<(script|style|svg).*?</\1>", "", m.group(0) if m else s)

def paragraphs(m):
    m = m.split("c-feedback")[0]
    return [p for p in (clean(x) for x in re.findall(r"(?s)<p[^>]*>(.*?)</p>", m)) if p]

def clip(s, n=220):
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"

def absolute(u):
    return B + u if u.startswith("/") else u

services, events, news = [], [], {}
# Card blurbs on the services listing are the best one-line summaries.
listing = page("/services")
blurbs = {}
for h, p in re.findall(r"(?s)<h3[^>]*>(.*?)</h3>\s*(?:<div[^>]*>\s*)*<p[^>]*>(.*?)</p>", listing):
    blurbs[clean(h)] = clean(p)

for r in crawl["pages"]:
    path = r["path"]
    if r["status"] != 200 or "?" in path:
        continue
    m = page(path)
    title = r["h1"]
    if not title:
        continue
    ps = paragraphs(m)
    pills = [(clean(t), absolute(html.unescape(u))) for u, t in
             re.findall(r'(?s)<a href="([^"]+)"[^>]*class="c-link-pill[^"]*"[^>]*>(.*?)</a>', m)]
    if re.fullmatch(r"/services/[^/]+", path):
        services.append({"slug": path.rsplit("/", 1)[1], "title": title,
                         "summary": clip(blurbs.get(title) or (ps[0] if ps else "")),
                         "actions": [{"label": t, "url": u} for t, u in pills if t and u.startswith("http")][:4],
                         "source": B + path})
    elif re.fullmatch(r"/events/[^/]+", path):
        when = next((p for p in ps if re.search(r"(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d\d", p) and len(p) < 120 and p != title), "")
        where = ps[ps.index(when) + 1] if when and ps.index(when) + 1 < len(ps) else ""
        events.append({"title": title, "when": when, "where": where if len(where) < 80 else "", "source": B + path})
    elif re.fullmatch(r"/news/[^/]+", path):
        t = re.search(r'<time datetime="([0-9-]{10})', m)
        news[path] = {"title": title, "date": t.group(1) if t else "", "source": B + path}

for art in re.findall(r"(?s)<article.*?</article>", page("/news")):
    h = re.search(r"(?s)<h3[^>]*>(.*?)</h3>", art)
    t = re.search(r'<time datetime="([0-9-]{10})', art)
    u = re.search(r'href="(/news/[^"]+)"', art)
    if h and t and u:
        news[u.group(1)] = {"title": clean(h.group(1)), "date": t.group(1), "source": B + u.group(1)}

agencies = []
for u, t in re.findall(r'(?s)<a[^>]+href="(https?://[^"]+)"[^>]*>(.*?)</a>', page("/agency-directory")):
    name = clean(t).strip("* ")
    if name:
        agencies.append({"name": name, "url": html.unescape(u)})

statuses = collections.Counter(str(r["status"]) for r in crawl["pages"])
sections = collections.Counter(r["path"].split("?")[0].split("/")[1] or "home" for r in crawl["pages"] if r["status"] == 200)
external = sorted({re.sub(r"^https?://([^/]+).*", r"\1", l) for r in crawl["pages"] for l in r["all_links"] if l.startswith("http")})
data = {
    "asof": crawl.get("asof", "")[:10] or "2026-12-29",
    "census": {"pages_fetched": len(crawl["pages"]), "statuses": statuses, "sections": dict(sections.most_common()),
               "unfetched": len(crawl.get("unfetched", [])), "external_hosts": len(external),
               "method": "link crawl from public pages; sitemap.xml returned HTTP 403"},
    "services": sorted(services, key=lambda s: s["title"].lower()),
    "agencies": sorted(agencies, key=lambda a: a["name"].lower()),
    "events": sorted(events, key=lambda e: e["title"].lower()),
    "news": sorted(news.values(), key=lambda n: n["date"], reverse=True)[:60],
}
json.dump(data, open(out, "w"), indent=1, ensure_ascii=False)
print({k: len(data[k]) for k in ("services", "agencies", "events", "news")}, data["census"])
