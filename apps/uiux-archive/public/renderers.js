/**
 * AIBRAIN Frontend Atlas — 승인 구현 렌더러 레지스트리
 *
 * specimen.spec 을 받아 sandbox iframe 안에서 동작하는 HTML 문서를 만든다.
 * 서버 CSP: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:
 * → 외부 폰트·이미지·차트 라이브러리 불가. 차트는 전부 인라인 SVG.
 *
 * 등락 색은 stockbot-v3 desk.html / crypto desk_ui.html 실측 관례를 따른다.
 * 상승·롱 = 적(oklch hue 25), 하락·숏 = 청(hue 250). 색만으로 뜻을 전달하지 않고
 * 부호·글리프·텍스트를 함께 둔다(색 소거 테스트).
 */

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
  )

const num = (value, digits = 0) =>
  Number(value).toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits })

const signed = (value, digits = 2) => (value > 0 ? "+" : value < 0 ? "−" : "") + num(Math.abs(value), digits)

const dirClass = (value) => (value > 0 ? "up" : value < 0 ? "down" : "flat")
const dirGlyph = (value) => (value > 0 ? "▲" : value < 0 ? "▼" : "–")
const dirWord = (value) => (value > 0 ? "상승" : value < 0 ? "하락" : "보합")

/** 결정적 의사난수 — 표본 화면이 새로고침마다 흔들리지 않게 한다. */
function seeded(seed) {
  let state = seed >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return ((state >>> 0) % 10000) / 10000
  }
}

function series(seed, count, start, drift, volatility) {
  const rand = seeded(seed)
  const out = []
  let value = start
  for (let i = 0; i < count; i += 1) {
    value = value * (1 + drift + (rand() - 0.5) * volatility)
    out.push(value)
  }
  return out
}

/** 값 배열을 SVG 경로로. y 는 위가 0 이므로 뒤집는다. */
function linePath(values, width, height, pad = 2) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const stepX = (width - pad * 2) / (values.length - 1 || 1)
  return values
    .map((value, i) => {
      const x = pad + i * stepX
      const y = pad + (height - pad * 2) * (1 - (value - min) / span)
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(" ")
}

const BASE_CSS = `
:root{
  --ink:#15171a; --muted:#5c6470; --quiet:#6b7280; --line:#d9dde3; --line-strong:#bbc1cb;
  --surface:#ffffff; --soft:#f5f6f8; --rail:#151719; --rail-line:#32363b;
  --accent:#3158e6; --accent-soft:#edf1ff;
  --up:#c0392f; --up-soft:#fdf0ee; --down:#2f5fb0; --down-soft:#eef3fb; --flat:#6b7280;
  --success:#157a54; --warning:#8a5200; --danger:#bd3737;
  --r-sm:6px; --r-md:10px; --r-lg:16px;
  --ease:cubic-bezier(.16,1,.3,1);
  --t-caption:.75rem; --t-meta:.8125rem; --t-body:.9375rem; --t-sub:1.0625rem; --t-head:1.25rem;
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s6:24px; --s8:32px;
  color-scheme:light;
}
*{box-sizing:border-box}
html,body{margin:0}
body{
  padding:var(--s6); min-width:280px; background:var(--soft); color:var(--ink);
  font-family:"Segoe UI Variable","Segoe UI","Apple SD Gothic Neo",system-ui,sans-serif;
  font-size:var(--t-body); line-height:1.5; font-synthesis:none;
}
h1,h2,h3,h4{margin:0; font-weight:600; line-height:1.3}
p{margin:0}
ul,ol{margin:0; padding:0; list-style:none}
.num{font-variant-numeric:tabular-nums lining-nums; font-feature-settings:"tnum" 1}
code,.mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-variant-numeric:tabular-nums}
button{font:inherit; color:inherit; background:none; border:0; cursor:pointer}
:focus-visible{outline:3px solid rgb(49 88 230 / 45%); outline-offset:2px; border-radius:var(--r-sm)}
/* margin:-1px 와 clip-path 가 없으면 이 요소가 스크롤된 조상 안에서 문서를
   가로로 늘린다(표 안의 .sr 이 320px 문서를 345px 로 만든 실측 사례). */
.sr{position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden;
  clip:rect(0,0,0,0); clip-path:inset(50%); white-space:nowrap; border:0}
/* .sr 은 absolute 라 위치 지정 조상이 없으면 스크롤된 표 안의 좌표를 따라가며
   문서를 가로로 늘린다. 셀을 containing block 으로 만들어 가둔다.
   (sticky 를 쓰는 셀은 자기 선언이 더 구체적이라 그대로 유지된다.) */
td, th{position:relative}

/* grid·flex 자식의 기본 min-width 는 auto 라서 내용이 컨테이너를 밀어낸다.
   좁은 폭에서 문서 전체가 가로로 넘치는 원인이므로 기반에서 0 으로 고정한다. */
.panel{background:var(--surface); border:1px solid var(--line); border-radius:var(--r-md); padding:var(--s4); min-width:0}
.stack{display:flex; flex-direction:column; gap:var(--s4); min-width:0}
.stack > *{min-width:0}
.kv dd, .kv2 dd{min-width:0; overflow-wrap:anywhere}
.row{display:flex; align-items:center; gap:var(--s2); flex-wrap:wrap}
.between{display:flex; align-items:baseline; justify-content:space-between; gap:var(--s3)}
.hd{display:flex; align-items:baseline; justify-content:space-between; gap:var(--s3); margin-bottom:var(--s3)}
.hd h2{font-size:var(--t-sub)}
.sub{color:var(--muted); font-size:var(--t-meta)}
.note{color:var(--muted); font-size:var(--t-caption); line-height:1.45}
.demo-tag{color:var(--quiet); font-size:var(--t-caption)}
.divider{height:1px; background:var(--line); border:0; margin:var(--s3) 0}

.up{color:var(--up)} .down{color:var(--down)} .flat{color:var(--flat)}
.chip{display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:999px;
  font-size:var(--t-caption); font-weight:600; border:1px solid var(--line-strong); background:var(--surface)}
.chip.live{color:var(--success); border-color:#a9d5c3; background:#eff8f4}
.chip.warn{color:var(--warning); border-color:#e0c48c; background:#fdf6e9}
.chip.bad{color:var(--danger); border-color:#e6b3b3; background:#fdf0f0}
.chip.dim{color:var(--muted); background:var(--soft)}
.dot{width:7px; height:7px; border-radius:50%; background:currentColor; flex:none}

.kv{display:grid; grid-template-columns:minmax(88px,auto) 1fr; gap:var(--s1) var(--s3); align-items:baseline}
.kv dt{color:var(--muted); font-size:var(--t-meta)}
.kv dd{margin:0; font-variant-numeric:tabular-nums}

.empty{border:1px dashed var(--line-strong); border-radius:var(--r-md); padding:var(--s4);
  background:var(--soft); color:var(--muted)}
.empty strong{display:block; color:var(--ink); font-size:var(--t-meta); margin-bottom:var(--s1)}

.skeleton{background:linear-gradient(90deg,#e9ecf1 25%,#f4f6f9 37%,#e9ecf1 63%);
  background-size:400% 100%; animation:shimmer 1.4s linear infinite; border-radius:var(--r-sm)}
@keyframes shimmer{from{background-position:100% 0}to{background-position:0 0}}
@keyframes flashBg{from{background:var(--accent-soft)}to{background:transparent}}
.flash{animation:flashBg .6s var(--ease)}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.001ms !important; animation-iteration-count:1 !important;
    transition-duration:.001ms !important}
  .skeleton{animation:none; background:#e9ecf1}
}
@media (max-width:520px){ body{padding:var(--s4)} }
`

/**
 * 스테이지 계약: 렌더 완료 후 부모에 aibrain:specimen-ready 를 보내야
 * app.js 가 4초 타임아웃을 해제하고 iframe 을 노출한다(app.js 의 message 리스너).
 * 위젯 스크립트가 먼저 실행된 뒤 마지막에 보낸다.
 */
const READY_SIGNAL = `try{parent.postMessage({type:"aibrain:specimen-ready"},"*")}catch(e){}`

function shell(example, body, extraCss = "", script = "") {
  const title = esc(example.spec?.title || example.id)
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${BASE_CSS}${extraCss}</style></head>
<body>${body}<script>${script ? `try{${script}}catch(e){}` : ""}${READY_SIGNAL}<\/script></body></html>`
}

/** 스테이지 상단 공통 머리말 — 무엇을 보는 화면인지 한 줄로 고정한다. */
function head(spec, right = "") {
  return `<div class="hd"><h2>${esc(spec.title)}</h2>${right}</div>`
}

export function rendererExists(renderer) {
  return Object.prototype.hasOwnProperty.call(RENDERERS, renderer)
}

export function renderSpecimen(example) {
  const renderer = RENDERERS[example?.renderer]
  if (!renderer) {
    return shell(
      example ?? { id: "unknown" },
      `<div class="empty"><strong>렌더러를 찾지 못했습니다</strong><p class="note">specimen.renderer 값이 레지스트리에 없습니다.</p></div>`
    )
  }
  return renderer(example)
}

/* ── 차트 ─────────────────────────────────────────────────────────────── */

/**
 * price-scrub — 스크럽 가격 차트
 * 차용: 60fps:trading-view-stock-graph 의 "드래그하면 수직선과 툴팁이 값·시각을
 * 실시간 갱신하는" topology 와 skeleton→차트 전환. 원본의 red↔green 색 전환과
 * morph 곡선, TradingView 표면은 복제하지 않는다.
 */
function priceScrub(example) {
  const spec = example.spec
  const points = series(20260903, 96, 71500, 0.0004, 0.012)
  const w = 720
  const h = 220
  const path = linePath(points, w, h, 6)
  const last = points[points.length - 1]
  const first = points[0]
  const delta = ((last - first) / first) * 100
  const ranges = ["1일", "1주", "1개월", "3개월", "1년"]
  const css = `
.scrub{position:relative; touch-action:none; cursor:crosshair}
.scrub svg{display:block; width:100%; height:auto}
.scrub .line{fill:none; stroke:var(--up); stroke-width:1.75; vector-effect:non-scaling-stroke}
.scrub .area{fill:var(--up-soft)}
.scrub .cross{stroke:var(--ink); stroke-width:1; stroke-dasharray:3 3; opacity:0}
.scrub .knob{fill:var(--surface); stroke:var(--up); stroke-width:2; opacity:0}
.scrub.active .cross,.scrub.active .knob{opacity:1}
.tip{position:absolute; top:0; left:0; min-width:132px; padding:6px 9px; border-radius:var(--r-sm);
  background:var(--rail); color:#fff; font-size:var(--t-caption); pointer-events:none;
  opacity:0; transform:translate(-50%,-4px); transition:opacity .12s var(--ease)}
.scrub.active .tip{opacity:1}
.tip b{display:block; font-size:var(--t-meta); font-variant-numeric:tabular-nums}
.ranges{display:flex; gap:2px; padding:3px; background:var(--soft); border-radius:999px}
.ranges button{padding:5px 11px; border-radius:999px; font-size:var(--t-caption); color:var(--muted);
  transition:color .14s var(--ease), background-color .14s var(--ease)}
.ranges button[aria-pressed="true"]{background:var(--surface); color:var(--ink); font-weight:600;
  box-shadow:0 1px 2px rgb(21 23 26 / 10%)}
.price{font-size:1.6rem; font-weight:600; font-variant-numeric:tabular-nums}
.skel-chart{height:220px}`

  const script = `
(function(){
  var wrap=document.getElementById('scrub');
  var svg=wrap.querySelector('svg'), cross=wrap.querySelector('.cross'),
      knob=wrap.querySelector('.knob'), tip=wrap.querySelector('.tip'),
      out=document.getElementById('scrub-live');
  var data=${JSON.stringify(points.map((v) => Math.round(v)))};
  var W=${w}, H=${h}, PAD=6;
  var min=Math.min.apply(null,data), max=Math.max.apply(null,data), span=(max-min)||1;
  var idx=data.length-1;
  function fmt(n){return n.toLocaleString('ko-KR');}
  function stamp(i){var m=9*60+(i*5); var hh=Math.floor(m/60), mm=m%60;
    return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;}
  function place(i){
    idx=Math.max(0,Math.min(data.length-1,i));
    var x=PAD+idx*((W-PAD*2)/(data.length-1));
    var y=PAD+(H-PAD*2)*(1-(data[idx]-min)/span);
    cross.setAttribute('x1',x); cross.setAttribute('x2',x);
    knob.setAttribute('cx',x); knob.setAttribute('cy',y);
    var r=svg.getBoundingClientRect();
    tip.style.left=(x/W*r.width)+'px'; tip.style.top=(y/H*r.height-40)+'px';
    tip.innerHTML='<b>'+fmt(data[idx])+'원</b>'+stamp(idx);
    out.textContent=stamp(idx)+' '+fmt(data[idx])+'원';
  }
  function fromEvent(e){
    var r=svg.getBoundingClientRect();
    var ratio=(e.clientX-r.left)/r.width;
    place(Math.round(ratio*(data.length-1)));
  }
  // 크로스헤어는 끄는 중이거나 포커스가 있는 동안 보인다.
  // pointerup 에서 무조건 지우면 클릭으로 진입한 키보드 사용자가 지시자를 잃는다.
  var dragging=false;
  function sync(){ wrap.classList.toggle('active', dragging || document.activeElement===wrap); }
  wrap.addEventListener('pointerdown',function(e){dragging=true; wrap.setPointerCapture(e.pointerId); sync(); fromEvent(e);});
  wrap.addEventListener('pointermove',function(e){if(dragging)fromEvent(e);});
  wrap.addEventListener('pointerup',function(){dragging=false; sync();});
  wrap.addEventListener('pointercancel',function(){dragging=false; sync();});
  wrap.addEventListener('focus',function(){sync(); place(idx);});
  wrap.addEventListener('blur',function(){dragging=false; sync();});
  wrap.addEventListener('keydown',function(e){
    var step=e.shiftKey?12:1;
    if(e.key==='ArrowRight'){place(idx+step); e.preventDefault();}
    if(e.key==='ArrowLeft'){place(idx-step); e.preventDefault();}
    if(e.key==='Home'){place(0); e.preventDefault();}
    if(e.key==='End'){place(data.length-1); e.preventDefault();}
  });
  var tabs=document.querySelectorAll('.ranges button');
  tabs.forEach(function(b){b.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-pressed','false');});
    b.setAttribute('aria-pressed','true');
  });});
})();`

  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<div class="ranges" role="group" aria-label="기간 선택">${ranges
      .map((r, i) => `<button type="button" aria-pressed="${i === 0 ? "true" : "false"}">${r}</button>`)
      .join("")}</div>`)}
    <div class="between" style="margin-bottom:var(--s3)">
      <div>
        <div class="price ${dirClass(delta)}">${num(Math.round(last))}<span style="font-size:1rem"> 원</span></div>
        <div class="row ${dirClass(delta)}" style="font-size:var(--t-meta); font-weight:600">
          <span aria-hidden="true">${dirGlyph(delta)}</span><span>${signed(delta)}%</span>
          <span class="sr">${dirWord(delta)}</span>
          <span class="sub" style="font-weight:400">장중 · 5분봉</span>
        </div>
      </div>
      <div class="row"><span class="chip live"><i class="dot"></i>실시간</span></div>
    </div>
    <div class="scrub" id="scrub" tabindex="0" role="img"
      aria-label="장중 5분봉 가격 추이. 좌우 화살표로 시점을 이동합니다.">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
        <path class="area" d="${path} L${w - 6} ${h - 6} L6 ${h - 6} Z"></path>
        <path class="line" d="${path}"></path>
        <line class="cross" y1="6" y2="${h - 6}" x1="0" x2="0"></line>
        <circle class="knob" r="4.5" cx="0" cy="0"></circle>
      </svg>
      <div class="tip" aria-hidden="true"></div>
    </div>
    <p class="sr" id="scrub-live" aria-live="polite"></p>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>stock_chart_reader.intraday</code> · 값은 표본용 예시입니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>불러오는 중</h2><span class="sub">스켈레톤</span></div>
    <div class="skeleton skel-chart"></div>
    <p class="note" style="margin-top:var(--s3)">스피너 대신 실제 차트 자리를 그대로 예약합니다. 값이 도착하면 레이아웃이 움직이지 않습니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>데이터 없음</h2><span class="sub">빈 상태</span></div>
    <div class="empty"><strong>이 구간에 체결이 없습니다</strong>
      <p class="note">장 시작 전이거나 거래정지 종목입니다. 마지막 체결은 09-02 15:20입니다.</p></div>
  </section>
