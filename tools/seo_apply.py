#!/usr/bin/env python3
"""제이픽 홈페이지 검색·AI 노출 설정 적용/점검.

원본은 seo/pages.json 하나뿐이다. 이 스크립트가 거기서
  - 각 공개 페이지 <head>의 SEO 블록(<!-- SEO:BEGIN --> ~ <!-- SEO:END -->)
  - sitemap.xml, robots.txt, llms.txt
를 만든다. 몇 번을 다시 돌려도 결과가 같다(이미 적용된 건 그대로 둠).

  python3 tools/seo_apply.py          # 적용
  python3 tools/seo_apply.py --check  # 바꾸지 않고 점검만 (빠진 페이지·누락 항목 보고)
"""
import html, json, os, re, sys
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, "seo/pages.json"), encoding="utf-8"))
SITE = CFG["site"].rstrip("/")
ORG = CFG["org"]
ORG_ID = SITE + "/#org"
SITE_ID = SITE + "/#website"
TODAY = datetime.now(ZoneInfo("Asia/Seoul")).strftime("%Y-%m-%d")
CHECK = "--check" in sys.argv
BEGIN, END = "<!-- SEO:BEGIN (tools/seo_apply.py가 관리 — 직접 고치지 말고 seo/pages.json 수정) -->", "<!-- SEO:END -->"
BLOCK_RE = re.compile(r"\r?\n?<!-- SEO:BEGIN.*?<!-- SEO:END -->\r?\n?", re.S)
problems, changed = [], []


def url(path):
    return SITE + ("/" if path == "/" else path)


def absu(p):
    return p if p.startswith("http") else SITE + "/" + p.lstrip("/")


def text(s):
    return html.unescape(re.sub(r"\s+", " ", s)).strip()


def head_of(s):
    i = s.lower().find("</head>")
    if i < 0:
        raise ValueError("</head> 없음")
    return s[:i], s[i:]


def meta_desc(head):
    m = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', head)
    return text(m.group(1)) if m else None


def org_node():
    return {
        "@type": "Organization", "@id": ORG_ID, "name": ORG["name"],
        "alternateName": ORG["alternateName"], "url": SITE + "/",
        "logo": absu(ORG["logo"]), "image": absu(ORG["image"]),
        "email": ORG["email"], "founder": {"@type": "Person", "name": ORG["founder"]},
        "description": ORG["description"], "areaServed": ORG["areaServed"],
        **({"disambiguatingDescription": ORG["spelling_note"]} if ORG.get("spelling_note") else {}),
        "sameAs": ORG["sameAs"],
        "knowsAbout": [n for n, _ in ORG["services"]],
        "hasOfferCatalog": {"@type": "OfferCatalog", "name": "JPHIC 서비스", "itemListElement": [
            {"@type": "Offer", "itemOffered": {"@type": "Service", "name": n, "description": d}}
            for n, d in ORG["services"]]},
    }


def jsonld(p, title, desc):
    u = url(p["path"])
    kind = p.get("type")
    if kind == "home":
        graph = [org_node(), {"@type": "WebSite", "@id": SITE_ID, "url": SITE + "/", "name": ORG["name"],
                              "inLanguage": "ko", "publisher": {"@id": ORG_ID}}]
    else:
        graph = [{"@type": "AboutPage" if kind == "about" else "WebPage", "@id": u + "#page", "url": u,
                  "name": title, "description": desc, "inLanguage": "ko",
                  "isPartOf": {"@id": SITE_ID}, "publisher": {"@id": ORG_ID},
                  **({"about": {"@id": ORG_ID}} if kind == "about" else {})}]
        if p.get("service"):
            graph.append({"@type": "Service", "@id": u + "#service", "name": p["service"], "url": u,
                          "description": desc, "provider": {"@id": ORG_ID}, "areaServed": "KR"})
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)


def apply_page(p):
    f = os.path.join(ROOT, p["file"])
    s0 = open(f, encoding="utf-8", newline="").read()
    s = BLOCK_RE.sub("", s0, count=1) if BEGIN.split(" (")[0] in s0 else s0
    head, rest = head_of(s)
    if re.search(r'<meta\s+name="robots"\s+content="[^"]*noindex', head):
        problems.append(f"{p['path']}: noindex인데 공개 목록에 있음")
    # 블록 밖의 canonical / og:url 은 블록으로 옮긴다 (www·슬래시 불일치 방지)
    head = re.sub(r'[ \t]*<link\s+rel="canonical"[^>]*>[ \t]*\r?\n?', "", head)
    head = re.sub(r'[ \t]*<meta\s+property="og:url"[^>]*>[ \t]*\r?\n?', "", head)
    head = re.sub(r'(<meta\s+property="og:image"\s+content=")(?!https?://)([^"]+)"',
                  lambda m: m.group(1) + absu(m.group(2)) + '"', head)
    if p.get("desc"):
        head = re.sub(r'[ \t]*<meta\s+name="description"[^>]*>[ \t]*\r?\n?', "", head)
    desc = p.get("desc") or meta_desc(head)
    if not desc:
        problems.append(f"{p['path']}: 설명문 없음 — pages.json에 desc 추가")
        desc = ""
    t = re.search(r"<title>(.*?)</title>", head, re.S)
    title = text(t.group(1)) if t else p.get("title", "")
    lines = [BEGIN, f'<link rel="canonical" href="{url(p["path"])}">',
             f'<meta property="og:url" content="{url(p["path"])}">']
    if p.get("type") == "home":  # 서치콘솔·서치어드바이저 소유권 확인 태그 (홈에만)
        for k, v in CFG.get("verification", {}).items():
            for vv in (v if isinstance(v, list) else [v]):  # 같은 검색엔진 코드가 여러 개일 수 있음 (www·www 없는 주소별)
                lines.append(f'<meta name="{k}" content="{vv}">')
    if p.get("desc"):
        lines.append(f'<meta name="description" content="{html.escape(desc, quote=True)}">')
    own_ld = "application/ld+json" in head
    if not (p.get("keep_own_jsonld") or own_ld):
        lines.append('<script type="application/ld+json">' + jsonld(p, title, desc) + "</script>")
    lines.append(END)
    nl = "\r\n" if "\r\n" in s0 else "\n"
    s = head.rstrip() + nl + nl.join(lines) + nl + rest
    p["_title"], p["_desc"] = title, desc
    if s != s0:
        changed.append(p["path"])
        if not CHECK:
            open(f, "w", encoding="utf-8", newline="").write(s)


