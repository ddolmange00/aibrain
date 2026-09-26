"""plan_data.json -> <프로젝트명>plan.html (자립 정적 파일, 외부 의존 0).

시각 규율 = ~/database/domains/create/web/design-grammar.md
  무채색 3단 + 신호색 2종(점·막대만) · 굵기 400/500/600 · radius 7/6 ·
  구역당 카드 1장(행마다 카드 금지) · 부차 정보 접기 · minmax(0,1fr)+min-width:0
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORCA = Path("C:/Users/ddolm/orca")

PLAN_FILE = {
    # crypto 는 이 범용 렌더러가 만들지 않는다 — 프로젝트가 자기 생성기를 가진다
    # (`crypto/scripts/viz/build_cryptoplan.py`, STRATEGY.md 직독 · 표지+네 장).
    # 여기서 만들면 그것을 덮어쓴다. 규격 = PROJECT_LAYOUT.md §7.
    # "crypto": "crypto/docs/cryptoplan.html",
    "coupangwings-ai": "coupangwings-ai/docs/coupangwingsplan.html",
    "aibrain": "aibrain/docs/aibrainplan.html",
    "sosanggongin": "sosanggongin/docs/sosanggonginplan.html",
    "blog": "blog/docs/blogplan.html",
    "ventures-digital-products": "ventures/digital-products/docs/venturesplan.html",
    "agent-os": "agent-os/docs/agentosplan.html",
    "quant-research": "quant-research/docs/quantplan.html",
    "replay": "replay/docs/replayplan.html",
    "marketdata": "marketdata/docs/marketdataplan.html",
    "control": "control/docs/controlplan.html",
}

E = html.escape


def md(s: str) -> str:
    """인라인 마크다운만. 링크는 앵커가 아니라 글자+경로로 — 깨진 링크를 만들지 않는다."""
    t = E(s or "")
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f"{m.group(1)} <code>{m.group(2)}</code>", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", t)
    return t


def st_class(s: str) -> tuple[str, str]:
    t = re.sub(r"[*`]", "", s or "").strip()
    low = t.lower()
    if any(w in low for w in ("진행", "in_progress", "in progress")):
        return "prog", t or "진행 중"
    if any(w in t for w in ("완료", "폐기")) or "done" in low:
        return "done", t or "완료"
    if not t:
        return "", ""
    return "open", t


# ── 조각 ────────────────────────────────────────────────────────────────────
def dot(kind: str) -> str:
    return f'<i class="dot {kind}" aria-hidden="true"></i>'


def bar(pct: float) -> str:
    # 클래스명은 .pbar — 헤더 .bar 와 이름이 겹치면 헤더가 5px 짜리 막대 규칙을 먹는다.
    p = max(0, min(100, round(pct)))
    return f'<span class="pbar"><i style="width:{p}%"></i></span>'


def fold(fid: str, title: str, count: str, inner: str, open_: bool = False) -> str:
    o = " open" if open_ else ""
    return (f'<div class="fold{o}" id="{E(fid)}">'
            f'<button class="fh" type="button" aria-expanded="{"true" if open_ else "false"}">'
            f'<span class="car" aria-hidden="true">&rsaquo;</span>'
            f'<span class="fn">{title}</span>'
            f'<span class="fc num">{E(count)}</span></button>'
            f'<div class="fb">{inner}</div></div>')


def table(hdrs: list[str], rows: list[list[str]]) -> str:
    """표는 한 상자 안의 행 목록으로. 좁은 폭에서는 라벨-값 쌍으로 접힌다."""
    if not rows:
        return '<p class="note">행 없음.</p>'
    th = "".join(f"<th>{md(h)}</th>" for h in hdrs)
    body = []
    for r in rows:
        cells = []
        for i, c in enumerate(r[:len(hdrs)]):
            h = hdrs[i] if i < len(hdrs) else ""
            if h.strip() in ("상태",):
                k, lab = st_class(c)
                cells.append(f'<td data-h="{E(h)}">{dot(k)}<span>{E(lab)}</span></td>' if lab
                             else f'<td data-h="{E(h)}">—</td>')
            else:
                cells.append(f'<td data-h="{E(h)}">{md(c)}</td>')
        for i in range(len(r), len(hdrs)):
            cells.append(f'<td data-h="{E(hdrs[i])}">—</td>')
        body.append("<tr>" + "".join(cells) + "</tr>")
    return f'<div class="tw"><table><thead><tr>{th}</tr></thead><tbody>{"".join(body)}</tbody></table></div>'


def textblock(lines: list[str]) -> str:
    """PLAN 원문 문단·인용·목록을 그대로. 표현만 옮기고 문장은 바꾸지 않는다."""
    out, quote, ul = [], [], []

    def flush() -> None:
        if quote:
            out.append('<blockquote>' + "".join(f"<p>{md(q)}</p>" for q in quote) + "</blockquote>")
            quote.clear()
        if ul:
            out.append("<ul>" + "".join(f"<li>{md(u)}</li>" for u in ul) + "</ul>")
            ul.clear()

    for ln in lines:
        s = ln.rstrip()
        if not s.strip():
            flush()
            continue
        if s.startswith(">"):
            if ul:
                flush()
            quote.append(s.lstrip("> ").rstrip())
            continue
        if re.match(r"^\s*[-*]\s+", s):
            if quote:
                flush()
            ul.append(re.sub(r"^\s*[-*]\s+", "", s))
            continue
        if s.startswith("### "):
            flush()
            out.append(f"<h3>{md(s[4:])}</h3>")
            continue
        flush()
        out.append(f"<p>{md(s.strip())}</p>")
    flush()
    return "".join(out)


def blocks_html(blocks: list[dict]) -> str:
    out = []
    for b in blocks:
        if b["kind"] == "table":
            out.append(table(b["headers"], b["rows"]))
        else:
            out.append(textblock(b["lines"]))
    return "".join(out)


def status_col(hdrs: list[str]) -> int:
    for i, h in enumerate(hdrs):
        if h.strip() == "상태":
            return i
    return -1


def count_states(blocks: list[dict]) -> dict:
    c = {"done": 0, "prog": 0, "open": 0, "total": 0}
    for b in blocks:
        if b["kind"] != "table":
            continue
        i = status_col(b["headers"])
        if i < 0:
            continue
        for r in b["rows"]:
            if i < len(r):
                k, _ = st_class(r[i])
                if k:
                    c[k] = c.get(k, 0) + 1
                    c["total"] += 1
    return c


# ── 절 렌더 ─────────────────────────────────────────────────────────────────
def sec_goal(d: dict) -> str:
    p = d["plan"]
    s0 = next((s for s in p["sections"] if s["num"] == "0"), None)
    if not s0:
        return ('<div class="box pad"><p class="note">PLAN.md 에 <code>## 0.</code> 절이 없습니다 — '
                '완성 목표는 이 절에서만 읽습니다(PROJECT_LAYOUT §6).</p></div>')
    prose = [b for b in s0["blocks"] if b["kind"] == "text"]
    return f'<div class="box pad prose">{"".join(textblock(b["lines"]) for b in prose)}</div>'


def sec_bp(d: dict) -> tuple[str, int]:
    p = d["plan"]
    s0 = next((s for s in p["sections"] if s["num"] == "0"), None)
    tb = next((b for b in (s0["blocks"] if s0 else []) if b["kind"] == "table"), None)
    if not tb:
        return ('<div class="box pad"><p class="note">PLAN.md §0 에 큰 계획 표가 없습니다.</p></div>', 0)
    hdrs, rows = tb["headers"], tb["rows"]
    idx = {h.strip(): i for i, h in enumerate(hdrs)}
    i_id = idx.get("ID", 0)
    i_goal = idx.get("목표", 1)
    i_when = idx.get("완성 기준", idx.get("완성기준", 2))
    i_rel = idx.get("관련 항목", idx.get("관련 ID", 3))

    # 귀속 항목 상태 — §2~ 표에서 ID 로 찾는다
    id_state: dict[str, tuple[str, str, str]] = {}
    for s in p["sections"]:
        if s["num"] in ("", "0", "1"):
            continue
        for b in s["blocks"]:
            if b["kind"] != "table":
                continue
            ix = {h.strip(): i for i, h in enumerate(b["headers"])}
            if "ID" not in ix:
                continue
            si = ix.get("상태", -1)
            ti = ix.get("항목", 1)
            for r in b["rows"]:
                rid = re.sub(r"[*`]", "", r[ix["ID"]]).strip()
                key = rid.split()[0] if rid else ""
                if not key:
                    continue
                stt = st_class(r[si])[0] if 0 <= si < len(r) else "open"
                id_state[key] = (stt, r[ti] if ti < len(r) else "", s["title"])

    def expand(ref: str) -> list[str]:
        """`EVID-1~4` · `PIPE-4 · PIPE-6` · `CW-14 ~ CW-17` 을 실제 ID 로 편다."""
        out: list[str] = []
        txt = re.sub(r"[*`]", "", ref or "")
        for tok in re.split(r"[·,]", txt):
            tok = tok.strip()
            m = re.fullmatch(r"([A-Z]+)-(\d+)\s*~\s*(?:[A-Z]+-)?(\d+)", tok)
            if m:
                pre, a, b2 = m.group(1), int(m.group(2)), int(m.group(3))
                out += [f"{pre}-{n}" for n in range(a, b2 + 1)]
            elif tok:
                mm = re.match(r"([A-Z]+-\d+[a-z]?)", tok)
                if mm:
                    out.append(mm.group(1))
        return out

    body, openc = [], 0
    for n, r in enumerate(rows):
        bid = re.sub(r"[*`]", "", r[i_id]).strip() if i_id < len(r) else f"BP-{n+1}"
        goal = r[i_goal] if i_goal < len(r) else ""
        when = r[i_when] if i_when < len(r) else ""
        rel = r[i_rel] if i_rel < len(r) else ""
        ids = expand(rel)
        known = [(i, id_state[i]) for i in ids if i in id_state]
        nopen = sum(1 for _, (s2, _, _) in known if s2 != "done")
        openc += nopen
        rows_in = "".join(
            f'<div class="r2">{dot(s2)}<code>{E(i)}</code><span>{md(t)}</span>'
            f'<em>{E(secn)}</em></div>' for i, (s2, t, secn) in known)
        if ids and not known:
            rows_in = (f'<p class="note">귀속 ID <code>{E(" · ".join(ids))}</code> 를 '
                       f'PLAN.md §2~ 표에서 찾지 못했습니다 — 표기와 실제가 어긋난 상태입니다.</p>')
        elif not ids:
            rows_in = ('<p class="note">귀속 항목이 선언되지 않았습니다 — PLAN.md §0 표 '
                       '<code>관련 항목</code> 칸이 비어 있습니다.</p>')
        inner = (f'<div class="kv"><span class="k">완성 기준</span><span class="v">{md(when)}</span></div>'
                 f'<div class="r2s">{rows_in}</div>')
        cnt = f"열린 {nopen}/{len(known)}" if known else "귀속 0"
        title = f'<code>{E(bid)}</code> {md(goal)}'
        body.append(fold(f"bp-{n}", title, cnt, inner, open_=bool(known) and nopen == len(known) == 0))
    return f'<div class="box">{"".join(body)}</div>', openc


def sec_plan(d: dict) -> str:
    p = d["plan"]
    out = []
    s1 = next((s for s in p["sections"] if s["num"] == "1"), None)
    if s1:
        c = count_states(s1["blocks"])
        pct = (c["done"] / c["total"] * 100) if c["total"] else 0
        out.append(f'<h3>{md(s1["title"])} <span class="mini num">완료 {c["done"]}/{c["total"]}'
                   f'</span> {bar(pct)}</h3>')
        out.append(f'<div class="box">{blocks_html(s1["blocks"])}</div>')
    rest = [s for s in p["sections"] if s["num"] not in ("", "0", "1")]
    if rest:
        inner = []
        for s in rest:
            c = count_states(s["blocks"])
            cnt = f'{c["total"]}건' if c["total"] else ""
            prob = c["open"] + c["prog"] > 0
            inner.append(fold(f'sec-{s["num"]}', md(s["title"]), cnt,
                              f'<div class="pad">{blocks_html(s["blocks"])}</div>', open_=prob))
        out.append(f'<div class="box">{"".join(inner)}</div>')
    return "".join(out)


def sec_done(d: dict) -> str:
    items = d["done"]
    cm = d.get("commits") or {}
    err = cm.get("__error__")
    if not items:
        return '<div class="box pad"><p class="note">CHANGELOG.md 에 닫힌 항목이 없습니다.</p></div>'
    out = []
    if err:
        out.append(f'<p class="note">커밋 조회 실패 — <code>{E(err["msg"])}</code>. '
                   f'아래 근거는 CHANGELOG 원문만입니다.</p>')
    group = ""
    body = []
    for n, it in enumerate(items):
        if it["group"] != group:
            group = it["group"]
            body.append(f'<div class="gh">{md(group)}</div>')
        cs = [cm[h] for h in it["commits"] if h in cm and h != "__error__"]
        ev = []
        for c in cs:
            files = "".join(f"<code>{E(f)}</code>" for f in c["files"])
            more = (f'<em>외 {c["nfiles"] - len(c["files"])}개</em>'
                    if c["nfiles"] > len(c["files"]) else "")
            ev.append(f'<div class="ev"><div class="evh"><code>{E(c["short"])}</code>'
                      f'<span class="num">{E(c["date"])}</span><em>{E(c["author"])}</em></div>'
                      f'<p class="evs">{E(c["subject"])}</p>'
                      f'<div class="evf">{files}{more}</div></div>')
        if not cs:
            why = ("CHANGELOG 줄에 커밋 해시가 인용되지 않았습니다"
                   if not it["commits"] else "인용된 해시를 이 저장소에서 찾지 못했습니다")
            ev.append(f'<p class="note">근거 커밋 없음 — {why}.</p>')
        if it["paths"]:
            ev.append('<div class="kv"><span class="k">인용 경로</span><span class="v">'
                      + " ".join(f"<code>{E(p)}</code>" for p in it["paths"]) + "</span></div>")
        if it["tag"]:
            ev.append(f'<div class="kv"><span class="k">확인 등급</span>'
                      f'<span class="v">{E(it["tag"])}</span></div>')
        tag = f'<span class="tg">{E(it["tag"])}</span>' if it["tag"] else ""
        title = f'<span class="num dt">{E(it["date"])}</span>{md(it["title"])}{tag}'
        cnt = f"근거 {len(cs)}" if cs else "근거 0"
        body.append(fold(f"dn-{n}", title, cnt, f'<div class="pad">{"".join(ev)}</div>'))
    out.append(f'<div class="box">{"".join(body)}</div>')
    return "".join(out)


def sec_research(d: dict) -> str:
    rs = d["research"]
    if not rs:
        return ('<p class="note">근거 문서 없음 — <code>docs/research/</code> 가 비어 있거나 '
                '만들어지지 않았습니다.</p>')
    rows = []
    for r in rs:
        fr = r.get("front") or {}
        meta = " · ".join(filter(None, [r["meta"], fr.get("type"), fr.get("status")]))
        rows.append(f'<div class="r2"><code>{E(r["rel"])}</code>'
                    f'<span>{md(r.get("title") or r["name"])}</span><em>{E(meta)}</em></div>')
    return f'<div class="r2s">{"".join(rows)}</div>'


def sec_sources(d: dict) -> str:
    rows = []
    for name, s in d["sources"].items():
        if s["exists"]:
            size = f'{s["bytes"]:,} B' if s.get("bytes") else "폴더"
            rows.append(f'<div class="r2">{dot("done")}<code>{E(name)}</code>'
                        f'<span>{E(size)}</span><em>갱신 {E(s.get("mtime") or "-")}</em></div>')
        else:
            rows.append(f'<div class="r2">{dot("warn")}<code>{E(name)}</code>'
                        f'<span>파일 없음</span><em>—</em></div>')
    return (f'<div class="r2s">{"".join(rows)}</div>'
            '<p class="note">이 화면은 위 네 곳만 읽습니다. 그 밖의 파일은 읽지 않습니다'
            '(<code>PROJECT_LAYOUT.md</code> §6). 예외 1개 = CHANGELOG 가 인용한 커밋 해시를 '
            '<code>git log</code> 로 조회해 제목·변경 파일만 붙입니다.</p>')


def sec_absent(d: dict) -> str:
    want = [
        ("PLAN.md", "§0 완성 목표 · 큰 계획 표 / §1 슬라이스 표 / §2~ 열린 항목 ID"),
        ("aibrain/state/STATUS.md", "현재 · 가동 · 다음 · 결정 대기 네 줄"),
        ("CHANGELOG.md", "닫힌 항목 한 줄 + 근거 커밋 해시"),
        ("docs/research/", "조사·설계 보고서 `YYYY-MM-DD-<slug>/`"),
    ]
    rows = []
    for name, what in want:
        ok = d["sources"].get(name, {}).get("exists")
        rows.append(f'<div class="r2">{dot("done" if ok else "warn")}'
                    f'<code>{E(name)}</code><span>{md(what)}</span>'
                    f'<em>{"있음" if ok else "없음"}</em></div>')
    abspaths = "".join(
        f'<div class="r2"><code>{E(d["root"])}/{E(n)}</code><span>{"있음" if d["sources"].get(n, {}).get("exists") else "만들어야 함"}</span></div>'
        for n, _ in want)
    return (f'<div class="box pad">'
            f'<p class="lead">계획 파일 없음 — <code>PLAN.md</code> 를 만들면 이 화면이 채워집니다.</p>'
            f'<p class="note">이 프로젝트는 커맨더센터에 등록되어 있으나 '
            f'<code>PROJECT_LAYOUT.md</code> §2 계획 3파일이 아직 없습니다. '
            f'화면은 없는 것을 지어내지 않고 이 사실만 표시합니다.</p>'
            f'<div class="r2s">{"".join(rows)}</div>'
            f'<h3>만들어야 할 절대 경로</h3><div class="r2s">{abspaths}</div>'
            f'<h3>먼저 할 일</h3><ol class="ol">'
            f'<li><code>PLAN.md</code> — §0 에 "무엇을 만들면 끝인가"를 측정 가능한 문장으로 쓰고, '
            f'§1 슬라이스 표(완료/진행 중/열림)와 §2~ 열린 항목 ID 표를 만든다.</li>'
            f'<li><code>aibrain/state/STATUS.md</code> — 현재·가동·다음·결정 대기 네 줄.</li>'
            f'<li><code>CHANGELOG.md</code> — 닫힌 항목을 <code>- YYYY-MM-DD — 내용 (`커밋`)</code> '
            f'한 줄로. 해시를 적으면 이 화면이 그 커밋의 제목과 변경 파일을 근거로 펼쳐 보여준다.</li>'
            f'<li>이 생성기를 다시 돌린다.</li></ol></div>')


# ── 셸 ──────────────────────────────────────────────────────────────────────
CSS = """
:root{
  --font:"Pretendard Variable",Pretendard,-apple-system,"Segoe UI Variable Text",system-ui,
        "Apple SD Gothic Neo","Malgun Gothic",sans-serif;
  --mono:"Geist Mono","JetBrains Mono","Cascadia Code",ui-monospace,monospace;
  --bg:#f5f5f6; --s1:#ffffff; --s2:#eeeef0; --line:#e2e2e5;
  /* 대비 실측(WCAG, 2026-09-15): ink3 은 10~11px 본문 메타라 4.5:1 이 하한이다.
     구 #7d7d86 = s1 4.08 · s2 3.52 로 미달 → #6a6a74 (s1 5.35 · s2 4.62 · bg 4.91). */
  --ink:#1b1b1d; --ink2:#525259; --ink3:#6a6a74;
  --ok:#2e7d5b; --warn:#9a6008;
  --r:7px; --r-sm:6px; color-scheme:light;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){
  --bg:#111112; --s1:#171719; --s2:#1e1e21; --line:#2b2b2e;
  --ink:#e0e0e0; --ink2:#a3a3a3; --ink3:#8a8a8a;
  --ok:#46b98a; --warn:#d99a33; color-scheme:dark;}}
:root[data-theme="dark"]{
  --bg:#111112; --s1:#171719; --s2:#1e1e21; --line:#2b2b2e;
  --ink:#e0e0e0; --ink2:#a3a3a3; --ink3:#8a8a8a;
  --ok:#46b98a; --warn:#d99a33; color-scheme:dark;}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{background:var(--bg);color:var(--ink);font-family:var(--font);font-size:13px;
     line-height:1.55;font-weight:400;-webkit-font-smoothing:antialiased}
/* anywhere 와 break-word 는 다르다: break-word 는 min-content 계산에 관여하지 않아
   `a·b·c_d` 같은 끊을 곳 없는 토큰 하나가 상자 min-content 를 밀어 화면을 가로로 깬다.
   anywhere 는 min-content 를 1글자로 낮춘다(2026-09-15 실측 619px → 375px). */
p,li,td,th,h1,h2,h3,blockquote,.fn,.v,.evs,.r2>span,.r2>em,.kv .v,.cur .v,code
  {overflow-wrap:anywhere}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}