</div>`
  return shell(example, body, css, script)
}

/**
 * candle-range — 캔들 + 구조 구간
 * 차용: crypto desk_ui 의 "구조 구간 / 노리는 자리" topology. 가격 밴드가 캔들 위에
 * 겹쳐 의사결정 구간을 표시한다.
 */
function candleRange(example) {
  const spec = example.spec
  const rand = seeded(770231)
  const w = 720
  const h = 240
  const count = 42
  const candles = []
  let base = 61200
  for (let i = 0; i < count; i += 1) {
    const open = base
    const close = open * (1 + (rand() - 0.48) * 0.02)
    const high = Math.max(open, close) * (1 + rand() * 0.008)
    const low = Math.min(open, close) * (1 - rand() * 0.008)
    candles.push({ open, close, high, low })
    base = close
  }
  const highs = candles.map((c) => c.high)
  const lows = candles.map((c) => c.low)
  const max = Math.max(...highs)
  const min = Math.min(...lows)
  const span = max - min || 1
  const y = (v) => 8 + (h - 16) * (1 - (v - min) / span)
  const slot = (w - 16) / count
  const bodyW = Math.max(3, slot * 0.58)
  const bars = candles
    .map((c, i) => {
      const cx = 8 + slot * i + slot / 2
      const up = c.close >= c.open
      const top = y(Math.max(c.open, c.close))
      const bottom = y(Math.min(c.open, c.close))
      return `<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${y(c.high).toFixed(1)}" y2="${y(c.low).toFixed(1)}" stroke="${up ? "var(--up)" : "var(--down)"}" stroke-width="1"></line>
<rect x="${(cx - bodyW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${Math.max(1.5, bottom - top).toFixed(1)}" fill="${up ? "var(--up)" : "var(--down)"}"></rect>`
    })
    .join("")
  const entryTop = y(max * 0.988)
  const entryBottom = y(max * 0.972)
  const css = `
.chart-wrap svg{display:block; width:100%; height:auto; background:var(--surface)}
.band{fill:rgb(49 88 230 / 8%); stroke:var(--accent); stroke-width:1; stroke-dasharray:4 3}
.band-label{font-size:11px; fill:var(--accent); font-weight:600}
.legend{display:flex; gap:var(--s4); flex-wrap:wrap; font-size:var(--t-caption); color:var(--muted)}
.legend span{display:inline-flex; align-items:center; gap:6px}
.swatch{width:10px; height:10px; border-radius:2px; flex:none}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip dim">BTCUSDT · 1시간</span>`)}
    <div class="chart-wrap">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="1시간봉 캔들과 진입 구간. 진입 구간은 최근 고점의 1.2퍼센트에서 2.8퍼센트 아래 구간입니다.">
        <rect class="band" x="8" y="${entryTop.toFixed(1)}" width="${w - 16}" height="${(entryBottom - entryTop).toFixed(1)}" rx="2"></rect>
        <text class="band-label" x="14" y="${(entryTop - 5).toFixed(1)}">노리는 자리</text>
        ${bars}
      </svg>
    </div>
    <div class="legend" style="margin-top:var(--s3)">
      <span><i class="swatch" style="background:var(--up)"></i>양봉 · 상승</span>
      <span><i class="swatch" style="background:var(--down)"></i>음봉 · 하락</span>
      <span><i class="swatch" style="background:rgb(49 88 230 / 25%); border:1px dashed var(--accent)"></i>진입 구간</span>
    </div>
    <hr class="divider">
    <dl class="kv">
      <dt>구조 상단</dt><dd>${num(max, 0)}</dd>
      <dt>구조 하단</dt><dd>${num(min, 0)}</dd>
      <dt>진입 밴드</dt><dd>${num(max * 0.972, 0)} – ${num(max * 0.988, 0)}</dd>
      <dt>데이터</dt><dd><code>direction_feed.ohlcv_1h</code></dd>
    </dl>
    <p class="note" style="margin-top:var(--s3)">값은 표본용 예시입니다. 색이 보이지 않아도 캔들 몸통의 위아래 관계로 방향이 읽힙니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * sparkline-row — 관심목록 인라인 스파크라인
 * 차용: ui-ux-pro-max:styles-csv-28 의 밀도 격자(12~14px, 촘촘한 padding). 회색
 * 팔레트와 KPI 카드 행은 가져오지 않는다.
 */
