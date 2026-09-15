"""큰 그림 다이어그램 생성기 — 목표 명세를 3층 드릴다운 다이어그램으로 낸다.

대표님 2026-09-15 지시:
  "큰그림에는 목표를 설명하라고. 지금 저런 오류들이 남아있으니까 목표를 보면서 수정해나가야할거아니야.
   글로 한번에 다 쳐박으면 너무 복잡하니까 다이어그램으로 큰 줄기를 그리고 섹터하나 클릭하면
   거기서 확대되면서 팝업으로 관련된 로직이 다이어그램으로 나오고 거기서 또 섹터 클릭하면 세부적인게
   나오도록. 그래야 좀 뭔가 통일되고 목표를 파악하지, 필요없는 코드도 알수있고."

따라서 이 화면이 그리는 것은 **현재 코드가 하는 일이 아니라 목표**다. 코드는 대조 대상으로만 붙는다.

입력 = scratchpad 또는 지정 폴더의 JSON:
  target-*.json    설계 문서에서 캔 **목표** (nodes 트리 3층 + playbook)
  playbook-*.json  트레이더 언어 설명 (있으면 detail 보강)
  stage-*.json     현재 코드 실측 (있으면 '지금' 칸에 대조로만)

출력 = 자립 HTML 조각(외부 요청 0). `plan_render.py` 가 만든 페이지에 끼워 넣거나 단독으로 연다.
"""
from __future__ import annotations

import html
import json
import sys
from pathlib import Path

# ── 데이터 적재 ────────────────────────────────────────────────────────────────


def _load(folder: Path, prefix: str) -> list[dict]:
    out = []
    for f in sorted(folder.glob(f"{prefix}*.json")):
        try:
            out.append({"file": f.name, "data": json.loads(f.read_text(encoding="utf-8"))})
        except json.JSONDecodeError as exc:
            print(f"  건너뜀 {f.name} — JSON 아님: {exc}")
    return out


def collect(folder: Path) -> dict:
    """target-*.json 을 하나의 트리로 합치고, playbook 행을 모은다."""
    trunk: list[dict] = []
    playbook: list[dict] = []
    seen: set[str] = set()
    for item in _load(folder, "target-"):
        d = item["data"]
        for node in d.get("nodes") or []:
            nid = node.get("id")
            if not nid or nid in seen:
                continue
            seen.add(nid)
            node["_src"] = item["file"]
            trunk.append(node)
        for row in d.get("playbook") or []:
            playbook.append(row)
    # 전략 담당이 낸 플레이북도 합친다.
    # 담당마다 최상위를 객체로 내기도 하고 단(stage) 배열로 내기도 해서 둘 다 받는다.
    for item in _load(folder, "playbook-"):
        for d in (item["data"] if isinstance(item["data"], list) else [item["data"]]):
            if isinstance(d, dict):
                playbook.extend(d.get("playbook") or [])
    return {"trunk": trunk, "playbook": playbook}


def count_nodes(nodes: list[dict]) -> tuple[int, int, int]:
    l1 = len(nodes)
    l2 = sum(len(n.get("children") or []) for n in nodes)
    l3 = sum(len(c.get("children") or []) for n in nodes for c in (n.get("children") or []))
    return l1, l2, l3


def count_undecided(nodes: list[dict]) -> int:
    total = 0
    def walk(ns):
        nonlocal total
        for n in ns:
            total += len((n.get("detail") or {}).get("undecided") or [])
            walk(n.get("children") or [])
    walk(nodes)
    return total


# ── HTML ──────────────────────────────────────────────────────────────────────

