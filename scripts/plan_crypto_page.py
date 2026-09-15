"""크립토 계획 화면 조립기 — 정답지 중심으로 네 묶음.

대표님 2026-09-15 지시:
  "이 기능을 한페이지 무지성으로 떄려박지말고 정리해서 잘 그룹화해서 페이지를 깔끔하게
   목표정답지, 계획, 진행상황, 그리고 완료된거는 정답지랑 연결되어서 정답지에서 이걸 구현위해
   어떤 코드 파일을 만들었는지 딱 링크가 되도록. 그래서 모든 코드 파일들이 저기 정답지랑
   연결되게 하는거야 하나도 빠짐없이"
  "다이어그램 딱 박아서 해당 섹터 누르면 딱 또 다이어그램 띄어지고 또 섹터 누르면 자세한 설명 딱"
  "전략 설명도 너무 부실하고 간추려놨어 예시로 들면서 그게 핵심인건데 그걸 줄이면 안되지"

구조 = ① 목표 정답지(다이어그램 3층 + 플레이북 + 전략 전량) ② 계획 ③ 진행상황 ④ 완료.
첫 화면을 짧게 두려고 ②③④ 는 접어서 낸다. 정답지가 중심이고 나머지가 거기 붙는다.

입력:
  scratchpad/target-*.json    설계 문서에서 캔 목표 (정답지 본체)
  scratchpad/playbook-*.json  트레이더 언어 설명 (전략 전량 · 상세 보강)
  scratchpad/codemap.json     코드 파일 ↔ 정답지 노드 (빠짐없이)
  scripts/plan_data.json      PLAN·STATUS·CHANGELOG 추출본 (계획·진행·완료)

    python plan_crypto_page.py <scratchpad> <출력.html>
"""
from __future__ import annotations

import html
import json
import sys
from pathlib import Path

import plan_bigpicture as bp

HERE = Path(__file__).parent
E = html.escape


# ── 자료 적재 ─────────────────────────────────────────────────────────────────