function sparklineRow(example) {
  const spec = example.spec
  const rows = [
    { sym: "005930", name: "삼성전자", seed: 11, price: 71500, delta: 1.82 },
    { sym: "000660", name: "SK하이닉스", seed: 27, price: 178200, delta: -0.94 },
    { sym: "042700", name: "한미반도체", seed: 43, price: 96400, delta: 3.41 },
    { sym: "BTCUSDT", name: "비트코인", seed: 61, price: 61240, delta: -2.17 },
    { sym: "ETHUSDT", name: "이더리움", seed: 79, price: 2418, delta: 0.06 },
  ]
  const css = `
table{width:100%; border-collapse:collapse; font-size:var(--t-meta)}
th,td{padding:9px 10px; text-align:left; border-bottom:1px solid var(--line)}
th{font-size:var(--t-caption); font-weight:600; color:var(--muted); white-space:nowrap}
td.n{text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap}
tr:last-child td{border-bottom:0}
tbody tr{transition:background-color .14s var(--ease)}
tbody tr:hover{background:var(--soft)}
.spark{width:88px; height:26px; display:block}
.spark path{fill:none; stroke-width:1.5; vector-effect:non-scaling-stroke}
.sym{font-weight:600}
.sym small{display:block; font-weight:400; color:var(--muted); font-size:var(--t-caption)}
.tbl-scroll{overflow-x:auto; -webkit-overflow-scrolling:touch; max-width:100%}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">5종목 · 5분 갱신</span>`)}
    <div class="tbl-scroll">
      <table>
        <caption class="sr">관심목록 종목별 현재가와 장중 추이</caption>
        <thead><tr><th scope="col">종목</th><th scope="col">추이</th><th scope="col" class="n">현재가</th><th scope="col" class="n">등락</th></tr></thead>
        <tbody>${rows
          .map((r) => {
            const values = series(r.seed, 24, r.price, r.delta / 4000, 0.01)
            const cls = dirClass(r.delta)
            const stroke = r.delta > 0 ? "var(--up)" : r.delta < 0 ? "var(--down)" : "var(--flat)"
            return `<tr>
  <td><span class="sym">${esc(r.name)}<small>${esc(r.sym)}</small></span></td>
  <td><svg class="spark" viewBox="0 0 88 26" preserveAspectRatio="none" aria-hidden="true"><path d="${linePath(values, 88, 26, 2)}" stroke="${stroke}"></path></svg></td>
  <td class="n">${num(r.price)}</td>
  <td class="n ${cls}"><span aria-hidden="true">${dirGlyph(r.delta)}</span> ${signed(r.delta)}%<span class="sr"> ${dirWord(r.delta)}</span></td>
</tr>`
          })
          .join("")}</tbody>
      </table>
    </div>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>universe.watchlist</code> · <code>stock_chart_reader.spark</code>. 값은 표본용 예시입니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>관심목록이 비었을 때</h2><span class="sub">빈 상태를 찬 상태 옆에</span></div>
    <div class="empty"><strong>등록한 종목이 없습니다</strong>
      <p class="note">스캔 결과에서 종목을 추가하면 여기에 추이가 쌓입니다.</p></div>
    <p class="note" style="margin-top:var(--s3)">차용: uxsnaps 의 Wise 분해에서 "빈 상태를 채워진 상태 옆에 두어 대비로 의미를 만든다"는 역할만 가져왔습니다. 지갑 은유와 카드 스택은 복제하지 않았습니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * rsi-oscillator — 모멘텀 RSI(14)
 * 근거: crypto desk_ui 의 "모멘텀 RSI(14)" 섹션이 실제로 존재한다.
 * 과매수·과매도 밴드를 색만이 아니라 기준선 라벨로 함께 전달한다.
 */
function rsiOscillator(example) {
  const spec = example.spec
  const w = 720
  const h = 150
  const rand = seeded(31459)
  const values = []
  let v = 52
  for (let i = 0; i < 80; i += 1) {
    v = Math.max(8, Math.min(92, v + (rand() - 0.47) * 9))
    values.push(v)
  }
  const y = (value) => 8 + (h - 16) * (1 - value / 100)
  const stepX = (w - 16) / (values.length - 1)
  const path = values
    .map((value, i) => `${i === 0 ? "M" : "L"}${(8 + i * stepX).toFixed(1)} ${y(value).toFixed(1)}`)
    .join(" ")
  const last = values[values.length - 1]
  const zone = last >= 70 ? "과매수" : last <= 30 ? "과매도" : "중립"
  const zoneChip = last >= 70 ? "bad" : last <= 30 ? "warn" : "dim"
  const css = `
.osc svg{display:block; width:100%; height:auto}
.osc .band{fill:var(--soft)}
.osc .guide{stroke:var(--line-strong); stroke-width:1; stroke-dasharray:3 3}
.osc .glabel{font-size:10px; fill:var(--muted)}
.osc .line{fill:none; stroke:var(--accent); stroke-width:1.75; vector-effect:non-scaling-stroke}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip ${zoneChip}">${zone} ${last.toFixed(0)}</span>`)}
    <div class="osc">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="RSI 14 추이. 현재 ${last.toFixed(0)}, ${zone} 구간입니다. 기준선은 30과 70입니다.">
        <rect class="band" x="8" y="${y(70).toFixed(1)}" width="${w - 16}" height="${(y(30) - y(70)).toFixed(1)}"></rect>
        <line class="guide" x1="8" x2="${w - 8}" y1="${y(70).toFixed(1)}" y2="${y(70).toFixed(1)}"></line>
        <line class="guide" x1="8" x2="${w - 8}" y1="${y(30).toFixed(1)}" y2="${y(30).toFixed(1)}"></line>
        <text class="glabel" x="${w - 30}" y="${(y(70) - 4).toFixed(1)}">70</text>
        <text class="glabel" x="${w - 30}" y="${(y(30) + 12).toFixed(1)}">30</text>
        <path class="line" d="${path}"></path>
      </svg>
    </div>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>direction_feed.momentum.rsi14</code> · 값은 표본용 예시입니다. 회색 밴드는 30–70 중립 구간이고 숫자 라벨이 색을 대신합니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * perf-curve — 성과 곡선과 낙폭
 * 근거: stockbot-v3 desk 의 "성장 곡선" 섹션. 수익 곡선만 크게 보여 주는 대신
 * 낙폭을 같은 시간축에 붙여 "얼마 벌었나"와 "얼마나 물렸나"를 함께 읽게 한다.
 */
function perfCurve(example) {
  const spec = example.spec
  const w = 720
  const h = 190
  const equity = series(880231, 120, 1000, 0.0016, 0.02)
  const peak = []
  let hi = -Infinity
  for (const v of equity) { hi = Math.max(hi, v); peak.push(hi) }
  const dd = equity.map((v, i) => (v / peak[i] - 1) * 100)
  const maxDd = Math.min(...dd)
  const total = (equity[equity.length - 1] / equity[0] - 1) * 100
  const ddH = 62
  const ddPath = dd
    .map((v, i) => `${i === 0 ? "M" : "L"}${(6 + i * ((w - 12) / (dd.length - 1))).toFixed(1)} ${(4 + (ddH - 8) * (v / (maxDd || -1))).toFixed(1)}`)
    .join(" ")
  const css = `
.curve svg{display:block; width:100%; height:auto}
.curve .eq{fill:none; stroke:var(--up); stroke-width:1.75; vector-effect:non-scaling-stroke}
.curve .eqfill{fill:var(--up-soft)}
.dd svg{display:block; width:100%; height:auto; background:var(--soft); border-radius:var(--r-sm)}
.dd .fill{fill:rgb(47 95 176 / 14%)}
.dd .edge{fill:none; stroke:var(--down); stroke-width:1.4; vector-effect:non-scaling-stroke}
.axis{display:flex; justify-content:space-between; font-size:var(--t-caption); color:var(--muted); margin-top:var(--s1)}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip dim">shadow 120거래일</span>`)}
    <div class="between" style="margin-bottom:var(--s3)">
      <div>
        <div class="sub">누적 수익률</div>
        <div class="${dirClass(total)}" style="font-size:1.5rem; font-weight:600; font-variant-numeric:tabular-nums">
          <span aria-hidden="true">${dirGlyph(total)}</span> ${signed(total, 1)}%</div>
      </div>
      <div style="text-align:right">
        <div class="sub">최대 낙폭 (MDD)</div>
        <div class="down" style="font-size:1.5rem; font-weight:600; font-variant-numeric:tabular-nums">${num(maxDd, 1)}%</div>
      </div>
    </div>
    <div class="curve">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img"
        aria-label="누적 수익 곡선. 총 ${signed(total, 1)}퍼센트, 최대 낙폭 ${num(maxDd, 1)}퍼센트.">
        <path class="eqfill" d="${linePath(equity, w, h, 6)} L${w - 6} ${h - 6} L6 ${h - 6} Z"></path>
        <path class="eq" d="${linePath(equity, w, h, 6)}"></path>
      </svg>
    </div>
    <div class="dd" style="margin-top:var(--s2)">
      <svg viewBox="0 0 ${w} ${ddH}" preserveAspectRatio="none" role="img" aria-label="낙폭 추이. 0에서 아래로 내려갈수록 고점 대비 손실이 큽니다.">
        <path class="fill" d="${ddPath} L${w - 6} 4 L6 4 Z"></path>
        <path class="edge" d="${ddPath}"></path>
      </svg>
    </div>
    <div class="axis"><span>낙폭 0%</span><span>${num(maxDd, 1)}%</span></div>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>shadow_perf_reader.curve</code> · 값은 표본용 예시입니다. 수익 곡선과 낙폭이 같은 시간축을 공유합니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * flow-bars — 투자자별 수급 흐름
 * 근거: stockbot-v3 "흐름 분석"(KIS 외인·기관·개인). 좌우 발산 막대로 순매수와
 * 순매도를 0축 기준 양쪽에 두어 방향을 길이로도 읽게 한다.
 */
