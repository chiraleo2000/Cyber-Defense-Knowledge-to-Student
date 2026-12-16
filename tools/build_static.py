# -*- coding: utf-8 -*-
"""สร้างหน้า HTML แบบ static (pre-render) ต่อบทความจาก docs/content/*.md ลงใน docs/p/
พร้อม sitemap.xml เพื่อให้ Google/โซเชียลอ่านเนื้อหาได้โดยไม่ต้องรัน JavaScript
(เว็บหลักเป็น SPA ใช้ hash route `#/slug` ซึ่งเครื่องมือค้นหาไม่ index แยกหน้า)

ใช้:  pip install markdown   แล้วรัน   python tools/build_static.py
รันใหม่ทุกครั้งที่แก้ไฟล์ .md (ก่อนรัน tools/build_sw.py)
"""
import html
import os
import re
import sys
import urllib.parse

import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
CONTENT = os.path.join(DOCS, "content")
OUT = os.path.join(DOCS, "p")
BASE = "https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/"
OG_IMAGE = BASE + "icons/icon-512.png"

# ชื่อไฟล์ .md -> ชื่อไฟล์ ASCII (URL อ่านง่าย แชร์ได้ไม่เพี้ยน)
SLUGS = {
    "หน้าแรก": "home",
    "ข่าวล่าสุดและบทวิเคราะห์": "latest-news",
    "ถูกหลอกแล้วทำอย่างไร": "if-scammed",
    "รู้ทันสคริปต์มิจฉาชีพ": "scam-scripts",
    "ใช้บนมือถือ": "mobile",
    "คดีจริงในไทย": "thai-cases",
    "มุมมองระดับโลก": "global-view",
    "การวิเคราะห์สถานการณ์": "situation-analysis",
    "คู่มือรับมือ": "response-guide",
    "ข้อเสนอแนะเชิงนโยบาย": "policy-recommendations",
    "แหล่งที่มาของสื่อ": "media-sources",
    "แบบสำรวจความตระหนักรู้": "awareness-survey",
    "แผนพัฒนาต่อ": "roadmap",
    "ดาวน์โหลด": "downloads",
}

TEMPLATE = """<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — เช็คก่อนโอน</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="article">
<meta property="og:site_name" content="เช็คก่อนโอน">
<meta property="og:locale" content="th_TH">
<meta property="og:title" content="{title} — เช็คก่อนโอน">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#101a30">
<style>
body{{font-family:Sarabun,"Noto Sans Thai",Tahoma,system-ui,sans-serif;line-height:1.75;max-width:860px;margin:0 auto;padding:16px;color:#1a1f2e;background:#fffdf8}}
nav.top{{display:flex;flex-wrap:wrap;gap:8px 16px;padding:10px 0 14px;border-bottom:1px solid #ddd;margin-bottom:18px;font-size:.95rem}}
a{{color:#0b5aa8}} table{{border-collapse:collapse;display:block;overflow-x:auto}} td,th{{border:1px solid #ccc;padding:6px 8px;vertical-align:top}}
img{{max-width:100%;height:auto}} blockquote{{margin:1em 0;padding:.4em 1em;border-left:4px solid #c8862a;background:#faf3e4}}
footer{{margin-top:32px;padding-top:12px;border-top:1px solid #ddd;font-size:.9rem;color:#4a5568}}
</style>
</head>
<body>
<nav class="top" aria-label="เมนูหลัก">
<a href="{spa}">เปิดแบบเต็ม (เมนู/ค้นหา/ธีม)</a>
<a href="../webapp/">เว็บแอปประเมินความเสี่ยง</a>
<a href="index.html">สารบัญทุกหน้า</a>
<span>สายด่วน AOC <b>1441</b> / <b>191</b></span>
</nav>
<main>
{body}
</main>
<footer>โครงการ open source เพื่อการศึกษาและป้องกันภัยสาธารณะ · เนื้อหา CC BY 4.0 ·
<a href="https://github.com/chiraleo2000/Cyber-Defense-Knowledge-to-Student">GitHub</a></footer>
</body>
</html>
"""