code{font-family:var(--mono);font-size:11px;color:var(--ink2);overflow-wrap:anywhere;word-break:break-word}
:focus-visible{outline:2px solid var(--ink2);outline-offset:2px;border-radius:var(--r-sm)}

.app{display:flex;flex-direction:column;min-height:100vh}
.bar{display:flex;align-items:center;gap:8px;padding:0 16px;height:44px;flex:0 0 44px;
     background:var(--s1);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20}
.bar .nm{font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--ink2);white-space:nowrap}
.bar .mt{flex:1 1 auto;min-width:0;font-family:var(--mono);font-size:10px;color:var(--ink3);
         overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar .nm,.bar .btn{flex:0 0 auto}
.btn{border:1px solid var(--line);background:var(--s1);color:var(--ink2);border-radius:var(--r-sm);
     font:inherit;font-size:11px;font-weight:500;padding:5px 9px;cursor:pointer;white-space:nowrap}
.btn:hover{color:var(--ink)}

.body{flex:1;display:flex;align-items:flex-start;min-height:0}
.toc{flex:0 0 168px;min-width:0;padding:16px 8px;position:sticky;top:44px;align-self:flex-start;
     max-height:calc(100vh - 44px);overflow-y:auto}
.toc a{display:flex;gap:6px;align-items:baseline;color:var(--ink2);text-decoration:none;
       padding:5px 8px;border-radius:var(--r-sm);font-size:12px;min-width:0}
.toc a:hover{background:var(--s2);color:var(--ink)}
.toc a .c{margin-left:auto;font-family:var(--mono);font-size:10px;color:var(--ink3)}
.main{flex:1;min-width:0;padding:20px 24px 64px}
.wrap{max-width:1080px;margin:0 auto;min-width:0}

h1{font-size:20px;margin:0 0 4px;font-weight:600;letter-spacing:-.01em;text-wrap:balance}
h2{font-size:15px;margin:32px 0 4px;font-weight:600;letter-spacing:-.005em;scroll-margin-top:56px}
h3{font-size:12px;margin:16px 0 6px;font-weight:600;color:var(--ink2);
   display:flex;align-items:center;gap:8px;flex-wrap:wrap}
p{margin:6px 0}
.lead{color:var(--ink2);font-size:12px;margin:0 0 12px;max-width:74ch;text-wrap:pretty}
.note{color:var(--ink3);font-size:11px;margin:6px 0 0;max-width:80ch;text-wrap:pretty}
.mini{font-weight:400;color:var(--ink3);font-size:11px}
.ol{margin:6px 0 0;padding-left:20px;color:var(--ink2);font-size:12px}
.ol li{margin:4px 0}

.box{background:var(--s1);border:1px solid var(--line);border-radius:var(--r);
     margin:8px 0 0;overflow:hidden;min-width:0}
.box.pad,.pad{padding:12px 14px}
.prose p{margin:8px 0;max-width:80ch;color:var(--ink2);text-wrap:pretty}
.prose p:first-child{margin-top:0}
.prose b{color:var(--ink);font-weight:600}
.prose blockquote{margin:8px 0;padding:8px 12px;background:var(--s2);border-radius:var(--r-sm);
                  border:0;min-width:0}
.prose blockquote p{margin:3px 0;font-size:12px}
.prose ul{margin:6px 0;padding-left:18px;color:var(--ink2)}
.prose h3{margin:16px 0 4px}

.dot{display:inline-block;width:6px;height:6px;border-radius:50%;flex:0 0 6px;
     background:var(--ink3);vertical-align:middle}
.dot.done{background:var(--ok)}
.dot.prog{background:var(--warn)}
.dot.open{background:var(--ink3)}
.dot.warn{background:var(--warn)}
.pbar{display:inline-block;width:80px;height:5px;border-radius:999px;background:var(--s2);
      overflow:hidden;vertical-align:middle;flex:0 0 80px}
.pbar>i{display:block;height:100%;background:var(--ok);border-radius:999px}

/* auto-fit 은 minmax(0,1fr) 로는 반복수를 정할 수 없다 — 최소폭을 주어야 390px 에서 2열로 접힌다. */
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;
      background:var(--line);border:1px solid var(--line);border-radius:var(--r);
      overflow:hidden;margin:8px 0 0}