def load_playbooks(folder: Path) -> dict:
    """playbook-*.json 을 노드 id 로 붙일 수 있게 모은다."""
    out = {"weapons": [], "playbook": [], "concepts": [], "extra": {}}
    for f in sorted(folder.glob("playbook-*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        if isinstance(d, list):
            for item in d:
                out["extra"][item.get("stage", f.stem)] = item
            continue
        for w in d.get("weapons") or []:
            out["weapons"].append(w)
        for r in d.get("playbook") or []:
            out["playbook"].append(r)
        for c in d.get("concepts") or []:
            out["concepts"].append(c)
        out["extra"][d.get("stage", f.stem)] = d
    return out


def attach_code(nodes: list[dict], codemap: dict) -> None:
    """정답지 노드마다 '이걸 구현한 코드'를 붙인다.

    아래에서 위로 합친다 — 잎에 붙은 파일이 줄기에서도 보여야 큰 박스만 보고도
    "이 영역을 코드가 얼마나 차지하나"를 알 수 있다. 같은 파일은 한 번만 센다.
    """
    by = codemap.get("byNode") or {}
    # 목표(설계 문서)와 코드 매핑이 같은 것을 다른 이름으로 부른다. 이름을 맞춘다.
    ALIAS = {"exec": "execution", "brief": "briefing", "learn": "research"}

    def merge(dst: dict, src: dict) -> None:
        for key in ("src", "tests"):
            have = {x["path"] for x in dst[key]}
            dst[key].extend(x for x in src[key] if x["path"] not in have)

    def walk(n: dict) -> dict:
        nid = n.get("id") or ""
        acc = {"src": [], "tests": []}
        own = by.get(nid) or by.get(ALIAS.get(nid, ""))
        if own is None and "." in nid:
            # 부모 id 로만 등록된 경우 상속한다 (예: value_area.aux ← value_area)
            head = nid.split(".")[0]
            own = by.get(head) or by.get(ALIAS.get(head, ""))
        if own:
            merge(acc, own)
        for c in n.get("children") or []:
            merge(acc, walk(c))
        if acc["src"] or acc["tests"]:
            # 파일 목록은 **직접 연결된 노드에만** 싣는다. 줄기 노드가 잎의 목록을 통째로
            # 복사하면 페이지에 같은 경로가 수십 번 박혀 파일이 세 배로 부푼다.
            n["code"] = {
                "n": len(acc["src"]), "tn": len(acc["tests"]),
                "lines": sum(x["lines"] for x in acc["src"]),
                "src": own["src"] if own else [],
                "tests": own["tests"] if own else [],
            }
        return acc

    for node in nodes:
        walk(node)


def attach_gap(nodes: list[dict], folder: Path) -> dict:
    """목표 대비 현재 어긋남(gap-*.json)을 노드의 `detail.nowKo` 로 꽂는다.

    이 칸이 이 화면의 존재 이유다 — 목표만 있으면 정답지일 뿐이고,
    대조가 붙어야 "무엇을 고쳐야 하는가"가 보인다.
    """
    by: dict[str, list] = {}
    worst: list[dict] = []
    for f in sorted(folder.glob("gap-*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        for nid, rows in (d.get("byNode") or {}).items():
            by.setdefault(nid, []).extend(rows)
        worst.extend(d.get("worst") or [])

    hit = {"매칭": 0, "미매칭": set(by)}

    def walk(ns: list[dict]) -> None:
        for n in ns:
            nid = n.get("id") or ""
            rows = by.get(nid)
            if rows:
                n.setdefault("detail", {})["nowKo"] = rows
                hit["매칭"] += len(rows)
                hit["미매칭"].discard(nid)
            walk(n.get("children") or [])

    walk(nodes)
    return {"rows": hit["매칭"], "orphanNodes": sorted(hit["미매칭"]), "worst": worst}


def node_titles(nodes: list[dict]) -> dict:
    out = {}
    def walk(ns):
        for n in ns:
            out[n.get("id")] = n.get("title") or n.get("id")
            walk(n.get("children") or [])
    walk(nodes)
    # 코드 지도가 쓰는 이름이 목표 노드와 다른 곳을 메운다
    out.setdefault("execution", out.get("exec", "집행"))
    out.setdefault("briefing", out.get("brief", "브리핑"))
    out.setdefault("research", out.get("learn", "학습·리플레이"))
    out.setdefault("infra.ledger", "원장·저장")
    out.setdefault("infra.runtime", "런타임·구동")
    out.setdefault("alias.shim", "옮긴 자리(별칭)")
    out.setdefault("tools.llm", "보조 모델 도구")
    out.setdefault("tools.social", "외부 게시 도구")
    return out


def gap_counts(nodes: list[dict]) -> dict:
    c = {"ok": 0, "gap": 0, "missing": 0, "unused": 0, "unknown": 0}
    def walk(ns):
        for n in ns:
            for r in (n.get("detail") or {}).get("nowKo") or []:
                k = r.get("status") or "unknown"
                c[k] = c.get(k, 0) + 1
            walk(n.get("children") or [])
    walk(nodes)
    return c


# ── 조각별 HTML ───────────────────────────────────────────────────────────────

CSS_PAGE = """
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#0e0e10;color:#e8e8ea;
  font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,"Malgun Gothic",sans-serif;
  -webkit-text-size-adjust:100%}
.wrap{max-width:1180px;margin:0 auto;padding:20px 16px 72px}
.top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;
  border-bottom:1px solid #2a2a2e;padding-bottom:12px;margin-bottom:18px}
.top h1{margin:0;font-size:17px;font-weight:600;letter-spacing:-.01em}
.top .m{font-size:11.5px;color:#6a6a71;font-variant-numeric:tabular-nums}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1px;
  background:#2a2a2e;border:1px solid #2a2a2e;border-radius:6px;overflow:hidden;margin-bottom:18px}
.kpi{background:#131316;padding:11px 12px}
.kpi .k{font-size:10.5px;color:#6a6a71;letter-spacing:.05em;text-transform:uppercase}
.kpi .v{font-size:19px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.3}
.kpi .s{font-size:11px;color:#8a8a91}
details.grp{border-top:1px solid #2a2a2e;margin-top:14px}
details.grp>summary{cursor:pointer;list-style:none;padding:13px 0 11px;display:flex;
  align-items:baseline;gap:9px;font-size:14.5px;font-weight:600}
details.grp>summary::-webkit-details-marker{display:none}
details.grp>summary::before{content:'▸';color:#6a6a71;font-size:11px;transition:transform .15s}
details.grp[open]>summary::before{transform:rotate(90deg)}
details.grp>summary .c{font-size:11.5px;font-weight:400;color:#6a6a71;font-variant-numeric:tabular-nums}
.grpbody{padding:0 0 16px}
.lead{font-size:12.5px;color:#8a8a91;line-height:1.7;margin:0 0 14px}
.tblw{overflow-x:auto;border:1px solid #2a2a2e;border-radius:6px}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th{text-align:left;font-weight:500;color:#6a6a71;font-size:10.5px;letter-spacing:.05em;
  text-transform:uppercase;padding:8px 10px;border-bottom:1px solid #2a2a2e;white-space:nowrap}
td{padding:8px 10px;border-bottom:1px solid #2a2a2e;vertical-align:top;line-height:1.55}
tr:last-child td{border-bottom:0}
td.dim{color:#8a8a91}
.num{font-variant-numeric:tabular-nums;color:#5b9dd9}
code{font:11.5px/1.5 ui-monospace,Consolas,monospace;color:#9aa;overflow-wrap:anywhere}
.warn{color:#d9a441}
.plan-b{border-left:2px solid #2a2a2e;padding:2px 0 2px 12px;margin:0 0 14px}
.plan-b h4{margin:0 0 3px;font-size:13px;font-weight:600}
.plan-b .d{font-size:12px;color:#8a8a91;margin:0 0 6px}
.chip{display:inline-block;border:1px solid #2a2a2e;border-radius:4px;padding:1px 6px;
  font-size:10.5px;color:#8a8a91;margin:0 4px 4px 0;white-space:nowrap}
.chip.open{color:#d9a441;border-color:#4a3a1c}
.chip.done{color:#6a9e6a;border-color:#284028}
@media (max-width:640px){.wrap{padding:14px 12px 56px}.kpi .v{font-size:17px}
  /* 칸 수가 홀수면 마지막 칸이 빈 상자로 남는다 — 폭을 채우게 한다 */
  .kpi:last-child{grid-column:1/-1}}
"""


def kpis(data: dict, codemap: dict, big: dict) -> str:
    l1, l2, l3 = bp.count_nodes(big["trunk"])
    und = bp.count_undecided(big["trunk"])
    t = codemap.get("totals") or {}
    # 열린 계획 = 계획서 표에서 상태가 닫히지 않은 행. 계획서는 열린 것만 적지만
    # 슬라이스 표처럼 완료 행을 함께 보이는 절이 있어 상태 칸을 실제로 본다.
    DONE_WORDS = ("완료", "done", "닫힘", "폐기")
    open_n = 0
    for sec in (data.get("plan") or {}).get("sections") or []:
        for b in sec.get("blocks") or []:
            if b.get("kind") != "table":
                continue
            heads = [str(x) for x in (b.get("headers") or [])]
            si = next((i for i, x in enumerate(heads) if "상태" in x), None)
            for row in b.get("rows") or []:
                cell = str(row[si]) if si is not None and si < len(row) else ""
                if not any(w in cell for w in DONE_WORDS):
                    open_n += 1
    cells = [
        ("정답지 갈래", f"{l1}·{l2}·{l3}", "큰줄기·중간·세부"),
        ("아직 안 정한 것", str(und), "대표님 결정 대기"),
        ("코드 연결", f"{t.get('mapped', 0)}/{t.get('files', 0)}",
         f"안 붙은 파일 {t.get('unmapped', 0)}개"),
        ("열린 계획", str(open_n), "PLAN.md 기준"),
        ("완료 기록", str(len(data.get("done") or [])), "CHANGELOG.md"),
    ]
    g = gap_counts(big["trunk"])
    bad = g["gap"] + g["missing"] + g["unused"]
    if bad or g["ok"]:
        cells.insert(2, ("목표와 어긋남", str(bad),
                         f"다름 {g['gap']} · 없음 {g['missing']} · 안 씀 {g['unused']}"))
    return '<div class=kpis>' + "".join(
        f'<div class=kpi><div class=k>{E(k)}</div><div class=v>{E(v)}</div>'
        f'<div class=s>{E(s)}</div></div>' for k, v, s in cells) + '</div>'


def weapons_block(pbs: dict) -> str:
    """전략 전량 — 대표님이 '줄이면 안 된다'고 한 부분. 19개를 통째로 낸다."""
    ws = pbs.get("weapons") or []
    if not ws:
        return '<p class=lead>무기 목록이 아직 채워지지 않았습니다.</p>'
    on = sum(1 for w in ws if "가동" in str(w.get("statusKo", "")))
    rows = ""
    for w in ws:
        st = str(w.get("statusKo") or "")
        cls = "done" if "가동" in st else "open"
        rows += (
            f'<tr><td><b>{E(w.get("nameKo") or w.get("id") or "")}</b>'
            f'<div class=dim style="margin-top:3px">{E(w.get("ideaKo") or "")}</div></td>'
            f'<td class=dim>{E(w.get("regimeKo") or "")}</td>'
            f'<td class=dim>{E(w.get("whenKo") or "")}'
            + (f'<div class=num style="margin-top:3px">{E(w.get("numbers"))}</div>' if w.get("numbers") else "")
            + f'</td><td><span class="chip {cls}">{E(st)}</span></td>'
            f'<td><code>{E(w.get("ref") or "")}</code></td></tr>'
        )
    return (
        f'<p class=lead>무기 <b>{len(ws)}</b>개 — 실제로 진입까지 가는 것은 <b>{on}</b>개이고 '
        f'나머지는 탐지·기록만 하고 진입이 막혀 있습니다. 내려간 이유를 각 줄에 그대로 적었습니다. '
        f'<b class=warn>19개 모두 성과가 입증된 전략이 아니라 "동작이 확인된" 단계입니다</b> — '
        f'"검증된 전략"으로 읽으시면 안 됩니다.</p>'
        '<div class=tblw><table><thead><tr>'
        '<th>무기 · 무엇을 노리나</th><th>국면</th><th>어떤 조건에서</th><th>상태</th><th>근거</th>'
        '</tr></thead><tbody>' + rows + '</tbody></table></div>'
    )


def _md(s: str) -> str:
    """계획서의 가벼운 마크다운(**굵게**·`코드`)만 살린다. 그 밖은 escape."""
    out, i = "", 0
    s = str(s)
    while i < len(s):
        if s.startswith("**", i):
            j = s.find("**", i + 2)
            if j > 0:
                out += "<b>" + E(s[i + 2:j]) + "</b>"; i = j + 2; continue
        if s[i] == "`":
            j = s.find("`", i + 1)
            if j > 0:
                out += "<code>" + E(s[i + 1:j]) + "</code>"; i = j + 1; continue
        out += E(s[i]); i += 1
    return out


def plan_block(data: dict) -> str:
    """계획 = 큰 계획(절) → 세부 항목(표). 계획서 구조를 그대로 층으로 낸다."""
    secs = (data.get("plan") or {}).get("sections") or []
    if not secs:
        return '<p class=lead>계획 파일에서 읽은 항목이 없습니다.</p>'
    h = ('<p class=lead>계획서는 <b>열린 것만</b> 적습니다. 닫히면 줄을 지우고 완료 묶음으로 내리므로, '
         '여기 남은 것이 아직 할 일 전부입니다.</p>')
    for s in secs:
        tables = [b for b in s.get("blocks") or [] if b.get("kind") == "table"]
        texts = [b for b in s.get("blocks") or [] if b.get("kind") == "text"]
        n_rows = sum(len(t.get("rows") or []) for t in tables)
        h += (f'<details class=grp><summary>{E(s.get("title") or s.get("head") or "")}'
              f'<span class=c>{n_rows}건</span></summary><div class=grpbody>')
        for t in texts:
            lines = [l for l in (t.get("lines") or []) if l.strip()]
            if lines:
                h += '<p class=lead>' + "<br>".join(_md(l) for l in lines[:14]) + '</p>'
        for t in tables:
            heads = t.get("headers") or []
            h += ('<div class=tblw><table><thead><tr>'
                  + "".join(f'<th>{E(x)}</th>' for x in heads)
                  + '</tr></thead><tbody>')
            for row in t.get("rows") or []:
                h += '<tr>' + "".join(f'<td>{_md(c)}</td>' for c in row) + '</tr>'
            h += '</tbody></table></div>'
        h += '</div></details>'
    return h


def path_index(codemap: dict) -> dict:
    """파일 경로 → 정답지 노드 id. 완료 항목을 정답지에 붙이는 데 쓴다."""
    idx = {}
    for node, b in (codemap.get("byNode") or {}).items():
        for key in ("src", "tests"):
            for f in b[key]:
                idx[f["path"]] = node
    return idx


def done_block(data: dict, codemap: dict, titles: dict) -> str:
    """완료 = 정답지의 어느 갈래를 구현한 일이었는지로 잇는다.

    대표님 지시: "완료된거는 정답지랑 연결되어서 정답지에서 이걸 구현위해 어떤 코드 파일을
    만들었는지 딱 링크가 되도록." 커밋이 바꾼 파일을 코드 지도에 통과시키면 기계적으로 나온다.
    """
    done = data.get("done") or []
    commits = data.get("commits") or {}
    if not done:
        return '<p class=lead>완료 기록이 없습니다.</p>'
    idx = path_index(codemap)
    rows, linked = "", 0
    for d in done:
        cs = d.get("commits") or []
        detail, nodes = "", []
        for c in cs[:3]:
            info = commits.get(c) or {}
            if info.get("subject"):
                detail += f'<div class=dim style="margin-top:4px">{E(info["subject"][:220])}</div>'
            for fpath in info.get("files") or []:
                node = idx.get(fpath)
                if node and node not in nodes:
                    nodes.append(node)
        if nodes:
            linked += 1
        chips = "".join(
            f'<span class="chip done">{E(titles.get(n, n))}</span>' for n in nodes[:6])
        files = "".join(
            f'<code>{E(f)}</code> ' for c in cs[:2]
            for f in (commits.get(c) or {}).get("files") or [])
        rows += (f'<tr><td class=dim style="white-space:nowrap">{E(d.get("date") or "")}</td>'
                 f'<td>{E(d.get("title") or "")}{detail}'
                 + (f'<div style="margin-top:6px">{chips}</div>' if chips else
                    '<div style="margin-top:6px" class=dim>정답지 연결 없음 — 커밋 기록이 없거나 문서 작업</div>')
                 + (f'<div style="margin-top:4px">{files}</div>' if files else '')
                 + '</td></tr>')
    return (f'<p class=lead>완료 {len(done)}건 중 <b>{linked}건</b>이 정답지의 갈래에 연결됩니다 — '
            f'커밋이 바꾼 파일을 코드 지도에 통과시켜 기계적으로 이었습니다. '
            f'각 줄은 무엇을 왜 그렇게 만들었는지를 그때 커밋 원문으로 펼칩니다.</p>'
            '<div class=tblw><table><thead><tr><th>날짜</th>'
            '<th>무엇을 · 어떻게 · 정답지 어느 갈래</th></tr></thead>'
            '<tbody>' + rows + '</tbody></table></div>')


def orphan_block(codemap: dict) -> str:
    """정답지에 안 붙는 코드 — 대표님이 찾던 '필요없는 코드' 후보."""
    un = sorted(codemap.get("unmapped") or [], key=lambda x: -x["lines"])
    t = codemap.get("totals") or {}
    if not un:
        return '<p class=lead>모든 코드 파일이 정답지에 연결됐습니다.</p>'
    by_kind: dict[str, list] = {}
    for r in un:
        by_kind.setdefault(r.get("kind") or "판정 필요", []).append(r)
    rows = ""
    for kind in sorted(by_kind, key=lambda k: -sum(x["lines"] for x in by_kind[k])):
        for i, r in enumerate(by_kind[kind]):
            rows += (f'<tr><td class=dim>{E(kind) if i == 0 else ""}</td>'
                     f'<td><code>{E(r["path"])}</code></td>'
                     f'<td class=num style="white-space:nowrap">{r["lines"]:,}</td></tr>')
    need = len(by_kind.get("판정 필요", [])) + len(by_kind.get("정답지에 없는 기능의 시험", []))
    return (f'<p class=lead>코드 파일 <b>{t.get("files", 0)}</b>개 중 '
            f'<b>{t.get("mapped", 0)}</b>개가 정답지의 어느 갈래를 구현하는지 확인됐습니다. '
            f'남은 <b class=warn>{len(un)}개</b>는 어느 목표에도 안 붙습니다. '
            f'다만 <b>안 붙는다고 필요 없는 것은 아닙니다</b> — 봇과 무관한 작업 도구이거나, '
            f'시험을 받치는 부품이거나, <b class=warn>정답지에 아직 없는 기능</b>입니다. '
            f'마지막 것이 진짜 신호로, <b>{need}개</b>가 여기 해당합니다 — '
            f'목표를 더할지 코드를 걷을지 판정이 필요합니다.</p>'
            '<div class=tblw><table><thead><tr><th>성격</th><th>파일</th><th>줄</th></tr></thead>'
            '<tbody>' + rows + '</tbody></table></div>')


# ── 페이지 ────────────────────────────────────────────────────────────────────

def build(scratch: Path, out: Path) -> None:
    big = bp.collect(scratch)
    if not big["trunk"]:
        raise SystemExit("목표(target-*.json)가 없습니다 — 정답지를 만들 수 없습니다.")
    codemap = json.loads((scratch / "codemap.json").read_text(encoding="utf-8"))
    data = json.loads((HERE / "plan_data.json").read_text(encoding="utf-8"))["crypto"]
    pbs = load_playbooks(scratch)
    attach_code(big["trunk"], codemap)
    gapinfo = attach_gap(big["trunk"], scratch)
    if gapinfo["orphanNodes"]:
        print(f"  경고 — 대조 결과가 붙을 노드를 못 찾음: {gapinfo['orphanNodes'][:6]}")
    # 플레이북은 목표(target-*)와 트레이더 설명(playbook-*) 양쪽에서 온다. 덮지 말고 합치되
    # 같은 (국면, 전략) 조합은 한 번만 싣는다.
    merged, seen = [], set()
    for row in (big.get("playbook") or []) + (pbs.get("playbook") or []):
        key = (str(row.get("regimeKo") or "").strip(), str(row.get("playKo") or "").strip())
        if key in seen:
            continue
        seen.add(key)
        merged.append(row)
    big["playbook"] = merged

    st = data.get("status") or {}
    body = (
        '<div class=wrap>'
        f'<div class=top><h1>{E(data.get("label") or "crypto")} — 계획</h1>'
        f'<span class=m>{E(data.get("generated_at") or "")} 기준 · 정본 PLAN.md · STATUS.md · CHANGELOG.md</span></div>'
        + kpis(data, codemap, big)
        + bp.render_section(big)
        + '<details class=grp><summary>전략 — 무기 전량 <span class=c>'
        + f'{len(pbs["weapons"])}개</span></summary><div class=grpbody>' + weapons_block(pbs) + '</div></details>'
        + '<details class=grp><summary>계획 <span class=c>열린 항목</span></summary>'
        + '<div class=grpbody>' + plan_block(data) + '</div></details>'
        + '<details class=grp><summary>진행 상황 <span class=c>'
        + E(str(st.get("updated") or "")) + '</span></summary><div class=grpbody>'
        + ('<p class=lead>' + _md(str(st.get("updated") or "")) + '</p>'
           '<div class=tblw><table><tbody>' + "".join(
            f'<tr><td class=dim style="white-space:nowrap">{E(c.get("k") or "")}</td>'
            f'<td>{_md(c.get("v") or "")}</td></tr>'
            for c in (st.get("cursor") or [])) + '</tbody></table></div>'
           if st.get("cursor") else '<p class=lead>커서가 비어 있습니다.</p>')
        + '</div></details>'
        + '<details class=grp><summary>완료 <span class=c>'
        + f'{len(data.get("done") or [])}건</span></summary><div class=grpbody>'
        + done_block(data, codemap, node_titles(big['trunk'])) + '</div></details>'
        + '<details class=grp><summary>정답지에 안 붙는 코드 <span class=c>'
        + f'{(codemap.get("totals") or {}).get("unmapped", 0)}개</span></summary>'
        + '<div class=grpbody>' + orphan_block(codemap) + '</div></details>'
        + '</div>'
    )
    page = (
        '<!doctype html><html lang=ko><head><meta charset=utf-8>'
        '<meta name=viewport content="width=device-width,initial-scale=1">'
        f'<title>{E(data.get("label") or "crypto")} 계획</title>'
        f'<style>{CSS_PAGE}</style></head><body>{body}</body></html>'
    )
    out.write_text(page, encoding="utf-8")
    l1, l2, l3 = bp.count_nodes(big["trunk"])
    t = codemap.get("totals") or {}
    print(f"정답지 {l1}·{l2}·{l3} · 미정 {bp.count_undecided(big['trunk'])} · "
          f"무기 {len(pbs['weapons'])} · 플레이북 {len(big['playbook'])}행")
    print(f"코드 {t.get('mapped')}/{t.get('files')} 연결 · 미연결 {t.get('unmapped')}")
    print(f"-> {out}  ({len(page.encode('utf-8')):,} B)")


def main() -> None:
    scratch = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "cryptoplan.html"
    build(scratch, out)


if __name__ == "__main__":
    main()