function flowBars(example) {
  const spec = example.spec
  const rows = [
    { who: "외국인", d1: 1842, d5: 6210, d20: -3120 },
    { who: "기관", d1: -764, d5: -1880, d20: 4410 },
    { who: "개인", d1: -1078, d5: -4330, d20: -1290 },
  ]
  const max = Math.max(...rows.flatMap((r) => [Math.abs(r.d1), Math.abs(r.d5), Math.abs(r.d20)]))
  const bar = (value) => {
    const pct = (Math.abs(value) / max) * 50
    const up = value > 0
    return `<div class="flowbar"><span class="zero" aria-hidden="true"></span>
      <i class="${up ? "up" : "down"}" style="${up ? "left:50%" : `right:50%`};width:${pct.toFixed(1)}%"></i></div>`
  }
  const css = `
.flowgrid{display:grid; grid-template-columns:minmax(52px,auto) repeat(3, minmax(0,1fr)); gap:var(--s2) var(--s3); align-items:center}
.flowgrid .hdr{font-size:var(--t-caption); color:var(--muted); text-align:center}
.flowgrid .who{font-weight:600; font-size:var(--t-meta)}
.flowbar{position:relative; height:22px; background:var(--soft); border-radius:var(--r-sm); overflow:hidden}
.flowbar .zero{position:absolute; left:50%; top:0; bottom:0; width:1px; background:var(--line-strong)}
.flowbar i{position:absolute; top:4px; bottom:4px; border-radius:2px; transition:width .45s var(--ease)}
.flowbar i.up{background:var(--up)} .flowbar i.down{background:var(--down)}
.flowval{font-size:var(--t-caption); font-variant-numeric:tabular-nums; text-align:center; margin-top:2px}`
  const cell = (v) => `<div>${bar(v)}<div class="flowval ${dirClass(v)}">${signed(v, 0)}</div></div>`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">억 원 · 순매수</span>`)}
    <div class="flowgrid">
      <span></span><span class="hdr">1일</span><span class="hdr">5일</span><span class="hdr">20일</span>
      ${rows.map((r) => `<span class="who">${esc(r.who)}</span>${cell(r.d1)}${cell(r.d5)}${cell(r.d20)}`).join("")}
    </div>
    <hr class="divider">
    <p class="note">데이터 <code>core_screen_reader.investor_flow</code> · 값은 표본용 예시입니다. 가운데 선이 0이고 오른쪽이 순매수입니다. 색이 없어도 막대가 어느 쪽으로 뻗었는지로 방향이 읽힙니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>잠정치와 결측</h2><span class="sub">상태 구분</span></div>
    <div class="flowgrid">
      <span class="who">외국인</span>
      <div>${bar(980)}<div class="flowval up">+980</div></div>
      <div><div class="flowbar" aria-label="잠정치"><span class="zero"></span><i class="up" style="left:50%;width:22%;opacity:.45"></i></div><div class="flowval sub">잠정</div></div>
      <div><div class="empty" style="padding:var(--s2); text-align:center; font-size:var(--t-caption)">미집계</div></div>
    </div>
    <p class="note" style="margin-top:var(--s3)">잠정치는 투명도를 낮추고 라벨로 명시합니다. 결측은 0으로 그리지 않고 "미집계"로 남깁니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * risk-dial — 리스크 다이얼(연속 4단)
 * 근거: crypto desk 의 "다이얼 오버라이드". 진입을 막는 이진 게이트가 아니라
 * 사이징을 연속으로 줄이는 다이얼이라는 점을 눈금과 배수로 드러낸다.
 */
function riskDial(example) {
  const spec = example.spec
  const stops = [
    { label: "정상", mult: "1.00×", tone: "live" },
    { label: "주의", mult: "0.70×", tone: "dim" },
    { label: "축소", mult: "0.40×", tone: "warn" },
    { label: "동결", mult: "0.00×", tone: "bad" },
  ]
  const active = 1
  const angle = -90 + (active / (stops.length - 1)) * 180
  const r = 74
  const cx = 100
  const cy = 96
  const arc = (from, to, color, width) => {
    const p = (deg) => [cx + r * Math.cos(((deg - 90) * Math.PI) / 180), cy + r * Math.sin(((deg - 90) * Math.PI) / 180)]
    const [x1, y1] = p(from)
    const [x2, y2] = p(to)
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"></path>`
  }
  const css = `
.dial{display:flex; gap:var(--s6); align-items:center; flex-wrap:wrap}
.dial svg{width:200px; height:120px; flex:none}
.needle{transition:transform .45s var(--ease); transform-origin:${cx}px ${cy}px}
.stops{display:grid; gap:var(--s2); min-width:200px; flex:1}
.stop{display:flex; align-items:center; justify-content:space-between; gap:var(--s3); padding:7px 11px;
  border:1px solid var(--line); border-radius:var(--r-sm); font-size:var(--t-meta)}
.stop[aria-current="true"]{border-color:var(--accent); background:var(--accent-soft); font-weight:600}
.stop b{font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){ .needle{transition:none} }`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip ${stops[active].tone}">${stops[active].label} ${stops[active].mult}</span>`)}
    <div class="dial">
      <svg viewBox="0 0 200 126" role="img" aria-label="리스크 다이얼. 현재 ${stops[active].label} 단계이며 사이징 배수는 ${stops[active].mult}입니다. 진입을 막지 않고 크기만 줄입니다.">
        ${arc(-90, 90, "var(--soft)", 13)}
        ${arc(-90, angle, "var(--accent)", 13)}
        <g class="needle" transform="rotate(${angle.toFixed(1)} ${cx} ${cy})">
          <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 10}" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"></line>
        </g>
        <circle cx="${cx}" cy="${cy}" r="5" fill="var(--ink)"></circle>
      </svg>
      <div class="stops">
        ${stops.map((s, i) => `<div class="stop" aria-current="${i === active}"><span>${esc(s.label)}</span><b>${esc(s.mult)}</b></div>`).join("")}
      </div>
    </div>
    <hr class="divider">
    <p class="note">데이터 <code>auto_trade_runtime.risk_dial</code> · 값은 표본용 예시입니다. 이 위젯은 <b>이진 차단이 아니라 연속 사이징</b>임을 배수로 드러냅니다. 0.00×(동결)에서도 보호 청산은 항상 허용됩니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * long-short-split — 롱·숏 비중 분할 바
 * 근거: crypto desk 의 .long/.short 색 관례(적/청)와 "공개 지갑 모집단" 섹션.
 * 사람 수 비중과 금액 비중을 분리해 한쪽만 보고 오독하는 것을 막는다.
 */
function longShortSplit(example) {
  const spec = example.spec
  const sets = [
    { label: "계정 수 기준", long: 62.4, note: "지갑 8,412개" },
    { label: "명목 금액 기준", long: 41.8, note: "notional 2.7억 달러" },
  ]
  const css = `
.split{display:grid; gap:var(--s2); margin-bottom:var(--s4)}
.split:last-of-type{margin-bottom:0}
.split .cap{display:flex; justify-content:space-between; align-items:baseline; font-size:var(--t-meta)}
.split .cap b{font-variant-numeric:tabular-nums}
.splitbar{display:flex; height:26px; border-radius:var(--r-sm); overflow:hidden; border:1px solid var(--line)}
.splitbar i{display:flex; align-items:center; justify-content:center; font-size:var(--t-caption);
  font-weight:600; color:#fff; transition:width .45s var(--ease); min-width:0}
.splitbar .l{background:var(--up)} .splitbar .s{background:var(--down)}`
  const row = (s) => `<div class="split">
  <div class="cap"><span>${esc(s.label)}</span><span class="sub">${esc(s.note)}</span></div>
  <div class="splitbar" role="img" aria-label="${esc(s.label)} 롱 ${s.long.toFixed(1)}퍼센트, 숏 ${(100 - s.long).toFixed(1)}퍼센트">
    <i class="l" style="width:${s.long}%">롱 ${s.long.toFixed(1)}%</i>
    <i class="s" style="width:${(100 - s.long).toFixed(1)}%">숏 ${(100 - s.long).toFixed(1)}%</i>
  </div>
</div>`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip dim">Hyperliquid · 1시간</span>`)}
    ${sets.map(row).join("")}
    <hr class="divider">
    <p class="note">데이터 <code>direction_feed.wallet_cohort</code> · 값은 표본용 예시입니다. 계정 수와 금액을 <b>따로</b> 보여 줍니다 — 사람은 롱이 많아도 돈은 숏일 수 있습니다. 막대 안 라벨이 색을 대신합니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>표본이 부족할 때</h2><span class="sub">추정 금지</span></div>
    <div class="empty"><strong>공개 지갑 표본 39개 — 비중을 내지 않습니다</strong>
      <p class="note">생존 편향과 헤지 미확인으로 방향을 단정할 수 없는 구간입니다. 임계 표본 200개를 넘으면 다시 계산합니다.</p></div>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * progress-fill — 장기 작업 진행 바
 * 근거: 두 데스크의 width .45~.8s 전환 실측. 퍼센트만 두지 않고 현재 단계와
 * 남은 대상을 함께 적어 "무엇이 진행 중인지"를 말한다.
 */
function progressFill(example) {
  const spec = example.spec
  const css = `
.pf{display:grid; gap:var(--s2)}
.pf .cap{display:flex; justify-content:space-between; align-items:baseline; gap:var(--s3)}
.pf .cap b{font-variant-numeric:tabular-nums; font-size:var(--t-sub)}
.track{height:10px; border-radius:999px; background:var(--soft); overflow:hidden}
.track i{display:block; height:100%; border-radius:999px; background:var(--accent); transition:width .45s var(--ease)}
.track.warn i{background:var(--warning)}
.track.indet i{width:38%; animation:slide 1.5s var(--ease) infinite}
@keyframes slide{0%{margin-left:-38%}100%{margin-left:100%}}
@media (prefers-reduced-motion:reduce){ .track.indet i{animation:none; width:100%; opacity:.35} }`
  const block = (title, pct, cls, step, meta) => `<section class="panel">
  <div class="pf">
    <div class="cap"><span>${esc(title)}</span><b>${pct === null ? "—" : pct + "%"}</b></div>
    <div class="track ${cls}" role="progressbar" ${pct === null ? 'aria-valuetext="진행률 산출 전"' : `aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"`} aria-label="${esc(title)}">
      <i style="${pct === null ? "" : `width:${pct}%`}"></i>
    </div>
    <div class="between"><span class="note">${esc(step)}</span><span class="note">${esc(meta)}</span></div>
  </div>
</section>`
  const body = `<div class="stack">
  ${block("의미 색인 생성", 64, "", "임베딩 2,071 / 3,236 청크", "예상 잔여 4분")}
  ${block("장중 시세 수집", 92, "", "잔여 종목 24개", "5분봉 · 09:00 시작")}
  ${block("백테스트 재생", null, "indet", "구간 스캔 중 — 총량 확정 전", "진행률을 추정하지 않습니다")}
  ${block("모델 다운로드", 38, "warn", "네트워크 지연으로 느려짐", "재시도 2회")}
  <section class="panel">
    <p class="note">진행률을 <b>모를 때는 숫자를 지어내지 않고</b> 미확정 바로 보여 줍니다. reduced-motion에서는 흐르는 애니메이션 대신 흐린 고정 바가 됩니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/* ── 상태·관제 ────────────────────────────────────────────────────────── */

/**
 * lane-heartbeat — 레인 심장박동
 * 근거: crypto desk 의 "레인 심장박동" 섹션. 살아 있다는 주장을 문구가 아니라
 * 최근 틱 격자로 보여 준다. 빈 칸이 곧 결측이며 색 없이도 구멍으로 읽힌다.
 */
function laneHeartbeat(example) {
  const spec = example.spec
  const lanes = [
    { name: "시세 수집", seed: 5, miss: [] },
    { name: "신호 산출", seed: 9, miss: [17, 18] },
    { name: "주문 게이트", seed: 13, miss: [] },
    { name: "관측 기록", seed: 21, miss: [3, 4, 5, 6, 7, 8] },
  ]
  const n = 40
  const css = `
.lanes{display:grid; gap:var(--s3)}
.lane{display:grid; grid-template-columns:minmax(74px,auto) 1fr minmax(58px,auto); gap:var(--s3); align-items:center}
.lane .nm{font-size:var(--t-meta); font-weight:600}
.ticks{display:flex; gap:2px; height:24px; align-items:stretch}
.ticks i{flex:1; border-radius:1.5px; background:var(--success); min-width:2px}
.ticks i[data-s="slow"]{background:var(--warning)}
.ticks i[data-s="miss"]{background:repeating-linear-gradient(45deg,#e3e6ea 0 3px,#f4f5f7 3px 6px)}
.lane .st{font-size:var(--t-caption); text-align:right; font-variant-numeric:tabular-nums}
/* 좁은 폭에서는 이름·상태를 한 줄에 두고 틱 격자를 아래 전체 폭으로 내린다.
   40틱을 줄이지 않으면서 320px 에서 가로 오버플로를 없애는 유일한 배치다. */
@media (max-width:430px){
  .lane{grid-template-columns:1fr auto}
  .lane .ticks{grid-column:1 / -1; order:2}
  .lane .st{order:1}
}`
  const lane = (l) => {
    const rand = seeded(l.seed)
    const ticks = Array.from({ length: n }, (_, i) => {
      if (l.miss.includes(i)) return '<i data-s="miss"></i>'
      return rand() > 0.88 ? '<i data-s="slow"></i>' : "<i></i>"
    }).join("")
    const missing = l.miss.length
    const label = missing ? `${missing}틱 결측` : "정상"
    return `<div class="lane">
      <span class="nm">${esc(l.name)}</span>
      <div class="ticks" role="img" aria-label="${esc(l.name)} 최근 ${n}틱 — ${label}">${ticks}</div>
      <span class="st ${missing ? "warn" : ""}" style="${missing ? "color:var(--warning)" : "color:var(--success)"}">${label}</span>
    </div>`
  }
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip live"><i class="dot"></i>최근 40틱 · 5초 간격</span>`)}
    <div class="lanes">${lanes.map(lane).join("")}</div>
    <hr class="divider">
    <div class="row" style="font-size:var(--t-caption); color:var(--muted); gap:var(--s4)">
      <span class="row"><i style="width:10px;height:10px;border-radius:2px;background:var(--success);display:inline-block"></i> 정상</span>
      <span class="row"><i style="width:10px;height:10px;border-radius:2px;background:var(--warning);display:inline-block"></i> 지연</span>
      <span class="row"><i style="width:10px;height:10px;border-radius:2px;background:repeating-linear-gradient(45deg,#e3e6ea 0 3px,#f4f5f7 3px 6px);display:inline-block"></i> 결측</span>
    </div>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>auto_trade_runtime.lane_ticks</code> · 값은 표본용 예시입니다. 결측은 빈칸이 아니라 <b>빗금</b>으로 그려 "데이터가 없다"와 "화면이 덜 그려졌다"를 구분합니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * bot-kill-switch — 가동 상태와 차단 스위치
 * 고위험 조작이므로 확인 단계를 두고, 보호 청산은 차단 중에도 허용됨을 명시한다.
 * 스위치 하나가 아니라 현재 상태·영향 범위·되돌리는 법을 함께 보여 준다.
 */
function botKillSwitch(example) {
  const spec = example.spec
  const css = `
.state{display:flex; align-items:center; gap:var(--s3); padding:var(--s3) var(--s4);
  border:1px solid #a9d5c3; background:#eff8f4; border-radius:var(--r-md)}
.state .big{font-size:var(--t-sub); font-weight:600; color:var(--success)}
.state.halted{border-color:#e6b3b3; background:#fdf0f0}
.state.halted .big{color:var(--danger)}
.pulse{width:10px; height:10px; border-radius:50%; background:currentColor; flex:none}
.danger-btn{padding:10px 16px; border-radius:var(--r-sm); border:1px solid var(--danger);
  color:var(--danger); background:var(--surface); font-weight:600; min-height:44px;
  transition:background-color .14s var(--ease)}
.danger-btn:hover{background:#fdf0f0}
.confirm{display:none; margin-top:var(--s3); padding:var(--s3); border:1px solid var(--line);
  border-radius:var(--r-sm); background:var(--soft)}
.confirm[data-open="true"]{display:block}
.confirm .row{margin-top:var(--s3)}
.ok-btn{padding:9px 15px; border-radius:var(--r-sm); background:var(--danger); color:#fff; font-weight:600; min-height:44px}
.cancel-btn{padding:9px 15px; border-radius:var(--r-sm); border:1px solid var(--line-strong); min-height:44px}`
  const script = `
(function(){
  var open=document.getElementById('halt'), box=document.getElementById('confirm'),
      cancel=document.getElementById('cancel');
  function set(v){ box.setAttribute('data-open', v?'true':'false'); open.setAttribute('aria-expanded', v?'true':'false');
    if(v){ box.querySelector('button').focus(); } else { open.focus(); } }
  open.addEventListener('click', function(){ set(box.getAttribute('data-open')!=='true'); });
  cancel.addEventListener('click', function(){ set(false); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && box.getAttribute('data-open')==='true') set(false); });
})();`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">crypto · 자동매매</span>`)}
    <div class="state">
      <span class="pulse" style="color:var(--success)" aria-hidden="true"></span>
      <div style="flex:1">
        <div class="big">가동 중</div>
        <div class="note">마지막 심장박동 2초 전 · 열린 포지션 3 · 오늘 체결 11</div>
      </div>
      <span class="chip live">정상</span>
    </div>
    <dl class="kv" style="margin-top:var(--s4)">
      <dt>사이징 다이얼</dt><dd>주의 0.70×</dd>
      <dt>일일 손실 한도</dt><dd>−1.8% / −3.0%</dd>
      <dt>다음 재평가</dt><dd>14:35</dd>
    </dl>
    <hr class="divider">
    <button class="danger-btn" type="button" id="halt" aria-expanded="false" aria-controls="confirm">신규 진입 차단</button>
    <div class="confirm" id="confirm" data-open="false" role="group" aria-label="신규 진입 차단 확인">
      <strong style="font-size:var(--t-meta)">차단하면 무엇이 바뀌나</strong>
      <ul class="note" style="margin-top:var(--s2); display:grid; gap:4px">
        <li>· 신규 진입과 추가매수가 즉시 멈춥니다.</li>
        <li>· <b>보호 청산은 계속 동작합니다</b> — 열린 포지션은 손절·익절 규칙을 그대로 따릅니다.</li>
        <li>· 되돌리려면 같은 자리에서 해제하며, 원장에 사유와 함께 기록됩니다.</li>
      </ul>
      <div class="row">
        <button class="ok-btn" type="button">차단합니다</button>
        <button class="cancel-btn" type="button" id="cancel">취소</button>
      </div>
    </div>
    <p class="note" style="margin-top:var(--s3)">이 표본에서는 실제 주문이 실행되지 않습니다. 고위험 조작은 토스트 한 줄로 끝내지 않고 <b>영향 범위와 되돌리는 법</b>을 확인 단계에서 먼저 보여 줍니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>차단된 상태</h2><span class="sub">같은 위젯, 다른 상태</span></div>
    <div class="state halted">
      <span class="pulse" style="color:var(--danger)" aria-hidden="true"></span>
      <div style="flex:1">
        <div class="big">신규 진입 차단됨</div>
        <div class="note">14:02 대표님이 차단 · 보호 청산 동작 중 · 열린 포지션 3</div>
      </div>
      <span class="chip bad">차단</span>
    </div>
  </section>
</div>`
  return shell(example, body, css, script)
}

/**
 * freshness-panel — 소스별 신선도
 * 근거: stockbot desk 의 freshness 표기. "몇 초 전"만 두지 않고 기대 주기 대비
 * 얼마나 늦었는지를 함께 적어 지연 여부를 스스로 판단하게 한다.
 */
function freshnessPanel(example) {
  const spec = example.spec
  const rows = [
    { src: "KIS 시세", age: "2초 전", cycle: "5초", state: "fresh" },
    { src: "DART 공시", age: "4분 전", cycle: "5분", state: "fresh" },
    { src: "Hyperliquid 지갑", age: "18분 전", cycle: "5분", state: "stale" },
    { src: "ECOS 거시", age: "6시간 전", cycle: "1일", state: "fresh" },
    { src: "SEC Form 4", age: "—", cycle: "1시간", state: "down" },
  ]
  const chip = { fresh: ["live", "신선"], stale: ["warn", "지연"], down: ["bad", "끊김"] }
  const css = `
.fr{display:grid; gap:0}
.fr .r{display:grid; grid-template-columns:1fr auto auto; gap:var(--s3); align-items:center;
  padding:11px 0; border-bottom:1px solid var(--line)}
.fr .r:last-child{border-bottom:0}
.fr .src{font-size:var(--t-meta); font-weight:600}
.fr .cyc{font-size:var(--t-caption); color:var(--muted); font-variant-numeric:tabular-nums}
.fr .age{font-variant-numeric:tabular-nums; font-size:var(--t-meta); min-width:64px; text-align:right}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">기대 주기 대비</span>`)}
    <div class="fr">
      ${rows.map((r) => {
        const [tone, word] = chip[r.state]
        return `<div class="r">
          <div><div class="src">${esc(r.src)}</div><div class="cyc">기대 주기 ${esc(r.cycle)}</div></div>
          <span class="age">${esc(r.age)}</span>
          <span class="chip ${tone}">${word}</span>
        </div>`
      }).join("")}
    </div>
    <hr class="divider">
    <p class="note">데이터 <code>ops_reader.source_freshness</code> · 값은 표본용 예시입니다. "몇 초 전"만으로는 늦은지 알 수 없으므로 <b>기대 주기</b>를 함께 둡니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>끊긴 소스의 처리</h2><span class="sub">숨기지 않음</span></div>
    <div class="empty"><strong>SEC Form 4 — 06:12부터 응답 없음</strong>
      <p class="note">마지막 성공 수집은 06:12이고 이후 4회 재시도가 모두 실패했습니다. 이 소스에 의존하는 고래 추적 카드는 <b>비워 두지 않고</b> 사유와 마지막 값의 시각을 함께 표시합니다.</p></div>
    <p class="note" style="margin-top:var(--s3)">실패를 조용한 빈 화면으로 만들지 않습니다. 값이 없으면 왜 없는지가 그 자리에 남습니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * severity-chips — 심각도·상태 칩 어휘
 * 근거: 두 데스크의 chip dim/warn/bad/closed 실측. 한 화면에 어휘를 모아 두어
 * 같은 뜻에 다른 모양을 쓰는 일을 막는 참조 표.
 */
function severityChips(example) {
  const spec = example.spec
  const groups = [
    { title: "심각도", items: [["live", "정상", "조치 불필요"], ["dim", "관측", "기록만 함"], ["warn", "주의", "판단 필요"], ["bad", "위험", "즉시 조치"]] },
    { title: "데이터 신뢰", items: [["live", "실측", "1차 출처 확인"], ["dim", "잠정", "확정 전 값"], ["warn", "추정", "모델 산출"], ["bad", "미확인", "근거 없음"]] },
    { title: "작업 상태", items: [["dim", "대기", "큐에 있음"], ["live", "진행", "실행 중"], ["dim", "완료", "종료됨"], ["bad", "실패", "사유 있음"]] },
  ]
  const css = `
.grp{margin-bottom:var(--s6)}
.grp:last-child{margin-bottom:0}
.grp h3{font-size:var(--t-meta); color:var(--muted); margin-bottom:var(--s3)}
.chiprow{display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:var(--s3)}
.chipcell{display:flex; align-items:center; gap:var(--s3); padding:10px 12px;
  border:1px solid var(--line); border-radius:var(--r-sm)}
.chipcell p{font-size:var(--t-caption); color:var(--muted); margin:0}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">한 뜻에 한 모양</span>`)}
    ${groups.map((g) => `<div class="grp"><h3>${esc(g.title)}</h3><div class="chiprow">${g.items
      .map(([tone, label, desc]) => `<div class="chipcell"><span class="chip ${tone}">${tone === "live" ? '<i class="dot"></i>' : ""}${esc(label)}</span><p>${esc(desc)}</p></div>`)
      .join("")}</div></div>`).join("")}
    <hr class="divider">
    <p class="note">색만으로 뜻을 전달하지 않습니다 — 모든 칩에 <b>단어</b>가 붙고, 정상 상태에만 점 표시가 추가됩니다. 흑백으로 인쇄해도 등급이 읽힙니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/* ── 데이터·목록 ──────────────────────────────────────────────────────── */

/**
 * candidate-rank — 후보 랭킹과 근거
 * 근거: stockbot 의 후보 랭킹·context score. 순위 숫자만 두지 않고 점수를 만든
 * 축을 함께 펼쳐 "왜 1등인가"가 목록 안에서 답해지게 한다.
 */
function candidateRank(example) {
  const spec = example.spec
  const rows = [
    { rank: 1, sym: "042700", name: "한미반도체", score: 78, axes: [["수급", 82], ["공시", 71], ["모멘텀", 80]], note: "외인 5일 연속 순매수" },
    { rank: 2, sym: "005930", name: "삼성전자", score: 71, axes: [["수급", 64], ["공시", 88], ["모멘텀", 61]], note: "잠정실적 상회" },
    { rank: 3, sym: "000660", name: "SK하이닉스", score: 66, axes: [["수급", 70], ["공시", 52], ["모멘텀", 75]], note: "테마 회전 유입" },
  ]
  const css = `
.cand{display:grid; gap:var(--s3)}
.card{border:1px solid var(--line); border-radius:var(--r-md); padding:var(--s3) var(--s4)}
.card .top{display:flex; align-items:baseline; gap:var(--s3)}
.rank{font-size:var(--t-sub); font-weight:700; font-variant-numeric:tabular-nums; min-width:22px}
.card .nm{font-weight:600}
.card .nm small{color:var(--muted); font-weight:400; margin-left:6px; font-family:ui-monospace,monospace}
.score{margin-left:auto; font-size:var(--t-sub); font-weight:600; font-variant-numeric:tabular-nums}
.axes{display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:var(--s2) var(--s4); margin-top:var(--s3)}
.axis-row{display:grid; gap:3px}
.axis-row .lbl{display:flex; justify-content:space-between; font-size:var(--t-caption); color:var(--muted)}
.axis-row .lbl b{color:var(--ink); font-variant-numeric:tabular-nums}
.mini{height:5px; border-radius:999px; background:var(--soft); overflow:hidden}
.mini i{display:block; height:100%; background:var(--accent); border-radius:999px; transition:width .45s var(--ease)}`
  const card = (r) => `<article class="card">
  <div class="top">
    <span class="rank">${r.rank}</span>
    <span class="nm">${esc(r.name)}<small>${esc(r.sym)}</small></span>
    <span class="score">${r.score}</span>
  </div>
  <div class="axes">${r.axes.map(([n, v]) => `<div class="axis-row"><span class="lbl">${esc(n)}<b>${v}</b></span><div class="mini"><i style="width:${v}%"></i></div></div>`).join("")}</div>
  <p class="note" style="margin-top:var(--s3)">${esc(r.note)}</p>
</article>`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">3건 · 09-03 09:10 스캔</span>`)}
    <div class="cand">${rows.map(card).join("")}</div>
    <hr class="divider">
    <p class="note">데이터 <code>core_screen_reader.candidates</code> · 값은 표본용 예시입니다. 합산 점수만 크게 두지 않고 <b>구성 축</b>을 같은 카드 안에서 펼쳐, 어떤 축이 점수를 만들었는지 보이게 합니다.</p>
  </section>

  <section class="panel">
    <div class="hd"><h2>후보 0건</h2><span class="sub">빈 상태</span></div>
    <div class="empty"><strong>오늘 조건을 통과한 종목이 없습니다</strong>
      <p class="note">스캔 자체는 정상 종료했고 1,842종목을 평가했습니다. 통과 0건은 오류가 아니라 결과입니다.</p></div>
    <p class="note" style="margin-top:var(--s3)">0건과 실패를 구분합니다 — 평가 수를 함께 적어 "돌지 않았다"는 오해를 막습니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * kv-spec — 규격 정의 행
 * 근거: 두 데스크의 .kv 어휘(실측 61곳). 라벨과 값의 정렬·단위·결측 표기를
 * 한 규칙으로 고정한다.
 */
function kvSpec(example) {
  const spec = example.spec
  const css = `
.kv2{display:grid; grid-template-columns:minmax(96px,auto) 1fr; gap:9px var(--s4); align-items:baseline}
.kv2 dt{color:var(--muted); font-size:var(--t-meta)}
.kv2 dd{margin:0; font-variant-numeric:tabular-nums}
.kv2 dd .unit{color:var(--muted); font-size:var(--t-caption); margin-left:3px}
.kv2 dd.missing{color:var(--muted); font-style:normal}
.kv2 dd code{font-size:var(--t-caption)}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">주문 계약</span>`)}
    <dl class="kv2">
      <dt>심볼</dt><dd>BTCUSDT</dd>
      <dt>방향</dt><dd class="up"><span aria-hidden="true">▲</span> 롱<span class="sr"> 상승 방향</span></dd>
      <dt>진입가</dt><dd>62,515<span class="unit">USDT</span></dd>
      <dt>수량</dt><dd>0.0184<span class="unit">BTC</span></dd>
      <dt>사이징 배수</dt><dd>0.70<span class="unit">×</span></dd>
      <dt>손절</dt><dd>60,940<span class="unit">USDT</span> <span class="note">(−2.5%)</span></dd>
      <dt>익절</dt><dd class="missing">미설정 — 추세 추종 구간</dd>
      <dt>승인 원장</dt><dd><code>evt-8f21c0…</code></dd>
      <dt>수수료</dt><dd class="missing">체결 후 확정</dd>
    </dl>
    <hr class="divider">
    <p class="note">값이 없을 때 빈칸이나 <code>-</code>를 쓰지 않고 <b>왜 없는지</b>를 적습니다. 단위는 값과 붙이되 작은 글자로 낮춰 숫자 비교를 방해하지 않습니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * dense-table — 밀도 테이블
 * 근거: stockbot desk 의 tbl-wrap(실측 79곳)과 ui-ux-pro-max:styles-csv-28 의
 * 밀도 격자. 정렬 가능한 헤더와 고정 첫 열로 넓은 표를 다룬다.
 */
function denseTable(example) {
  const spec = example.spec
  const rows = [
    ["09:04:12", "005930", "매수", 71400, 12, "체결", "규칙"],
    ["09:11:38", "000660", "매수", 177900, 4, "체결", "규칙"],
    ["10:22:05", "042700", "매도", 95800, 9, "부분", "규칙"],
    ["11:47:51", "005930", "매도", 72050, 12, "체결", "손절"],
    ["13:02:19", "BTCUSDT", "롱", 62515, 0.0184, "체결", "규칙"],
    ["14:18:44", "ETHUSDT", "숏", 2418, 0.62, "취소", "게이트"],
  ]
  const css = `
.wrap{overflow-x:auto; max-width:100%; border:1px solid var(--line); border-radius:var(--r-md)}
table{width:100%; border-collapse:collapse; font-size:var(--t-meta); min-width:640px}
th,td{padding:8px 12px; text-align:left; border-bottom:1px solid var(--line); white-space:nowrap}
thead th{position:sticky; top:0; background:var(--soft); font-size:var(--t-caption); color:var(--muted);
  font-weight:600; z-index:1}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:var(--soft)}
td.n{text-align:right; font-variant-numeric:tabular-nums}
th.n{text-align:right}
.sortable{cursor:pointer; user-select:none}
.sortable[aria-sort="descending"]::after{content:" ↓"}
.sortable[aria-sort="ascending"]::after{content:" ↑"}
.first{position:sticky; left:0; background:var(--surface); font-variant-numeric:tabular-nums}
thead .first{background:var(--soft)}
tbody tr:hover .first{background:var(--soft)}`
  const script = `
(function(){
  var th=document.querySelector('.sortable'), tb=document.querySelector('tbody');
  th.addEventListener('click', function(){
    var desc = th.getAttribute('aria-sort')==='ascending';
    th.setAttribute('aria-sort', desc?'descending':'ascending');
    var rows=[].slice.call(tb.rows);
    rows.sort(function(a,b){ var x=a.cells[0].textContent, y=b.cells[0].textContent;
      return desc ? (x<y?1:-1) : (x>y?1:-1); });
    rows.forEach(function(r){ tb.appendChild(r); });
  });
})();`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">오늘 체결 6건</span>`)}
    <div class="wrap">
      <table>
        <caption class="sr">오늘 체결 기록. 시각 열은 정렬할 수 있습니다.</caption>
        <thead><tr>
          <th scope="col" class="first sortable" aria-sort="ascending" tabindex="0">시각</th>
          <th scope="col">심볼</th><th scope="col">방향</th>
          <th scope="col" class="n">가격</th><th scope="col" class="n">수량</th>
          <th scope="col">상태</th><th scope="col">사유</th>
        </tr></thead>
        <tbody>${rows.map((r) => `<tr>
          <td class="first">${esc(r[0])}</td>
          <td><code>${esc(r[1])}</code></td>
          <td class="${r[2] === "매수" || r[2] === "롱" ? "up" : "down"}">${esc(r[2])}</td>
          <td class="n">${num(r[3], r[3] < 100 ? 2 : 0)}</td>
          <td class="n">${r[4]}</td>
          <td>${r[5] === "체결" ? '<span class="chip live">체결</span>' : r[5] === "부분" ? '<span class="chip warn">부분</span>' : '<span class="chip dim">취소</span>'}</td>
          <td class="note">${esc(r[6])}</td>
        </tr>`).join("")}</tbody>
      </table>
    </div>
    <p class="note" style="margin-top:var(--s3)">데이터 <code>portfolio_reader.fills</code> · 값은 표본용 예시입니다. 표만 가로로 스크롤하고 <b>페이지 본문은 넘치지 않습니다</b>. 시각 열은 좁은 화면에서도 고정됩니다.</p>
  </section>
</div>`
  return shell(example, body, css, script)
}

/**
 * evidence-drill — 근거 드릴다운
 * 근거: crypto desk 의 "AI 근거 설명"·"관측 데이터 검증표". 결론 한 줄 아래에
 * 그 결론을 만든 관측을 접어 두고, 펼치면 원자료까지 이어지게 한다.
 */
function evidenceDrill(example) {
  const spec = example.spec
  const items = [
    { k: "수급", v: "외국인 5거래일 연속 순매수 (누적 +6,210억)", src: "KIS 투자자별 매매동향 · 09-03 15:30 확정", tier: "실측" },
    { k: "공시", v: "잠정실적 컨센서스 상회 (영업이익 +12.4%)", src: "DART 20260902000431 · 원문 문단 3", tier: "실측" },
    { k: "모멘텀", v: "20일선 상향 돌파 후 3일 유지", src: "일봉 종가 기준 자체 계산", tier: "산출" },
    { k: "반대 근거", v: "동일 업종 지수는 같은 기간 −1.8%", src: "KRX 업종지수 · 09-03", tier: "실측" },
  ]
  const css = `
.verdict{padding:var(--s3) var(--s4); border-left:0; border:1px solid var(--accent);
  background:var(--accent-soft); border-radius:var(--r-md)}
.verdict strong{display:block; font-size:var(--t-sub)}
details{border:1px solid var(--line); border-radius:var(--r-sm); margin-top:var(--s2)}
details[open]{background:var(--soft)}
summary{padding:10px 12px; cursor:pointer; display:flex; gap:var(--s3); align-items:center;
  font-size:var(--t-meta); min-height:44px; box-sizing:border-box}
summary::-webkit-details-marker{display:none}
summary::before{content:"▸"; color:var(--muted); transition:transform .14s var(--ease)}
details[open] summary::before{transform:rotate(90deg)}
summary .k{font-weight:600; min-width:62px}
.body{padding:0 12px 12px 34px}
@media (prefers-reduced-motion:reduce){ summary::before{transition:none} }`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="chip dim">한미반도체 · 점수 78</span>`)}
    <div class="verdict">
      <strong>수급과 실적이 같은 방향을 가리킵니다</strong>
      <p class="note" style="margin-top:4px">단 업종 전체는 약세라 종목 고유 요인으로 봅니다. 아래에서 각 근거의 원자료를 확인할 수 있습니다.</p>
    </div>
    ${items.map((it) => `<details>
      <summary><span class="k">${esc(it.k)}</span><span>${esc(it.v)}</span><span class="chip ${it.tier === "실측" ? "live" : "dim"}" style="margin-left:auto">${esc(it.tier)}</span></summary>
      <div class="body"><p class="note">출처 — ${esc(it.src)}</p></div>
    </details>`).join("")}
    <hr class="divider">
    <p class="note">결론은 한 줄, 근거는 접어 둡니다. <b>반대 근거도 같은 격으로</b> 나열해 유리한 것만 보이지 않게 합니다. 실측과 산출은 칩으로 구분합니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/* ── 레이아웃·내비 ────────────────────────────────────────────────────── */

/**
 * desk-rail — 데스크 사이드바 레일
 * 근거: 두 데스크의 검은 제어 레일과 aibrain 아틀라스 레일. 현재 위치와 각
 * 구역의 상태(미처리 건수·경고)를 한 줄에서 함께 읽게 한다.
 */
function deskRail(example) {
  const spec = example.spec
  const items = [
    ["브리핑", "오늘 관측 요약", "", true],
    ["관찰", "후보와 근거", "12", false],
    ["노리는 자리", "진입 구간", "3", false],
    ["리스크 판정", "다이얼과 한도", "!", false],
    ["체결 기록", "오늘 주문", "6", false],
    ["복기", "판정 저널", "", false],
  ]
  const css = `
.shell{display:grid; grid-template-columns:216px 1fr; min-height:320px; border:1px solid var(--line);
  border-radius:var(--r-md); overflow:hidden}
.rail{background:var(--rail); padding:var(--s3) 0; display:flex; flex-direction:column; gap:2px}
.rail a{display:flex; align-items:center; gap:var(--s3); padding:10px var(--s4); color:#c8ccd4;
  text-decoration:none; font-size:var(--t-meta); min-height:44px; box-sizing:border-box;
  border-left:2px solid transparent; transition:background-color .14s var(--ease), color .14s var(--ease)}
.rail a:hover{background:#20242a; color:#fff}
.rail a[aria-current="page"]{background:#20242a; color:#fff; border-left-color:var(--accent); font-weight:600}
.rail .t{display:grid; gap:1px; flex:1; min-width:0}
.rail .t small{color:#8b929d; font-size:var(--t-caption)}
.rail .badge{font-size:var(--t-caption); font-weight:700; padding:1px 7px; border-radius:999px;
  background:#32363b; color:#e6e9ee; font-variant-numeric:tabular-nums}
.rail .badge[data-alert="true"]{background:var(--danger); color:#fff}
.pane{padding:var(--s6); background:var(--surface)}
@media (max-width:640px){
  .shell{grid-template-columns:1fr}
  .rail{flex-direction:row; overflow-x:auto; padding:var(--s2)}
  .rail a{border-left:0; border-bottom:2px solid transparent; white-space:nowrap}
  .rail a[aria-current="page"]{border-bottom-color:var(--accent)}
  .rail .t small{display:none}
}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">640px 미만에서 수평 전환</span>`)}
    <div class="shell">
      <nav class="rail" aria-label="데스크 구역">
        ${items.map(([n, d, b, cur]) => `<a href="#" ${cur ? 'aria-current="page"' : ""}>
          <span class="t">${esc(n)}<small>${esc(d)}</small></span>
          ${b ? `<span class="badge" data-alert="${b === "!"}">${esc(b)}</span>` : ""}
        </a>`).join("")}
      </nav>
      <div class="pane">
        <h3 style="font-size:var(--t-sub)">브리핑</h3>
        <p class="note" style="margin-top:var(--s2)">선택한 구역의 작업면입니다. 레일은 현재 위치를 색이 아니라 <b>왼쪽 띠와 굵기</b>로도 알립니다.</p>
      </div>
    </div>
    <p class="note" style="margin-top:var(--s3)">배지는 미처리 건수이고, 느낌표는 조치가 필요한 구역입니다. 숫자 0은 배지를 만들지 않습니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * tier-cards — 3단 위계 카드
 * 근거: crypto desk 의 card t1/t2/t3 실측(52곳). 같은 카드를 반복하지 않고
 * 정보 등급에 따라 밀도와 강조를 달리하는 규칙을 보여 준다.
 */
function tierCards(example) {
  const spec = example.spec
  const css = `
.t1{border:1px solid var(--accent); background:var(--accent-soft); border-radius:var(--r-md); padding:var(--s4)}
.t1 h3{font-size:var(--t-head)}
.t2{border:1px solid var(--line-strong); border-radius:var(--r-md); padding:var(--s3) var(--s4)}
.t2 h3{font-size:var(--t-sub)}
.t3{border-bottom:1px solid var(--line); padding:10px 0}
.t3:last-child{border-bottom:0}
.t3 h3{font-size:var(--t-meta); display:inline}
.t3 .v{float:right; font-variant-numeric:tabular-nums; font-size:var(--t-meta)}
.pair{display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:var(--s3); margin-top:var(--s3)}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">t1 · t2 · t3</span>`)}

    <div class="t1">
      <h3>신규 진입 차단 중</h3>
      <p class="note" style="margin-top:6px">14:02부터 대표님이 차단했습니다. 보호 청산은 계속 동작합니다.</p>
    </div>

    <div class="pair">
      <div class="t2"><h3>열린 포지션 3</h3><p class="note" style="margin-top:4px">평가손익 +1.24% · 최대 노출 32%</p></div>
      <div class="t2"><h3>오늘 체결 6</h3><p class="note" style="margin-top:4px">규칙 5 · 손절 1 · 취소 1</p></div>
    </div>

    <div style="margin-top:var(--s4)">
      <div class="t3"><h3>사이징 다이얼</h3><span class="v">0.70×</span></div>
      <div class="t3"><h3>일일 손실</h3><span class="v">−1.8%</span></div>
      <div class="t3"><h3>다음 재평가</h3><span class="v">14:35</span></div>
      <div class="t3"><h3>레인 결측</h3><span class="v">2틱</span></div>
    </div>

    <hr class="divider">
    <p class="note"><b>t1</b>은 지금 판단을 바꾸는 한 가지(화면당 하나), <b>t2</b>는 맥락을 주는 묶음, <b>t3</b>은 참조 수치입니다. 같은 크기 카드를 반복하지 않는 것이 이 규칙의 핵심입니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

/**
 * view-tabs — 선택 상태가 이동하는 탭
 * 차용: specimens.md 의 SP-NAV-SHARED-TABS — 각 탭을 따로 칠하지 않고 하나의
 * 선택 지시자가 이동하는 topology. 원본의 dark bar 와 glow 는 복제하지 않는다.
 */
function viewTabs(example) {
  const spec = example.spec
  const tabs = ["단기", "스윙", "코어"]
  const css = `
.tabs{position:relative; display:inline-flex; padding:4px; background:var(--soft); border-radius:999px}
.tabs button{position:relative; z-index:1; padding:8px 18px; border-radius:999px; font-size:var(--t-meta);
  color:var(--muted); min-height:40px; transition:color .18s var(--ease)}
.tabs button[aria-selected="true"]{color:var(--ink); font-weight:600}
.tabs .ind{position:absolute; top:4px; bottom:4px; border-radius:999px; background:var(--surface);
  box-shadow:0 1px 3px rgb(21 23 26 / 14%); transition:transform .22s var(--ease), width .22s var(--ease)}
.panel-body{margin-top:var(--s4); padding:var(--s4); border:1px solid var(--line); border-radius:var(--r-md)}
@media (prefers-reduced-motion:reduce){ .tabs .ind{transition:none} }`
  const script = `
(function(){
  var wrap=document.getElementById('tabs'), ind=wrap.querySelector('.ind'),
      btns=[].slice.call(wrap.querySelectorAll('button')), out=document.getElementById('tabpanel');
  var texts=['1~3일 보유. 진입 근거가 하루 만에 무효화되면 즉시 정리합니다.',
             '1~3주 보유. 구조 구간이 유지되는 동안 추세를 따릅니다.',
             '분기 단위. 실적과 산업 사이클이 판단의 축입니다.'];
  function move(i){
    var b=btns[i], r=b.getBoundingClientRect(), w=wrap.getBoundingClientRect();
    ind.style.width=r.width+'px';
    ind.style.transform='translateX('+(r.left-w.left-4)+'px)';
    btns.forEach(function(x,j){ x.setAttribute('aria-selected', j===i?'true':'false'); x.tabIndex = j===i?0:-1; });
    out.textContent=texts[i];
  }
  btns.forEach(function(b,i){ b.addEventListener('click', function(){ move(i); }); });
  wrap.addEventListener('keydown', function(e){
    var i=btns.findIndex(function(x){return x.getAttribute('aria-selected')==='true';});
    if(e.key==='ArrowRight'){ move((i+1)%btns.length); btns[(i+1)%btns.length].focus(); e.preventDefault(); }
    if(e.key==='ArrowLeft'){ var p=(i-1+btns.length)%btns.length; move(p); btns[p].focus(); e.preventDefault(); }
  });
  move(0);
  window.addEventListener('resize', function(){
    var i=btns.findIndex(function(x){return x.getAttribute('aria-selected')==='true';}); move(i<0?0:i);
  });
})();`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">전략 기간</span>`)}
    <div class="tabs" id="tabs" role="tablist" aria-label="전략 기간 선택">
      <span class="ind" aria-hidden="true"></span>
      ${tabs.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t)}</button>`).join("")}
    </div>
    <div class="panel-body"><p id="tabpanel" role="tabpanel"></p></div>
    <hr class="divider">
    <p class="note">차용 — <code>SP-NAV-SHARED-TABS</code>의 "선택 상태 하나가 항목 사이를 이동하는" 구조만 가져왔습니다. 원본의 어두운 바와 glow는 복제하지 않았습니다. 좌우 화살표로 이동합니다.</p>
  </section>
</div>`
  return shell(example, body, css, script)
}