.kpi{background:var(--s1);padding:10px 12px;min-width:0}
.kpi .k{font-size:10px;color:var(--ink3);font-weight:500;letter-spacing:.02em}
.kpi .v{font-family:var(--mono);font-size:17px;font-weight:500;margin-top:2px;
        font-variant-numeric:tabular-nums;min-width:0;overflow:hidden;text-overflow:ellipsis}
.kpi .v small{font-size:11px;color:var(--ink3);font-weight:400}

.cur{display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;padding:10px 14px;
     border-top:1px solid var(--line);align-items:baseline;min-width:0}
.cur:first-child{border-top:0}
.cur .k{font-size:11px;font-weight:500;color:var(--ink3)}
.cur .v{font-size:12px;color:var(--ink2);min-width:0;text-wrap:pretty}
.cur .v b{color:var(--ink);font-weight:600}

.fold{border-top:1px solid var(--line);min-width:0}
.fold:first-child{border-top:0}
.fh{display:flex;align-items:baseline;gap:8px;width:100%;text-align:left;background:none;
    border:0;color:inherit;font:inherit;padding:9px 14px;cursor:pointer;min-width:0}
.fh:hover{background:var(--s2)}
.fh .car{color:var(--ink3);font-size:13px;line-height:1;transform:rotate(0deg);
         transition:transform .14s ease-out;flex:0 0 auto}
