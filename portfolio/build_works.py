#!/usr/bin/env python3
"""works.json の内容から、index.html の制作実績カードを作り直す。
使い方: portfolio フォルダで  python3 build_works.py
・作品を増やすときは works.json に1件足して、images/ に <id>-pc.jpg / -sp.jpg / -sub.jpg を置く
・空欄の項目は、画面に表示されない
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
FIRST = 4  # 最初から見せる件数（残りは「もっと見る」の中）
CASE = [("purpose", "制作の目的"), ("issue", "お客様の課題"), ("concept", "デザインのコンセプト"),
        ("ideas", "制作時の工夫"), ("cta", "予約・問い合わせ導線"), ("voice", "お客様の声")]


def card(w, n):
    k, v, alt = w["id"], w.get("image_version", ""), w["alt_name"]
    badge = '<span class="sample-badge">デザインサンプル</span>' if w.get("sample") else ""
    rows = "".join(f"<div><dt>{label}</dt><dd>{w[key]}</dd></div>" for key, label in CASE if w.get(key))
    case = (f'\n      <details class="acc case"><summary>制作事例を見る</summary><dl class="case-list">{rows}</dl></details>'
            if rows else "")
    return f'''    <article class="work" data-work="{k}">
      <a href="{w["url"]}" target="_blank" rel="noopener">
        <div class="slide shot">
          <img class="sub" src="images/{k}-sub.jpg{v}" alt="" loading="lazy">
          <div class="pc"><span class="bar" aria-hidden="true"></span><img src="images/{k}-pc.jpg{v}" alt="{alt}のパソコン表示" loading="lazy"></div>
          <div class="sp"><img src="images/{k}-sp.jpg{v}" alt="{alt}のスマートフォン表示" loading="lazy"></div>
          <span class="tag-hand" aria-hidden="true">{w["tag"]}</span>
        </div>
        <div class="info">
          <p class="no">{w["page_type"]} {n:02d}{badge}</p>
          <h3>{w["title"]}</h3>
          <p class="type">業種・業態：{w["industry"]}</p>
          <span class="view">{w["page_type"]}を見る →</span>
        </div>
      </a>{case}
    </article>
'''


def main():
    works = json.load(open(os.path.join(HERE, "works.json"), encoding="utf-8"))
    cards = [card(w, i + 1) for i, w in enumerate(works)]
    out = '  <div class="grid">\n' + "\n".join(cards[:FIRST]) + "  </div>\n"
    if len(cards) > FIRST:
        out += (f'  <details class="more-works"><summary>ほかの{len(cards) - FIRST}件の制作実績を見る</summary>\n'
                '  <div class="grid">\n' + "\n".join(cards[FIRST:]) + "  </div>\n  </details>\n")
    path = os.path.join(HERE, "index.html")
    html = open(path, encoding="utf-8").read()
    html, n = re.subn(r"(<!-- works:start -->\n).*?(  <!-- works:end -->)",
                      lambda m: m.group(1) + out + m.group(2), html, flags=re.S)
    assert n == 1, "index.html に works の目印がありません"
    open(path, "w", encoding="utf-8").write(html)
    print(f"{len(works)}件の制作実績を反映しました")


if __name__ == "__main__":
    main()