/**
 * empty-beside-filled — 빈 상태를 찬 상태 옆에
 * 차용: uxsnaps 의 Wise 분해 — 빈 상태를 별도 화면으로 밀지 않고 채워진 것
 * 옆에 두어 대비로 다음 행동을 만든다. 지갑 은유와 브랜드 색은 복제하지 않는다.
 */
function emptyBesideFilled(example) {
  const spec = example.spec
  const css = `
.pairgrid{display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:var(--s3)}
.slot{border:1px solid var(--line); border-radius:var(--r-md); padding:var(--s4); min-height:170px;
  display:flex; flex-direction:column; gap:var(--s2)}
.slot.blank{border-style:dashed; background:var(--soft); align-items:flex-start; justify-content:center}
.slot h3{font-size:var(--t-meta)}
.slot .big{font-size:1.4rem; font-weight:600; font-variant-numeric:tabular-nums}
.add{margin-top:auto; padding:9px 14px; border-radius:var(--r-sm); border:1px solid var(--accent);
  color:var(--accent); font-weight:600; font-size:var(--t-meta); min-height:44px;
  transition:background-color .14s var(--ease)}
.add:hover{background:var(--accent-soft)}`
  const body = `<div class="stack">
  <section class="panel">
    ${head(spec, `<span class="sub">전략 슬롯</span>`)}
    <div class="pairgrid">
      <div class="slot">
        <h3>모멘텀 스윙</h3>
        <span class="big up">+4.21%</span>
        <p class="note">30일 · 체결 42 · MDD −3.1%</p>
        <span class="chip live" style="align-self:flex-start"><i class="dot"></i>가동</span>
      </div>
      <div class="slot">
        <h3>평균회귀 단기</h3>
        <span class="big down">−0.84%</span>
        <p class="note">30일 · 체결 118 · MDD −2.4%</p>
        <span class="chip warn" style="align-self:flex-start">관찰</span>
      </div>
      <div class="slot blank">
        <h3 style="color:var(--muted)">비어 있는 슬롯</h3>
        <p class="note">전략을 하나 더 붙이면 같은 자본에서 상관이 낮은 수익원을 얻습니다.</p>
        <button class="add" type="button">전략 추가</button>
      </div>
    </div>
    <hr class="divider">
    <p class="note">차용 — uxsnaps 의 Wise 분해에서 <b>"빈 상태를 채워진 상태 옆에 두어 대비로 의미를 만든다"</b>는 역할만 가져왔습니다. 지갑 은유·카드 스택·브랜드 색은 복제하지 않았습니다. 빈 슬롯은 "없음"이 아니라 <b>다음 행동</b>을 말합니다.</p>
  </section>
</div>`
  return shell(example, body, css)
}

const RENDERERS = {
  "price-scrub": priceScrub,
  "candle-range": candleRange,
  "sparkline-row": sparklineRow,
  "rsi-oscillator": rsiOscillator,
  "perf-curve": perfCurve,
  "flow-bars": flowBars,
  "risk-dial": riskDial,
  "long-short-split": longShortSplit,
  "progress-fill": progressFill,
  "lane-heartbeat": laneHeartbeat,
  "bot-kill-switch": botKillSwitch,
  "freshness-panel": freshnessPanel,
  "severity-chips": severityChips,
  "candidate-rank": candidateRank,
  "kv-spec": kvSpec,
  "dense-table": denseTable,
  "evidence-drill": evidenceDrill,
  "desk-rail": deskRail,
  "tier-cards": tierCards,
  "view-tabs": viewTabs,
  "empty-beside-filled": emptyBesideFilled,
}