.fold.open>.fh .car{transform:rotate(90deg)}
.fh .fn{flex:1;min-width:0;font-size:12px;font-weight:500;color:var(--ink);text-wrap:pretty}
.fh .fn b{font-weight:600}
.fh .fc{flex:0 1 auto;min-width:0;font-size:10px;color:var(--ink3);white-space:nowrap}
.fb{display:none;padding:0 14px 12px;min-width:0}
.fold.open>.fb{display:block}
.fb>.pad{padding:0}

.kv{display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;margin:6px 0;min-width:0}
.kv .k{font-size:11px;color:var(--ink3);font-weight:500}
.kv .v{font-size:12px;color:var(--ink2);min-width:0}

.r2s{margin:6px 0 0;border:1px solid var(--line);border-radius:var(--r-sm);overflow:hidden}
.r2{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;padding:7px 10px;
    border-top:1px solid var(--line);background:var(--s1);min-width:0}
.r2:first-child{border-top:0}
.r2>span{flex:1 1 220px;min-width:0;font-size:12px;color:var(--ink2);text-wrap:pretty}
/* 부차 메타는 줄어들 수 있어야 한다 — flex:0 0 auto 로 두면 긴 frontmatter 한 줄이
   상자 min-content 를 밀어 화면 전체를 가로로 깨뜨린다(2026-09-15 실측 432px). */