def split_front_matter(text):
    text = text.lstrip("\ufeff")
    m = re.match(r"^---\s*\r?\n(.*?)\r?\n---\s*\r?\n", text, re.S)
    return (text[m.end():] if m else text)


def first_text(md_body):
    for line in md_body.splitlines():
        s = line.strip()
        if s and not s.startswith(("#", ">", "|", "-", "*", "!", "[")):
            s = re.sub(r"[*_`]|\[([^\]]*)\]\([^)]*\)", lambda m: m.group(1) or "", s)
            return s[:155]
    return "ศูนย์ข้อมูลภัยหลอกลวงไซเบอร์สำหรับนักศึกษาไทย"


def fix_links(body_html):
    def md_link(m):
        slug = urllib.parse.unquote(m.group(1))
        return 'href="%s.html"' % SLUGS[slug] if slug in SLUGS else m.group(0)
    body_html = re.sub(r'href="([^"#]+)\.md"', md_link, body_html)

    def rel(m):  # ลิงก์สัมพัทธ์ไปไฟล์ใน docs/ -> ต้องถอยออกจาก p/ หนึ่งชั้น
        u = m.group(2)
        if re.match(r"^(https?:|mailto:|tel:|#|\.\./|[^\"]*\.html$)", u):
            return m.group(0)
        return '%s="../%s"' % (m.group(1), u)
    return re.sub(r'(href|src)="([^"]+)"', rel, body_html)


def main():
    os.makedirs(OUT, exist_ok=True)
    pages = []
    for name in sorted(os.listdir(CONTENT)):
        if not name.endswith(".md"):
            continue
        slug = name[:-3]
        if slug not in SLUGS:
            sys.exit("ยังไม่มี ASCII slug สำหรับ: " + slug + " (เพิ่มใน SLUGS)")
        with open(os.path.join(CONTENT, name), encoding="utf-8") as f:
            body_md = split_front_matter(f.read())
        t = re.search(r"^#\s+(.+)$", body_md, re.M)
        title = re.sub(r"[*_`]", "", t.group(1)).strip() if t else slug
        body_html = fix_links(markdown.markdown(body_md, extensions=["tables", "fenced_code", "sane_lists"]))
        a = SLUGS[slug]
        url = BASE + "p/" + a + ".html"
        spa = "../#/" + urllib.parse.quote(slug)
        out = TEMPLATE.format(title=html.escape(title), desc=html.escape(first_text(body_md), quote=True),
                              url=url, img=OG_IMAGE, spa=spa, body=body_html)
        with open(os.path.join(OUT, a + ".html"), "w", encoding="utf-8", newline="\n") as f:
            f.write(out)
        pages.append((a, title))

    # สารบัญ
    items = "\n".join('<li><a href="%s.html">%s</a></li>' % (a, html.escape(t)) for a, t in pages)
    idx_body = "<h1>สารบัญ — เช็คก่อนโอน</h1>\n<ul>\n%s\n</ul>" % items
    idx = TEMPLATE.format(title="สารบัญบทความ", desc="รวมบทความทั้งหมดของเช็คก่อนโอน ศูนย์ข้อมูลภัยหลอกลวงไซเบอร์สำหรับนักศึกษาไทย",
                          url=BASE + "p/", img=OG_IMAGE, spa="../", body=idx_body)
    with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(idx)

    # sitemap.xml
    urls = [BASE, BASE + "webapp/", BASE + "privacy/", BASE + "p/"] + [BASE + "p/%s.html" % a for a, _ in pages]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += ["  <url><loc>%s</loc></url>" % u for u in urls]
    sm.append("</urlset>")
    with open(os.path.join(DOCS, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(sm) + "\n")
    print("สร้าง %d หน้า + สารบัญ + sitemap.xml (%d URL)" % (len(pages), len(urls)))


if __name__ == "__main__":
    main()