CSS = """
.bp{--bp-ink:#e8e8ea;--bp-dim:#8a8a91;--bp-mute:#6a6a71;--bp-line:#2a2a2e;--bp-soft:#17171a;
    --bp-bg:#0e0e10;--bp-acc:#5b9dd9;--bp-warn:#d9a441;color:var(--bp-ink)}
.bp *{box-sizing:border-box}
.bp-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 4px}
.bp-head h3{margin:0;font-size:15px;font-weight:600;letter-spacing:-.01em}
.bp-head .bp-sub{font-size:12px;color:var(--bp-dim)}
.bp-note{font-size:12px;color:var(--bp-dim);line-height:1.6;margin:0 0 16px}
.bp-note b{color:var(--bp-ink);font-weight:500}

/* 큰 줄기 — 데스크톱은 가로 흐름, 모바일은 세로 */
.bp-flow{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:stretch}
.bp-node{position:relative;text-align:left;width:100%;min-width:0;background:var(--bp-soft);
  border:1px solid var(--bp-line);border-radius:6px;padding:10px 11px;cursor:pointer;
  font:inherit;color:inherit;display:flex;flex-direction:column;gap:5px;
  transition:border-color .18s ease,background .18s ease}
.bp-node:hover{border-color:#3d3d44;background:#1c1c20}
.bp-node:focus-visible{outline:2px solid var(--bp-ink);outline-offset:-2px}
.bp-node .bp-t{font-size:13px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.bp-node .bp-l{font-size:11.5px;color:var(--bp-dim);line-height:1.5;overflow-wrap:anywhere}
.bp-node .bp-meta{margin-top:auto;display:flex;gap:6px;align-items:center;flex-wrap:wrap;
  font-size:10.5px;color:var(--bp-mute);letter-spacing:.02em}
.bp-chev{color:var(--bp-mute)}
.bp-tag{border:1px solid var(--bp-line);border-radius:4px;padding:1px 5px;white-space:nowrap}
.bp-tag.warn{color:var(--bp-warn);border-color:#4a3a1c}

/* 팝업 */
.bp-modal{position:fixed;inset:0;z-index:60;display:none;padding:16px;
  background:rgba(4,4,6,.72);overflow-y:auto}
.bp-modal[open]{display:block}
.bp-sheet{max-width:920px;margin:0 auto;background:var(--bp-bg);border:1px solid var(--bp-line);
  border-radius:8px;padding:16px}
.bp-crumb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--bp-dim);
  margin-bottom:10px}
.bp-crumb button{background:none;border:0;color:var(--bp-acc);font:inherit;cursor:pointer;padding:0}
.bp-crumb button:hover{text-decoration:underline}
.bp-close{float:right;background:none;border:1px solid var(--bp-line);border-radius:4px;
  color:var(--bp-dim);font:inherit;font-size:12px;padding:3px 9px;cursor:pointer}
.bp-close:hover{color:var(--bp-ink);border-color:#3d3d44}
.bp-sheet h4{margin:0 0 6px;font-size:16px;font-weight:600;letter-spacing:-.01em}
.bp-sheet .bp-summary{font-size:13px;color:var(--bp-dim);line-height:1.65;margin:0 0 14px}

/* 상세 */
.bp-sec{border-top:1px solid var(--bp-line);padding:12px 0 2px}
.bp-sec:first-of-type{border-top:0}
.bp-sec h5{margin:0 0 7px;font-size:11px;font-weight:500;color:var(--bp-mute);
  letter-spacing:.06em;text-transform:uppercase}
.bp-goal{font-size:13.5px;line-height:1.7;margin:0}
.bp-list{display:flex;flex-direction:column;gap:7px}
.bp-item{font-size:12.5px;line-height:1.6}
.bp-item .k{color:var(--bp-ink);font-weight:500}
.bp-item .v{color:var(--bp-dim)}
.bp-num{color:var(--bp-acc);font-variant-numeric:tabular-nums}
.bp-ref{display:inline-block;font-size:10.5px;color:var(--bp-mute);margin-left:6px;
  font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.bp-undecided{border-left:2px solid var(--bp-warn);padding:2px 0 2px 10px;
  font-size:12.5px;line-height:1.6;color:var(--bp-warn)}
.bp-empty{font-size:12px;color:var(--bp-mute);line-height:1.6}

/* 플레이북 표 */
.bp-tblw{overflow-x:auto;border:1px solid var(--bp-line);border-radius:6px}
.bp-tbl{width:100%;border-collapse:collapse;font-size:12px}
.bp-tbl th{text-align:left;font-weight:500;color:var(--bp-mute);font-size:10.5px;
  letter-spacing:.05em;text-transform:uppercase;padding:8px 10px;border-bottom:1px solid var(--bp-line);
  white-space:nowrap}
.bp-tbl td{padding:8px 10px;border-bottom:1px solid var(--bp-line);vertical-align:top;line-height:1.55}
.bp-tbl tr:last-child td{border-bottom:0}
.bp-tbl td.w{color:var(--bp-dim)}


/* 접는 표 — 첫 화면을 짧게 두려고 플레이북을 접는다 */
details.bp-fold{border-top:1px solid var(--bp-line);margin-top:12px}
details.bp-fold>summary{cursor:pointer;list-style:none;padding:11px 0 9px;display:flex;
  align-items:baseline;gap:8px;font-size:11px;font-weight:500;color:var(--bp-mute);
  letter-spacing:.06em;text-transform:uppercase}
details.bp-fold>summary::-webkit-details-marker{display:none}
details.bp-fold>summary::before{content:'▸';font-size:10px;transition:transform .15s}
details.bp-fold[open]>summary::before{transform:rotate(90deg)}
details.bp-fold>summary .bp-c{margin-left:auto;text-transform:none;letter-spacing:0;
  font-variant-numeric:tabular-nums}


/* 코드 연결 — 정답지 갈래마다 '이걸 구현한 파일' */
.bp-codemeta{font-size:12px;color:var(--bp-dim);margin-bottom:7px}
.bp-w{color:var(--bp-warn)}
details.bp-files>summary{cursor:pointer;list-style:none;font-size:11.5px;color:var(--bp-acc);
  padding:3px 0;display:inline-block}
details.bp-files>summary::-webkit-details-marker{display:none}
details.bp-files>summary::before{content:'▸ ';font-size:10px}
details.bp-files[open]>summary::before{content:'▾ '}
.bp-file{display:flex;gap:8px;align-items:baseline;justify-content:space-between;
  padding:3px 0;border-bottom:1px solid var(--bp-line);font-size:11.5px}
.bp-file:last-child{border-bottom:0}
.bp-file code{color:var(--bp-dim);overflow-wrap:anywhere;font:11px/1.5 ui-monospace,Consolas,monospace}
.bp-ln{color:var(--bp-mute);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:10.5px}
.bp-filehead{font-size:10.5px;color:var(--bp-mute);letter-spacing:.05em;text-transform:uppercase;
  margin-top:9px;padding-top:7px;border-top:1px solid var(--bp-line)}

@media (max-width:640px){
  .bp-flow{grid-template-columns:1fr}
  .bp-modal{padding:8px}
  .bp-sheet{padding:13px}
}
"""