.r2>em{font-style:normal;font-size:10px;color:var(--ink3);flex:0 1 auto;min-width:0;
       overflow-wrap:anywhere}

.gh{padding:10px 14px 4px;font-size:10px;font-weight:600;letter-spacing:.04em;
    color:var(--ink3);border-top:1px solid var(--line);background:var(--s2)}
.gh:first-child{border-top:0}
.dt{font-size:10px;color:var(--ink3);margin-right:6px}
.tg{font-size:10px;color:var(--ink3);border:1px solid var(--line);border-radius:999px;
    padding:1px 6px;margin-left:6px;white-space:nowrap}
.ev{margin:8px 0;padding:8px 10px;background:var(--s2);border-radius:var(--r-sm);min-width:0}
.evh{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}
.evh .num{font-size:10px;color:var(--ink3)}
.evh em{font-style:normal;font-size:10px;color:var(--ink3);min-width:0;overflow-wrap:anywhere}
.evs{margin:5px 0 0;font-size:12px;color:var(--ink2);text-wrap:pretty;max-width:84ch}
.evf{margin-top:6px;display:flex;flex-wrap:wrap;gap:4px 8px;min-width:0}
.evf em{font-style:normal;font-size:10px;color:var(--ink3)}

.tw{overflow-x:auto;min-width:0}
table{width:100%;border-collapse:collapse;font-size:12px;min-width:0}
th{text-align:left;font-weight:500;font-size:10px;color:var(--ink3);padding:8px 10px;
   border-bottom:1px solid var(--line);white-space:nowrap;background:var(--s2)}
