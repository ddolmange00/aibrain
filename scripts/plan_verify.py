"""plan.html 폭 검증 — 375·390·768·1280 에서 가로 넘침 0 · 콘솔 오류 0.

overflow:hidden 면죄 금지: documentElement.scrollWidth 와 개별 요소의 실제 우측 끝을
뷰포트 폭과 대조한다. clientWidth == 요청 폭 도 함께 확인한다.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ORCA = Path("C:/Users/ddolm/orca")
WIDTHS = [375, 390, 768, 1280]

FILES = [
    "crypto/docs/cryptoplan.html",
    "coupangwings-ai/docs/coupangwingsplan.html",
    "aibrain/docs/aibrainplan.html",
    "sosanggongin/docs/sosanggonginplan.html",
    "blog/docs/blogplan.html",
    "ventures/digital-products/docs/venturesplan.html",
    "agent-os/docs/agentosplan.html",
    "quant-research/docs/quantplan.html",
    "replay/docs/replayplan.html",
    "marketdata/docs/marketdataplan.html",
    "control/docs/controlplan.html",
]

PROBE = """
() => {
  const vw = document.documentElement.clientWidth;
  const bad = [];
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const right = r.right + window.scrollX;
    if (right > vw + 1) {
      // 가로 스크롤을 스스로 감당하는 컨테이너(.tw) 내부는 설계상 허용 — 그 컨테이너 자신만 본다
      let p = el.parentElement, inScroller = false;
      while (p && p !== document.body) {
        const cs = getComputedStyle(p);
        if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') { inScroller = true; break; }
        p = p.parentElement;
      }
      if (inScroller) continue;
      const key = el.tagName + '.' + el.className;
      if (seen.has(key)) continue;
      seen.add(key);
      bad.push({ sel: key.slice(0, 70), right: Math.round(right),
                 text: (el.textContent || '').trim().slice(0, 50) });
    }
  }
  return { vw, scrollW: document.documentElement.scrollWidth,
           bodyScrollW: document.body.scrollWidth, bad: bad.slice(0, 8),
           folds: document.querySelectorAll('.fold').length };
}
"""


def main() -> None:
    expand = "--expand" in sys.argv
    fails = 0
    rows = []
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for rel in FILES:
            f = ORCA / rel
            if not f.is_file():
                print(f"MISSING {rel}")
                fails += 1
                continue
            for w in WIDTHS:
                page = br.new_page(viewport={"width": w, "height": 900})
                errs: list[str] = []
                page.on("console", lambda m: errs.append(f"{m.type}: {m.text}")
                        if m.type in ("error", "warning") else None)
                page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
                page.goto(f.as_uri())
                page.wait_for_timeout(120)
                if expand:  # 접힌 것 전부 펼친 최악 상태에서도 재검사
                    page.evaluate("""() => {
                        document.querySelectorAll('.fold').forEach(x => x.classList.add('open'));
                    }""")
                    page.wait_for_timeout(120)
                r = page.evaluate(PROBE)
                ok = (r["vw"] == w and r["scrollW"] <= w + 1 and not r["bad"] and not errs)
                if not ok:
                    fails += 1
                rows.append({"file": rel, "w": w, "clientWidth": r["vw"], "scrollWidth": r["scrollW"],
                             "folds": r["folds"], "overflow": r["bad"], "console": errs[:4],
                             "ok": ok})
                page.close()
        br.close()
    for r in rows:
        mark = "ok  " if r["ok"] else "FAIL"
        print(f'{mark} {r["file"]:48} w={r["w"]:>4} clientWidth={r["clientWidth"]:>4} '
              f'scrollWidth={r["scrollWidth"]:>5} folds={r["folds"]:>3}'
              + ("" if r["ok"] else f'\n      overflow={json.dumps(r["overflow"], ensure_ascii=False)}'
                                    f'\n      console={r["console"]}'))
    print(f"\n{'EXPANDED ' if expand else ''}총 {len(rows)}회 · 실패 {fails}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