JS = """
(function(){
  var BIG = window.__BIG__ || {trunk:[],playbook:[]};
  var STATUS = {ok:'목표대로', gap:'어긋남', missing:'미구현', unused:'만들고 안 씀', unknown:'미확인'};
  var stack = [];            // 드릴다운 경로
  var modal = document.getElementById('bpModal');
  var sheet = document.getElementById('bpSheet');
  var lastFocus = null;

  function esc(s){ var d=document.createElement('div'); d.textContent=(s==null?'':String(s)); return d.innerHTML; }

  function nodeCard(n, path){
    var kids = (n.children||[]).length;
    var und  = ((n.detail||{}).undecided||[]).length;
    return '<button type=button class=bp-node data-path="'+esc(path)+'">'
      + '<span class=bp-t>'+esc(n.title||n.id)+'</span>'
      + (n.koLine?'<span class=bp-l>'+esc(n.koLine)+'</span>':'')
      + '<span class=bp-meta>'
        + (kids?'<span class=bp-tag>'+kids+'갈래</span>':'<span class=bp-tag>상세</span>')
        + (und?'<span class="bp-tag warn">미정 '+und+'</span>':'')
        + ((n.code&&n.code.n)?'<span class=bp-tag>코드 '+n.code.n+'</span>':'')
        + '<span class=bp-chev>→</span>'
      + '</span></button>';
  }

  function list(items, render){
    if(!items || !items.length) return '';
    return '<div class=bp-list>'+items.map(render).join('')+'</div>';
  }
  function ref(r){ return r?'<span class=bp-ref>'+esc(r)+'</span>':''; }
  function num(v){ return v?' <span class=bp-num>'+esc(v)+'</span>':''; }

  function detailHtml(d, hasKids){
    // 갈래가 있는 박스는 상세가 없어도 빈 안내를 붙이지 않는다 — 아래로 더 들어가면 되기 때문이다.
    if(!d) return hasKids ? '' : '<div class=bp-empty>이 갈래의 상세 목표가 아직 적히지 않았습니다.</div>';
    var h = '';
    if(d.goalKo) h += '<div class=bp-sec><h5>목표 — 완성되면 이렇게 동작한다</h5><p class=bp-goal>'+esc(d.goalKo)+'</p></div>';
    if((d.dataKo||[]).length) h += '<div class=bp-sec><h5>무슨 자료를 어떻게 모으나</h5>'
      + list(d.dataKo, function(x){ return '<div class=bp-item><span class=k>'+esc(x.what)+'</span> <span class=v>'+esc(x.fromKo)+'</span>'+ref(x.ref)+'</div>'; })+'</div>';
    if((d.computeKo||[]).length) h += '<div class=bp-sec><h5>그걸로 무엇을 어떻게 계산하나</h5>'
      + list(d.computeKo, function(x){ return '<div class=bp-item><span class=k>'+esc(x.stepKo)+'</span> <span class=v>'+esc(x.howKo)+'</span>'+num(x.numbers)+ref(x.ref)+'</div>'; })+'</div>';
    if((d.criteriaKo||[]).length) h += '<div class=bp-sec><h5>어떤 조건이면 어떻게 판정하나</h5>'
      + list(d.criteriaKo, function(x){ return '<div class=bp-item><span class=k>'+esc(x.whenKo)+'</span> <span class=v>→ '+esc(x.thenKo)+'</span>'+num(x.numbers)+ref(x.ref)+'</div>'; })+'</div>';
    if((d.whyKo||[]).length) h += '<div class=bp-sec><h5>왜 이렇게 정했나</h5>'
      + list(d.whyKo, function(x){ return '<div class=bp-item><span class=v>'+esc(x.claimKo)+'</span>'+ref(x.ref)+'</div>'; })+'</div>';
    if((d.undecided||[]).length) h += '<div class=bp-sec><h5>아직 정해지지 않은 것 — 대표님 결정</h5>'
      + list(d.undecided, function(x){ return '<div class=bp-undecided>'+esc(x)+'</div>'; })+'</div>';
    // 목표 대비 현재 — 이 화면의 존재 이유다. 맞으면 맞다고, 어긋나면 어떻게 어긋났는지 적는다.
    if((d.nowKo||[]).length) h += '<div class=bp-sec><h5>지금은 어떤가 — 목표와 대조</h5>'
      + list(d.nowKo, function(x){
          var st = x.status||'unknown';
          return '<div class="bp-now '+esc(st)+'"><span class=bp-st>'+esc(STATUS[st]||'미확인')+'</span> '
               + '<span class=v>'+esc(x.textKo)+'</span>'+ref(x.ref)+'</div>'; })+'</div>';
    return h || (hasKids ? '' : '<div class=bp-empty>이 갈래의 상세 목표가 아직 적히지 않았습니다.</div>');
  }

  function codeHtml(c){
    // 연결된 파일이 없으면 숨기지 않는다 — 구현이 없는 건지, 다른 갈래 안에 섞여 있는 건지
    // 판정이 필요한 자리이기 때문이다(design.md §1-2, 빈칸을 라벨로 덮지 않는다).
    if(!c || (!c.n && !c.tn))
      return '<div class=bp-sec><h5>이걸 구현하려고 만든 코드</h5>'
        + '<div class=bp-empty>이 갈래에 <b>직접 연결된 파일이 없습니다.</b> '
        + '다른 갈래의 코드 안에 섞여 구현됐거나, 아직 구현되지 않았습니다 — 어느 쪽인지 판정이 필요합니다.</div></div>';
    var srcRows = c.src.map(function(f){
      return '<div class=bp-file><code>'+esc(f.path)+'</code><span class=bp-ln>'+f.lines.toLocaleString()+'줄</span></div>'; }).join('');
    var testRows = c.tests.map(function(f){
      return '<div class=bp-file><code>'+esc(f.path)+'</code><span class=bp-ln>'+f.lines.toLocaleString()+'줄</span></div>'; }).join('');
    var hasList = c.src.length || c.tests.length;
    return '<div class=bp-sec><h5>이걸 구현하려고 만든 코드</h5>'
      + '<div class=bp-codemeta>소스 '+c.n+'개 · '+c.lines.toLocaleString()+'줄'
      + (c.tn ? ' · 이를 지키는 시험 '+c.tn+'개' : ' · <span class=bp-w>이 갈래를 지키는 시험이 없습니다</span>')+'</div>'
      + (hasList
          ? '<details class=bp-files><summary>파일 보기</summary>'+srcRows
            + (testRows ? '<div class=bp-filehead>시험</div>'+testRows : '')+'</details>'
          : '<div class=bp-empty>아래 갈래들이 나눠 구현합니다 — 파일은 각 갈래에서 봅니다.</div>')
      + '</div>';
  }

  function find(path){
    var parts = String(path).split('>');
    var cur = null, list_ = BIG.trunk;
    for(var i=0;i<parts.length;i++){
      cur = null;
      for(var j=0;j<list_.length;j++){ if(list_[j].id===parts[i]){ cur=list_[j]; break; } }
      if(!cur) return null;
      list_ = cur.children||[];
    }
    return cur;
  }

  function render(){
    var path = stack[stack.length-1];
    var n = find(path);
    if(!n){ close(); return; }
    var crumb = '<div class=bp-crumb><button type=button data-up="0">큰 그림</button>';
    for(var i=0;i<stack.length;i++){
      var seg = find(stack[i]);
      crumb += '<span>›</span>'+(i===stack.length-1
        ? '<span>'+esc(seg?seg.title:'')+'</span>'
        : '<button type=button data-up="'+(i+1)+'">'+esc(seg?seg.title:'')+'</button>');
    }
    crumb += '</div>';
    var kids = n.children||[];
    sheet.innerHTML = '<button type=button class=bp-close data-close>닫기 ✕</button>'
      + crumb
      + '<h4>'+esc(n.title||n.id)+'</h4>'
      + (n.summaryKo?'<p class=bp-summary>'+esc(n.summaryKo)+'</p>':'')
      + (kids.length
          ? '<div class=bp-sec><h5>이 안의 갈래 — 누르면 더 들어갑니다</h5><div class=bp-flow>'
            + kids.map(function(k){ return nodeCard(k, path+'>'+k.id); }).join('')+'</div></div>'
          : '')
      + detailHtml(n.detail, kids.length > 0)
      + codeHtml(n.code);
    sheet.scrollTop = 0;
    modal.scrollTop = 0;
  }

  function open(path){
    if(!stack.length) lastFocus = document.activeElement;
    stack.push(path);
    modal.setAttribute('open','');
    render();
    var f = sheet.querySelector('.bp-close'); if(f) f.focus();
  }
  function close(){
    stack = [];
    modal.removeAttribute('open');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function(e){
    var node = e.target.closest ? e.target.closest('.bp-node') : null;
    if(node && node.dataset.path){
      if(stack.length) { stack.push(node.dataset.path); render(); var f=sheet.querySelector('.bp-close'); if(f) f.focus(); }
      else open(node.dataset.path);
      return;
    }
    if(e.target.closest && e.target.closest('[data-close]')){ close(); return; }
    var up = e.target.closest ? e.target.closest('[data-up]') : null;
    if(up){ var k = parseInt(up.dataset.up,10); if(k===0){ close(); } else { stack = stack.slice(0,k); render(); } return; }
    if(e.target === modal) close();
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape' && modal.hasAttribute('open')) close();
  });

  // 큰 줄기 그리기
  var root = document.getElementById('bpTrunk');
  if(root) root.innerHTML = BIG.trunk.map(function(n){ return nodeCard(n, n.id); }).join('');
})();
"""