def write(name, content):
    f = os.path.join(ROOT, name)
    old = open(f, encoding="utf-8").read() if os.path.exists(f) else None
    if old != content:
        changed.append(name)
        if not CHECK:
            open(f, "w", encoding="utf-8").write(content)


def main():
    pages = CFG["pages"]
    for p in pages:
        apply_page(p)

    # sitemap: 바뀐 페이지만 오늘 날짜, 나머지는 기존 날짜 유지
    old = {}
    sm = os.path.join(ROOT, "sitemap.xml")
    if os.path.exists(sm):
        for loc, lm in re.findall(r"<loc>(.*?)</loc>\s*<lastmod>(.*?)</lastmod>", open(sm, encoding="utf-8").read()):
            old[loc.rstrip("/") or loc] = lm
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for p in pages:
        u = url(p["path"])
        lm = TODAY if p["path"] in changed else old.get(u.rstrip("/") if p["path"] != "/" else SITE, TODAY)
        out.append(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{lm}</lastmod>\n"
                   f"    <changefreq>monthly</changefreq>\n    <priority>{p.get('priority', '0.6')}</priority>\n  </url>")
    out.append("</urlset>\n")
    write("sitemap.xml", "\n".join(out))

    bots = ["Googlebot", "Bingbot", "Yeti", "Daum", "GPTBot", "OAI-SearchBot", "ChatGPT-User",
            "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User",
            "Google-Extended", "Applebot", "Applebot-Extended"]
    dis = "".join(f"Disallow: {d}\n" for d in CFG["robots_disallow"])
    r = "# tools/seo_apply.py가 만듦 — 직접 고치지 말고 seo/pages.json 수정\n"
    r += "".join(f"User-agent: {b}\n" for b in bots) + "Allow: /\n" + dis + "\n"
    r += "User-agent: *\nAllow: /\n" + dis + f"\nSitemap: {SITE}/sitemap.xml\n"
    write("robots.txt", r)

    L = [f"# {ORG['name']}", "", f"> {ORG['description']}", "",
         *([f"> 표기 주의: {ORG['spelling_note']}", ""] if ORG.get("spelling_note") else []),
         f"- 홈페이지: {SITE}/", f"- 이메일: {ORG['email']}",
         f"- 상담: 카카오톡 오픈채팅 {ORG['sameAs'][0]}", "- 진행 방식: 상담 후 견적, 대행사 없이 대표 디자이너 직거래",
         "- 서비스 지역: 한국 전역(온라인 진행), 일본", "", "## 서비스", ""]
    L += [f"- **{n}**: {d}" for n, d in ORG["services"]]
    L += ["", "## 페이지", ""]
    L += [f"- [{p['_title']}]({url(p['path'])}): {p['_desc']}" for p in pages]
    write("llms.txt", "\n".join(L) + "\n")

    # 등록 안 된 새 페이지 찾기
    known = {p["file"] for p in pages}
    skip = {d.strip("/").split("%")[0] for d in CFG["robots_disallow"] + CFG["noindex_left_as_is"] + CFG.get("unlisted", [])}
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if not d.startswith(".") and d not in ("seo", "tools", "public", "img")]
        if "index.html" in fn:
            rel = os.path.relpath(os.path.join(dp, "index.html"), ROOT)
            top = rel.split(os.sep)[0]
            if rel not in known and top not in skip and rel != "index.html":
                problems.append(f"/{os.path.dirname(rel)}: pages.json에 없음 — 공개면 pages에, 비공개면 robots_disallow 또는 noindex_left_as_is에 추가")

    print(("[점검] 바뀔 것: " if CHECK else "[적용] 바뀐 것: ") + (", ".join(changed) or "없음"))
    for x in problems:
        print("  ! " + x)
    if CHECK and (changed or problems):
        sys.exit(1)


if __name__ == "__main__":
    main()