td{padding:8px 10px;border-bottom:1px solid var(--line);color:var(--ink2);
   vertical-align:top;min-width:0;text-wrap:pretty}
td b{color:var(--ink);font-weight:600}
tr:last-child td{border-bottom:0}
td .dot{margin-right:5px}

.warn{display:none;margin:0 0 12px;padding:10px 12px;background:var(--s1);
      border:1px solid var(--line);border-radius:var(--r)}
.warn.on{display:block}
.warn b{display:block;font-weight:600;font-size:12px;margin-bottom:4px}
.warn ul{margin:0;padding-left:18px;font-size:11px;color:var(--ink2)}

@media (max-width:860px){
  .body{flex-direction:column}
  .toc{position:static;flex:none;width:100%;max-height:none;padding:8px 12px;
       border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:2px}
  .toc a{padding:4px 8px}
  .toc a .c{margin-left:4px}
  .main{padding:16px 12px 48px}
  .cur,.kv{grid-template-columns:minmax(0,1fr);gap:2px}
  /* 좁은 폭에서는 표를 라벨-값 목록으로. table 레이아웃 알고리즘을 완전히 벗어나야
     thead 의 고유 폭이 상자 min-content 를 밀어올리지 않는다(2026-09-15 실측 571px). */
  .tw,table,tbody,tr,td{display:block;width:auto;min-width:0;overflow-x:visible}
  thead{display:none}
  td{border-bottom:0;padding:2px 12px}
  td:first-child{padding-top:10px}
  tr{border-bottom:1px solid var(--line);padding:4px 0}
  tr:last-child{border-bottom:0}
  td::before{content:attr(data-h);display:block;font-size:10px;color:var(--ink3);margin-top:4px}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
"""

JS = """
(function(){
  var r=document.documentElement, K='planTheme';
  try{var v=localStorage.getItem(K); if(v) r.setAttribute('data-theme',v);}catch(e){}
  var b=document.getElementById('th');
  if(b) b.addEventListener('click',function(){
    var cur=r.getAttribute('data-theme');
    if(!cur) cur=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
    var nx=cur==='dark'?'light':'dark';
    r.setAttribute('data-theme',nx);
    try{localStorage.setItem(K,nx);}catch(e){}
  });
  document.addEventListener('click',function(e){
    var h=e.target.closest('.fh'); if(!h) return;
    var f=h.parentNode, on=f.classList.toggle('open');
    h.setAttribute('aria-expanded', on?'true':'false');
  });
  // 해시로 특정 항목 바로 열기 (#bp-2 · #dn-5)
  function openHash(){
    var id=location.hash.slice(1); if(!id) return;
    var el=document.getElementById(id); if(!el) return;
    var n=el;
    while(n){ if(n.classList&&n.classList.contains('fold')){ n.classList.add('open');
      var hh=n.querySelector('.fh'); if(hh) hh.setAttribute('aria-expanded','true'); } n=n.parentNode; }
    el.scrollIntoView({block:'start'});
  }
  addEventListener('hashchange',openHash); openHash();
})();
"""


def render(d: dict) -> str:
    pid, label = d["pid"], d["label"]
    has = bool(d["plan"])
    warns: list[str] = []

    if has:
        goal = sec_goal(d)
        bp, bp_open = sec_bp(d)
        plan = sec_plan(d)
        s1 = next((s for s in d["plan"]["sections"] if s["num"] == "1"), None)
        sc = count_states(s1["blocks"]) if s1 else {"done": 0, "total": 0}
        allc = {"done": 0, "prog": 0, "open": 0, "total": 0}
        for s in d["plan"]["sections"]:
            if s["num"] in ("", "0", "1"):
                continue
            c = count_states(s["blocks"])
            for k in allc:
                allc[k] += c[k]
        pct = (sc["done"] / sc["total"] * 100) if sc["total"] else 0
        kpis = [
            ("슬라이스 진행률", f'{pct:.0f}<small>%</small>',
             f'완료 {sc["done"]} / {sc["total"]}'),
            ("열린 항목", f'{allc["open"] + allc["prog"]}<small>건</small>',
             f'진행 중 {allc["prog"]} · 열림 {allc["open"]}'),
            ("완료 기록", f'{len(d["done"])}<small>건</small>',
             f'근거 커밋 {len([1 for x in d["done"] if x["commits"]])}건'),
            ("근거 문서", f'{len(d["research"])}<small>건</small>', "docs/research/"),
        ]
        kpi_html = "".join(
            f'<div class="kpi"><div class="k">{E(k)}</div><div class="v">{v}</div>'
            f'<div class="k">{E(sub)}</div></div>' for k, v, sub in kpis)
        st = d["status"]
        if st and st["cursor"]:
            cur = "".join(f'<div class="cur"><span class="k">{E(c["k"])}</span>'
                          f'<span class="v">{md(c["v"])}</span></div>' for c in st["cursor"])
            cur_html = f'<div class="box">{cur}</div>'
            upd = st["updated"]
        else:
            cur_html = ('<div class="box pad"><p class="note">'
                        '<code>aibrain/state/STATUS.md</code> 에 '
                        '<code>- **현재**: …</code> 형식의 커서 줄이 없습니다.</p></div>')
            upd = ""
            warns.append("STATUS.md 커서 줄을 읽지 못했습니다 — 진행률의 '지금' 칸이 비어 있습니다.")
        if sc["total"] == 0:
            warns.append("PLAN.md §1 슬라이스 표에 상태 칸이 없어 진행률을 계산하지 못했습니다.")
        if bp_open == 0 and allc["total"] > 0:
            warns.append("큰 계획의 귀속 열린 항목이 0인데 §2~ 에 열린 항목이 남아 있습니다 — 귀속 표기를 확인하십시오.")
        done_html = sec_done(d)
        secs = f"""
        <h2 id="now">지금 — 진행률 · 커서</h2>
        <p class="lead">진행률 = PLAN.md §1 슬라이스 표에서 <b>완료 행 ÷ 전체 행</b>. 커서 네 줄은 STATUS.md 원문 그대로입니다.</p>
        {kpi_html and f'<div class="kpis">{kpi_html}</div>'}
        {cur_html}
        {f'<p class="note">{md(upd)}</p>' if upd else ''}

        <h2 id="goal">완성 목표 — 무엇을 만들면 끝인가</h2>
        <p class="lead">PLAN.md §0 원문. 측정 가능한 최종 형태와 단계별 완성 기준.</p>
        {goal}

        <h2 id="bp">큰 계획</h2>
        <p class="lead">목표별 완성 기준과 그 목표에 귀속된 열린 항목. 행을 누르면 펼쳐집니다.</p>
        {bp}

        <h2 id="plan">세부 계획</h2>
        <p class="lead">슬라이스 순서와 열린 항목 전량. 문제가 남은 구역은 펼친 채로 엽니다.</p>
        {plan}

        <h2 id="done">완성된 사항 — 그 규약 · 논리 · 근거</h2>
        <p class="lead">CHANGELOG.md 의 닫힌 항목. 행을 누르면 <b>그렇게 만든 이유와 출처</b>가 펼쳐집니다 —
          인용된 커밋의 제목(설계 판단 원문) · 그 커밋이 바꾼 파일 · 인용 경로 · 확인 등급.</p>
        {done_html}

        <h2 id="src">근거 색인 · 참고 파일</h2>
        <p class="lead">조사·설계 보고서와 이 화면이 읽은 파일.</p>
        <h3>docs/research/</h3>
        {sec_research(d)}
        <h3>이 화면이 읽는 파일</h3>
        {sec_sources(d)}
        """
        toc = [("now", "지금", ""), ("goal", "완성 목표", ""), ("bp", "큰 계획", ""),
               ("plan", "세부 계획", f'{allc["total"]}'), ("done", "완성된 사항", f'{len(d["done"])}'),
               ("src", "근거 · 출처", f'{len(d["research"])}')]
        lede = (f'{E(label)} — 완성 목표부터 완료 근거까지 한 화면. 정본은 <code>PLAN.md</code> · '
                f'<code>aibrain/state/STATUS.md</code> · <code>CHANGELOG.md</code> 세 파일이고 '
                f'이 화면은 그것을 옮겨 담은 정적 페이지입니다.')
    else:
        secs = f"""
        <h2 id="now">계획 파일 없음</h2>
        {sec_absent(d)}
        <h2 id="src">이 화면이 읽는 파일</h2>
        {sec_sources(d)}
        """
        toc = [("now", "계획 파일 없음", ""), ("src", "참고 파일", "")]
        lede = (f'{E(label)} — 계획 3파일(<code>PLAN.md</code> · '
                f'<code>aibrain/state/STATUS.md</code> · <code>CHANGELOG.md</code>)이 아직 없습니다. '
                f'화면은 없는 것을 지어내지 않고 그 사실과 만들 자리를 표시합니다.')
        warns.append("계획 3파일이 없어 목표·진행률·완료 기록을 표시할 수 없습니다.")

    toc_html = "".join(
        f'<a href="#{i}">{E(t)}{f"<span class=c>{E(c)}</span>" if c else ""}</a>' for i, t, c in toc)
    warn_html = ("".join(f"<li>{md(w)}</li>" for w in warns))
    summary = _summary(d)
    return f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(label)} — 계획</title>
<style>{CSS}</style>
</head>
<body>
<!-- {summary} -->
<div class="app">
  <header class="bar">
    <span class="nm">{E(pid.upper())} 계획</span>
    <span class="mt">{E(d["generated_at"])}</span>
    <button class="btn" id="th" type="button">테마</button>
  </header>
  <div class="body">
    <nav class="toc" aria-label="목차">{toc_html}</nav>
    <main class="main"><div class="wrap">
      <div class="warn{' on' if warns else ''}" role="status">
        <b>확인이 필요한 것</b><ul>{warn_html}</ul></div>
      <h1>{E(label)}</h1>
      <p class="lead">{lede}</p>
      {secs}
      <p class="note">생성 {E(d["generated_at"])} · 정본 <code>PLAN.md</code> ·
        <code>aibrain/state/STATUS.md</code> · <code>CHANGELOG.md</code> ·
        루트 <code>{E(d["root"])}</code>.
        이 파일은 생성물입니다 — 내용을 고치려면 정본 세 파일을 고치고 생성기를 다시 돌리십시오.</p>
    </div></main>
  </div>
</div>
<script>{JS}</script>
</body>
</html>
"""


def _summary(d: dict) -> str:
    """파일 머리 주석 = 사람·LLM 이 앞부분만 읽어도 뜻이 통하게. 커맨더센터 문서 발췌가 이걸 읽는다."""
    lines = [f"{d['label']} [{d['pid']}] 계획 화면 — 생성 {d['generated_at']}"]
    if d["plan"]:
        s1 = next((s for s in d["plan"]["sections"] if s["num"] == "1"), None)
        c = count_states(s1["blocks"]) if s1 else {"done": 0, "total": 0}
        lines.append(f"슬라이스 완료 {c['done']}/{c['total']} · 완료 기록 {len(d['done'])}건 "
                     f"· 근거 문서 {len(d['research'])}건")
        for cur in (d["status"] or {}).get("cursor", []):
            lines.append(f"{cur['k']}: {re.sub(r'[*`]', '', cur['v'])[:300]}")
    else:
        lines.append("계획 3파일 없음 — PLAN.md / aibrain/state/STATUS.md / CHANGELOG.md 를 만들면 채워진다.")
    return "\n".join(l.replace("--", "—") for l in lines)


def main() -> None:
    data = json.loads((HERE / "plan_data.json").read_text(encoding="utf-8"))
    for pid, rel in PLAN_FILE.items():
        d = data.get(pid)
        if not d:
            print(f"{pid}: 데이터 없음 — 건너뜀")
            continue
        out = ORCA / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        html_text = render(d)
        out.write_text(html_text, encoding="utf-8")
        bad = [i + 1 for i, l in enumerate(html_text.splitlines()) if l.startswith("#")]
        print(f"{rel:52} {len(html_text.encode('utf-8')):>7,} B  plan={'Y' if d['plan'] else '-'}"
              f"  #line={bad[:3]}")


if __name__ == "__main__":
    main()