def render_section(big: dict) -> str:
    l1, l2, l3 = count_nodes(big["trunk"])
    und = count_undecided(big["trunk"])
    pb = big.get("playbook") or []

    rows = ""
    for r in pb:
        rows += (
            "<tr><td>{regime}</td><td>{play}</td><td class=w>{when}</td>"
            "<td class=bp-num>{num}</td><td class=w>{ref}</td></tr>"
        ).format(
            regime=html.escape(str(r.get("regimeKo") or "—")),
            play=html.escape(str(r.get("playKo") or "—")),
            when=html.escape(str(r.get("whenKo") or "—")),
            num=html.escape(str(r.get("numbers") or "")),
            ref=html.escape(str(r.get("ref") or "")),
        )
    # 플레이북은 행이 많아 첫 화면을 길게 만든다 — 접어서 낸다(대표님 "너무 세로로 길다").
    playbook_html = (
        "<details class=bp-fold><summary>플레이북 — 국면 × 전략별 발화 조건"
        f"<span class=bp-c>{len(pb)}행</span></summary>"
        "<div class=bp-tblw><table class=bp-tbl><thead><tr>"
        "<th>국면</th><th>전략</th><th>어떤 조건에서</th><th>수치</th><th>근거</th>"
        "</tr></thead><tbody>" + rows + "</tbody></table></div></details>"
    ) if rows else (
        "<div class=bp-sec><h5>플레이북</h5><div class=bp-empty>"
        "국면 × 전략 조합이 아직 채워지지 않았습니다.</div></div>"
    )

    return (
        "<style>" + CSS + "</style>\n"
        '<section class=bp id=bigpicture>\n'
        '  <div class=bp-head><h3>큰 그림 — 완성되면 이렇게 판단한다</h3>'
        f'  <span class=bp-sub>갈래 {l1} · {l2} · {l3} · 미정 {und}건</span></div>\n'
        '  <p class=bp-note>이 그림은 <b>목표</b>입니다. 지금 코드가 하는 일이 아니라 '
        '<b>무엇을 해야 하는가</b>를 적어 둔 정답표이고, 코드는 이 기준에 대조합니다. '
        '박스를 누르면 그 안의 갈래가 열리고, 거기서 또 누르면 세부 판정까지 내려갑니다. '
        '<b>노란 표시는 설계에 아직 정해지지 않은 것</b>으로 대표님 결정이 필요한 자리입니다.</p>\n'
        '  <div class=bp-flow id=bpTrunk></div>\n'
        f"  {playbook_html}\n"
        '</section>\n'
        '<div class=bp-modal id=bpModal role=dialog aria-modal=true aria-label="큰 그림 상세">'
        '<div class="bp bp-sheet" id=bpSheet></div></div>\n'
        "<script>window.__BIG__=" + json.dumps(big, ensure_ascii=False) + ";</script>\n"
        "<script>" + JS + "</script>\n"
    )


def main() -> None:
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else folder / "bigpicture.html"
    big = collect(folder)
    l1, l2, l3 = count_nodes(big["trunk"])
    if not l1:
        print("목표 JSON(target-*.json)이 없습니다 — 아무것도 만들지 않았습니다.")
        raise SystemExit(2)
    frag = render_section(big)
    out.write_text(frag, encoding="utf-8")
    print(f"L1 {l1} · L2 {l2} · L3 {l3} · 미정 {count_undecided(big['trunk'])}건 "
          f"· 플레이북 {len(big['playbook'])}행")
    print(f"-> {out}  ({len(frag.encode('utf-8')):,} B)")


if __name__ == "__main__":
    main()
