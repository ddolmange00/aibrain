#!/usr/bin/env python3
"""트위터 좋아요/북마크 JSON을 카테고리별로 분류한다.

규칙:
  - manual_map(사람 검수)이 있으면 그 라벨을 최우선 적용.
  - 없으면 taxonomy.json 의 keyword 점수로 추정(동점 시 priority 작은 카테고리).
  - 점수 0이면 misc.

사용:
  python3 classify.py raw/likes-2026-06-26.json \
      --map classified/manual_map-2026-06-26.json \
      --out classified/likes-2026-06-26

출력:
  <out>.md          카테고리별 그룹 마크다운 (사람용)
  <out>.index.json  {category: [ {idx,id,author,url,text} ]} (기계용)
"""
import json, sys, argparse, os

HERE = os.path.dirname(os.path.abspath(__file__))
TAXONOMY = os.path.normpath(os.path.join(HERE, "..", "..", "_registry", "taxonomy.json"))


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def first_url(t):
    for u in (t.get("urls") or []):
        v = u.get("url") if isinstance(u, dict) else u
        if v and "t.co" not in v:
            return v
    for u in (t.get("urls") or []):
        v = u.get("url") if isinstance(u, dict) else u
        if v:
            return v
    return ""


def classify_one(text, cats):
    low = text.lower()
    best, best_score, best_pri = "misc", 0, 999
    for c in cats:
        score = sum(1 for kw in c["keywords"] if kw.lower() in low)
        if score > best_score or (score == best_score and score > 0 and c["priority"] < best_pri):
            best, best_score, best_pri = c["key"], score, c["priority"]
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw")
    ap.add_argument("--map", default=None)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    tax = load(TAXONOMY)
    cats = tax["categories"]
    label = {c["key"]: c["label"] for c in cats}
    order = [c["key"] for c in sorted(cats, key=lambda x: x["priority"])]

    tweets = load(a.raw)
    manual = load(a.map)["map"] if a.map and os.path.exists(a.map) else {}

    buckets = {k: [] for k in order}
    auto = 0
    for i, t in enumerate(tweets):
        cat = manual.get(str(i)) or classify_one(t.get("text", ""), cats)
        if str(i) not in manual:
            auto += 1
        txt = " ".join(t.get("text", "").split())
        buckets.setdefault(cat, []).append({
            "idx": i,
            "id": t.get("id"),
            "author": t.get("author", {}).get("screenName", ""),
            "url": first_url(t),
            "text": txt[:200] + ("…" if len(txt) > 200 else ""),
        })

    # markdown
    lines = [f"# 트위터 좋아요 분류 — {os.path.basename(a.out)}", ""]
    lines.append(f"총 {len(tweets)}건 · 수동검수 {len(manual)} · 자동추정 {auto}")
    lines.append("")
    for k in order:
        items = buckets.get(k) or []
        if not items:
            continue
        lines.append(f"## {label.get(k, k)} ({len(items)})")
        for it in items:
            u = f" — {it['url']}" if it["url"] else ""
            lines.append(f"- @{it['author']}: {it['text']}{u}")
        lines.append("")
    with open(a.out + ".md", "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    with open(a.out + ".index.json", "w", encoding="utf-8") as f:
        json.dump({k: buckets.get(k, []) for k in order if buckets.get(k)},
                  f, ensure_ascii=False, indent=2)

    print("counts:", {label.get(k, k): len(buckets.get(k, [])) for k in order if buckets.get(k)})
    print("wrote", a.out + ".md", "and", a.out + ".index.json")


if __name__ == "__main__":
    main()
