(() => {
  const A = window.ATLAS;
  const main = document.getElementById("main");
  if (!A || !A.STAGES || !A.STAGES.length) {
    main.innerHTML = "<h1>데이터가 없습니다</h1><p>atlas.js가 같은 폴더에 있는지 확인하세요.</p>";
    return;
  }

  const SYS_KEY = "atlas.sys";
  const allowedSys = { both: 1, crypto: 1, stocks: 1 };
  const SECTIONS = ["role", "contract", "now", "edges", "proof", "files", "bars", "steps"];
  const OLD_PANE = { link: "edges", role: "role", proof: "proof", files: "files", bars: "bars" };
  const SECTION_LABEL = {
    role: "한 줄",
    contract: "계약",
    now: "지금",
    edges: "연결",
    proof: "실측",
    files: "파일",
    bars: "봉",
    steps: "과정",
  };

  let sys = allowedSys[localStorage.getItem(SYS_KEY)] ? localStorage.getItem(SYS_KEY) : "both";
  let route = { view: "home" };

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function tally(id, side) {
    const p = ((A.progress || {})[id] || {})[side] || { x: 0, tilde: 0, open: 0, source: "" };
    const active = p.x + p.tilde + p.open;
    const score = active ? Math.round((100 * (p.x + 0.5 * p.tilde)) / active) : 0;
    return { ...p, active, score };
  }

  function sides() {
    return sys === "both" ? ["crypto", "stocks"] : [sys];
  }

  function defaultSide() {
    return sys === "stocks" ? "stocks" : "crypto";
  }

  function defaultDesk() {
    return sys === "crypto" ? "crypto" : "stocks";
  }

  function deskData(dsys) {
    return dsys === "crypto" ? A.CRYPTO_DESK : A.DESK;
  }

  function firstDeskPage(dsys) {
    const D = deskData(dsys);
    const p = D && D.pages && D.pages[0];
    return p ? p.id : "shell";
  }

  function stageById(id) {
    return A.STAGES.find((s) => s.id === id);
  }

  function stageHref(id, extra) {
    const side = (extra && extra.side) || route.side || defaultSide();
    const jump = extra && extra.jump ? "/" + extra.jump : "";
    return "#/stage/" + id + "/" + side + jump;
  }

  function stageChip(id, fallback) {
    const s = stageById(id);
    if (!s) return fallback ? `<span>${esc(fallback)}</span>` : "";
    return `<a class="chip" href="${stageHref(s.id)}">${esc(s.n)} ${esc(s.name)}</a>`;
  }

  function verdictLabel(v) {
    if (v === "C") return "닫힘";
    if (v === "P") return "일부";
    return "열림";
  }

  function parseHash() {
    const h = (location.hash || "#/home").replace(/^#/, "");
    const p = h.split("/").filter(Boolean);
    if (p[0] === "stage" && p[1]) {
      let side;
      let jump = "";
      if (OLD_PANE[p[2]]) {
        jump = OLD_PANE[p[2]];
        side = p[3] === "crypto" || p[3] === "stocks" ? p[3] : defaultSide();
      } else {
        side = p[2] === "crypto" || p[2] === "stocks" ? p[2] : defaultSide();
        jump = SECTIONS.includes(p[3]) ? p[3] : "";
      }
      return { view: "stage", id: p[1], side, jump };
    }
    if (p[0] === "desk") {
      const dsys = p[1] === "crypto" || p[1] === "stocks" ? p[1] : defaultDesk();
      return { view: "desk", dsys, page: p[2] || firstDeskPage(dsys), tab: p[3] || "" };
    }
    if (p[0] === "paper") {
      const papers = A.PAPERS || [];
      if (!p[1]) return { view: "paper", paper: "", chapter: "" };
      const paper = papers.find((x) => x.id === p[1]);
      const ch = p[2] || (paper && paper.chapters && paper.chapters[0] && paper.chapters[0].id) || "";
      return { view: "paper", paper: p[1], chapter: ch };
    }
    if (p[0] === "plans") {
      return { view: "plans", plan: p[1] || "" };
    }
    if (p[0] === "flow") return { view: "flow" };
    return { view: "home" };
  }

  function setSys(next) {
    sys = next;
    localStorage.setItem(SYS_KEY, next);
    if (route.view === "stage") {
      const side = next === "both" ? route.side : next;
      location.hash = "#/stage/" + route.id + "/" + side + (route.jump ? "/" + route.jump : "");
      return;
    }
    if (route.view === "desk" && next !== "both") {
      location.hash = "#/desk/" + next + "/" + firstDeskPage(next);
      return;
    }
    render();
  }

  function railScore(id) {
    const list = sides();
    let x = 0;
    let t = 0;
    let o = 0;
    for (const side of list) {
      const p = tally(id, side);
      x += p.x;
      t += p.tilde;
      o += p.open;
    }
    const active = x + t + o;
    return active ? Math.round((100 * (x + 0.5 * t)) / active) : 0;
  }

  function drawChrome() {
    const tog = document.getElementById("sysToggle");
    tog.innerHTML = "";
    for (const key of ["both", "crypto", "stocks"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = A.systems[key].label;
      b.className = sys === key ? "on" : "";
      b.setAttribute("aria-pressed", sys === key ? "true" : "false");
      b.onclick = () => setSys(key);
      tog.appendChild(b);
    }
    document.getElementById("navAims").className = route.view === "home" ? "on" : "";
    document.getElementById("navPlans").className = route.view === "plans" || route.view === "paper" ? "on" : "";
    document.getElementById("navFlow").className = route.view === "flow" ? "on" : "";
    document.getElementById("navDesk").className = route.view === "desk" ? "on" : "";

    const rail = document.getElementById("rail");
    const app = document.querySelector(".app");
    if (app) app.classList.toggle("desk-mode", route.view === "desk");
    rail.hidden = route.view === "desk";
    rail.innerHTML = "";
    if (route.view === "desk") return;
    for (const s of A.STAGES) {
      const a = document.createElement("a");
      a.href = stageHref(s.id, { side: route.side || defaultSide() });
      a.className = route.view === "stage" && route.id === s.id ? "on" : "";
      if (a.className === "on") a.setAttribute("aria-current", "page");
      a.innerHTML = `<span class="n">${esc(s.n)}</span><span class="nm">${esc(s.name)}</span><span class="sc">${railScore(s.id)}</span>`;
      rail.appendChild(a);
    }
  }

  function phaseClass(state) {
    if (state === "now" || state === "done" || state === "mid" || state === "hold" || state === "lock" || state === "open") {
      return state;
    }
    return "";
  }

  function aimColumn(key) {
    const a = (A.AIMS || {})[key];
    if (!a) return "";
    const phases = (a.phases || []).map((ph) =>
      `<span class="ph ${phaseClass(ph.state)}" title="${esc(ph.note)}">${esc(ph.n)} ${esc(ph.name)}</span>`
    ).join("");
    const layers = (a.layers || []).map((ly) => {
      const st = stageById(ly.id);
      const name = st ? st.name : ly.id;
      return `<li>
        <span class="n">${esc(ly.n)}</span>
        <div>
          <a href="${stageHref(ly.id, { side: key })}">${esc(name)}</a>
          <p>${esc(ly.one)}</p>
        </div>
      </li>`;
    }).join("");
    return `<section class="aim">
      <h2>${esc(a.product)}</h2>
      <p class="repo">${esc(a.repo)}</p>
      <p class="north">${esc(a.north)}</p>
      <div class="phases">${phases}</div>
      <dl>
        <div><dt>다 됐을 때</dt><dd>${esc(a.done)}</dd></div>
        <div><dt>지금</dt><dd>${esc(a.now)}</dd></div>
        <div><dt>다음</dt><dd>${esc(a.next)}</dd></div>
        <div><dt>수익 축</dt><dd>${esc(a.profit.target)} · ${esc(a.profit.current)} (${esc(a.profit.asOf)}). ${esc(a.profit.note)}</dd></div>
      </dl>
      <ol class="layers-mini">${layers}</ol>
    </section>`;
  }

  function aimsView() {
    const aims = A.AIMS;
    if (!aims) {
      return `<div class="page"><h1>목표 자료가 없습니다</h1><p class="now">aims.js를 확인하세요.</p></div>`;
    }
    const visible = sides();
    const cols = visible.map(aimColumn).join("");
    return `<div class="page">
      <p class="meta">${esc(aims.asOf)} · 각 프로젝트 PHASE / PLAN / Goal·DESIGN 원문</p>
      <h1>끝나면 어떤 모습이어야 하는가</h1>
      <p class="lede">왼쪽 층은 회로다. 여기가 북극성이다. 크립토는 돈을 버는 공격형 알파, 주식은 Research 정본을 나중에 매매가 그대로 소비하는 워크스테이션이다.</p>
      <div class="aims">${cols}</div>
    </div>`;
  }

  function planKindLabel(k) {
    if (k === "ssot") return "순서";
    if (k === "queue") return "실행 큐";
    if (k === "design") return "설계";
    if (k === "layer") return "층";
    if (k === "map") return "지도";
    return k || "";
  }

  function visiblePlans() {
    const all = A.PLANS || [];
    if (sys === "both") return all;
    return all.filter((p) => p.sys === sys);
  }

  function plansView() {
    if (route.plan) {
      const item = (A.PLANS || []).find((p) => p.id === route.plan);
      if (!item) {
        return `<div class="page"><h1>없는 계획입니다</h1><p class="now"><a href="#/plans">계획 목록</a></p></div>`;
      }
      const opens = (item.open || []).map((t) => `<li>${esc(t)}</li>`).join("");
      const paras = (item.body || []).map((t) => `<p>${esc(t)}</p>`).join("");
      const layerLink = item.layer
        ? `<p class="meta" style="margin-top:1rem"><a href="${stageHref(item.layer, { side: item.sys })}">이 층 회로</a></p>`
        : "";
      return `<div class="page">
        <p class="meta">${esc(item.sys === "crypto" ? "크립토" : "주식")} · ${esc(item.file)} · ${esc(item.updated)}</p>
        <h1>${esc(item.title)}</h1>
        <p class="lede">${esc(item.one)}</p>
        <p class="mono" style="margin-top:0.75rem;color:var(--dim)">${esc(item.path)}</p>
        ${opens ? `<section class="sec"><h2>열린 일</h2><ul class="open-list">${opens}</ul></section>` : ""}
        <section class="sec prose"><h2>원문에서</h2>${paras}</section>
        ${layerLink}
        <nav class="pager"><a href="#/plans"><span class="dir">이전</span>계획 목록</a><span></span></nav>
      </div>`;
    }
    const groups = [
      { key: "crypto", label: "크립토" },
      { key: "stocks", label: "주식" },
    ].filter((g) => sys === "both" || sys === g.key);
    const blocks = groups.map((g) => {
      const items = visiblePlans().filter((p) => p.sys === g.key);
      const lis = items.map((p) => {
        const n = (p.open || []).length;
        return `<li>
          <span class="kind">${esc(planKindLabel(p.kind))}</span>
          <div>
            <a href="#/plans/${p.id}">${esc(p.title)}</a>
            <p class="why">${esc(p.one)}</p>
          </div>
          <span class="open-n${n ? " has" : ""}">${n ? n + " 열림" : "열림 0"}</span>
        </li>`;
      }).join("");
      return `<section class="sec"><h2>${esc(g.label)}</h2><ul class="plan-index">${lis}</ul></section>`;
    }).join("");
    return `<div class="page">
      <p class="meta">프로젝트에 흩어진 PHASE · PLAN · Goal · DESIGN · us_flow</p>
      <h1>계획을 한곳에서</h1>
      <p class="lede">원문은 각 저장소에 있습니다. 여기서는 북극성·열린 일·한 줄 요약을 모읍니다. 장문 연구 노트는 넣지 않았습니다.</p>
      ${blocks}
      <p class="keys"><a href="#/paper">과정 논문</a> · P 계획 · Esc 목표</p>
    </div>`;
  }

  function flowView() {
    const visible = sides();
    const items = A.FLOW.map((f) => {
      const from = stageChip(f.fromId, f.from);
      const tos = (f.toIds || []).map((id) => stageChip(id)).join(" ");
      return `<li>
        <div class="flow-obj">${esc(f.obj)}</div>
        <div class="flow-io">
          <div><span class="k">만든다</span>${from}</div>
          <div><span class="k">읽는다</span>${tos}</div>
        </div>
        <p class="flow-why">${esc(f.note)}</p>
      </li>`;
    }).join("");

    const showCrypto = visible.includes("crypto");
    const showStocks = visible.includes("stocks");
    const head = `<tr><th>층</th>${showCrypto ? "<th>크립토</th>" : ""}${showStocks ? "<th>주식</th>" : ""}</tr>`;
    const rows = A.STAGES.map((s) => {
      const cells = visible.map((side) => {
        const t = tally(s.id, side);
        return `<td><b>${t.score}</b><span class="sub">닫힘 ${t.x} · 일부 ${t.tilde} · 열림 ${t.open}</span></td>`;
      }).join("");
      return `<tr><th><a href="${stageHref(s.id)}">${esc(s.n)} ${esc(s.name)}</a></th>${cells}</tr>`;
    }).join("");

    const briefs = visible.map((side) => {
      const s = A.systems[side];
      return `<section>
        <h2>${esc(s.label)}</h2>
        <dl class="dl">
          <div><dt>목표</dt><dd>${esc(s.target)}</dd></div>
          <div><dt>지금</dt><dd>${esc(s.now)}</dd></div>
        </dl>
      </section>`;
    }).join("");

    const outside = (A.OUTSIDE || []).map((x) => `<li>
      <div class="nm">${esc(x.title)}</div>
      <p>${esc(x.final)}</p>
      <p class="mono">${esc(x.files)}</p>
    </li>`).join("");

    return `<div class="page">
      <p class="meta">${esc(A.updated)} · 코드가 주고받는 객체만</p>
      <h1>한 객체가 다음 층으로 넘어간다</h1>
      <p class="lede">${esc(A.purpose)} 왼쪽 11칸이 순서다. 층을 누르면 그 층이 하는 일·연결·실측·파일을 한 화면에 연다.</p>
      <ol class="flow">${items}</ol>
      <section class="sec">
        <h2>실측</h2>
        <div class="data"><table class="matrix"><thead>${head}</thead><tbody>${rows}</tbody></table></div>
      </section>
      <div class="pair">${briefs}</div>
      <section class="outside">
        <h2>골격 밖</h2>
        <ul>${outside}</ul>
      </section>
      <p class="keys">J / K 층 이동 · Esc 목표 · P 계획 · F 연결 · D 데스크</p>
    </div>`;
  }

  function layerSteps(stageId, side) {
    return ((A.LAYER_STEPS || {})[side] || {})[stageId] || [];
  }

  function windowsFor(stageId, side) {
    return ((A.WINDOWS || {})[side] || []).filter((w) => w.stage === stageId);
  }

  function jumpNav(s, side, available, current) {
    const links = available.map((id) =>
      `<a class="${id === current ? "on" : ""}" href="${stageHref(s.id, { side, jump: id })}">${SECTION_LABEL[id]}</a>`
    ).join("");
    return `<nav class="jump" aria-label="이 층 목차">${links}</nav>`;
  }

  function contractBlock(f) {
    const must = (f.has || []).map((x) => `<li>${esc(x)}</li>`).join("");
    const not = (f.not || []).map((x) => `<li>${esc(x)}</li>`).join("");
    return `<div class="contract">
      <div>
        <h3>반드시</h3>
        <ul class="must">${must}</ul>
      </div>
      <div>
        <h3>하지 않는다</h3>
        <ul class="not">${not}</ul>
      </div>
      <div>
        <h3>산출</h3>
        <p class="out">${esc(f.out)}</p>
      </div>
    </div>`;
  }

  function edgesBlock(edges) {
    if (!edges.length) {
      return `<p class="now">이 층에 기록된 연결이 없습니다. 객체를 만들어 넘기는 경로는 홈의 흐름에 있습니다.</p>`;
    }
    const lis = edges.map((e) => `<li>
      <div class="from">${esc(e.from)}</div>
      <div class="via">${esc(e.via)}</div>
      <div class="to">${esc(e.to)}</div>
    </li>`).join("");
    return `<ul class="edges">${lis}</ul>`;
  }

  function proofBlock(items, source) {
    if (!items.length) {
      return `<p class="now">이 층·이 시스템에 코드 생산자·소비자를 대조한 계약이 없습니다.</p>`;
    }
    const rows = items.map((it) => `<tr>
      <td><span class="v ${esc(it.v)}">${verdictLabel(it.v)}</span></td>
      <td>${esc(it.name)}${it.note ? `<div class="note">${esc(it.note)}</div>` : ""}</td>
      <td class="path">${esc(it.prod)}</td>
      <td class="path">${esc(it.cons)}</td>
    </tr>`).join("");
    return `${source ? `<p class="meta" style="margin-bottom:0.75rem">${esc(source)}</p>` : ""}
      <div class="data"><table>
        <thead><tr><th>상태</th><th>계약</th><th>생산</th><th>소비</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }

  function filesBlock(files) {
    if (!files.length) return `<p class="now">이 층에 적어 둔 파일이 없습니다.</p>`;
    const rows = files.map((x) => `<tr>
      <td class="path">${esc(x.path)}</td>
      <td class="why">${esc(x.why)}</td>
    </tr>`).join("");
    return `<div class="data"><table>
      <thead><tr><th>경로</th><th>역할</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  function barsBlock(wins) {
    if (!wins.length) return "";
    const rows = wins.map((w) => `<tr>
      <td>${esc(w.name)}</td>
      <td class="mono">${esc(w.tf)}</td>
      <td>${esc(w.n)}</td>
      <td class="path">${esc(w.file)}</td>
    </tr>`).join("");
    return `<div class="data"><table>
      <thead><tr><th>이름</th><th>TF</th><th>창</th><th>근거</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  function stepsBlock(steps) {
    if (!steps.length) return "";
    return steps.map((s) => `<section class="prose" style="margin-bottom:1.5rem">
      <h2>${esc(s.title)}</h2>
      ${(s.body || []).map((t) => `<p>${esc(t)}</p>`).join("")}
    </section>`).join("");
  }

  function pager(id, side) {
    const i = A.STAGES.findIndex((x) => x.id === id);
    const prev = i > 0 ? A.STAGES[i - 1] : null;
    const next = i >= 0 && i < A.STAGES.length - 1 ? A.STAGES[i + 1] : null;
    return `<nav class="pager">
      ${prev
        ? `<a href="${stageHref(prev.id, { side })}"><span class="dir">이전</span>${esc(prev.n)} ${esc(prev.name)}</a>`
        : `<a href="#/home"><span class="dir">이전</span>연결</a>`}
      ${next
        ? `<a href="${stageHref(next.id, { side })}" style="text-align:right"><span class="dir">다음</span>${esc(next.n)} ${esc(next.name)}</a>`
        : "<span></span>"}
    </nav>`;
  }

  function stageView(id) {
    const s = stageById(id);
    if (!s) {
      return `<div class="page"><h1>없는 층입니다</h1>
        <p class="now"><code>${esc(id)}</code>는 11층에 없습니다.</p>
        <p><a href="#/home">연결로</a></p></div>`;
    }
    let side = route.side === "stocks" || route.side === "crypto" ? route.side : defaultSide();
    if (sys === "crypto") side = "crypto";
    if (sys === "stocks") side = "stocks";

    const f = s.final[side];
    const t = tally(s.id, side);
    const prog = ((A.progress || {})[s.id] || {})[side] || {};
    const items = prog.items || [];
    const files = s.files[side] || [];
    const edges = s.edges[side] || [];
    const wins = windowsFor(s.id, side);
    const steps = layerSteps(s.id, side);

    const available = ["role", "contract", "now", "edges", "proof", "files"];
    if (wins.length) available.push("bars");
    if (steps.length) available.push("steps");

    const sidesSwitch = sys === "both"
      ? `<div class="sides">
          <a class="${side === "crypto" ? "on" : ""}" href="${stageHref(s.id, { side: "crypto", jump: route.jump })}">크립토</a>
          <a class="${side === "stocks" ? "on" : ""}" href="${stageHref(s.id, { side: "stocks", jump: route.jump })}">주식</a>
        </div>`
      : "";

    return `${jumpNav(s, side, available, route.jump)}
      <div class="page">
        <header class="stage-h">
          <h1><span class="n">${esc(s.n)}</span>${esc(s.name)}</h1>
          <p class="lede">${esc(s.question)}</p>
          ${sidesSwitch}
          <p class="stat">닫힘 <b>${t.x}</b> · 일부 <b>${t.tilde}</b> · 열림 <b>${t.open}</b> · ${t.score}/100${prog.source ? ` · ${esc(prog.source)}` : ""}</p>
        </header>
        <section class="sec" id="sec-role">
          <h2>한 줄</h2>
          <p class="one">${esc(f.one)}</p>
        </section>
        <section class="sec" id="sec-contract">
          <h2>계약</h2>
          ${contractBlock(f)}
        </section>
        <section class="sec" id="sec-now">
          <h2>지금</h2>
          <p class="now">${esc(s.implemented[side])}</p>
        </section>
        <section class="sec" id="sec-edges">
          <h2>연결</h2>
          ${edgesBlock(edges)}
        </section>
        <section class="sec" id="sec-proof">
          <h2>실측</h2>
          ${proofBlock(items, prog.source)}
        </section>
        <section class="sec" id="sec-files">
          <h2>파일</h2>
          ${filesBlock(files)}
        </section>
        ${wins.length ? `<section class="sec" id="sec-bars"><h2>봉 근거</h2>${barsBlock(wins)}</section>` : ""}
        ${steps.length ? `<section class="sec" id="sec-steps"><h2>과정</h2>${stepsBlock(steps)}</section>` : ""}
        ${pager(s.id, side)}
      </div>`;
  }

  function paperForDesk(dsys, pageId) {
    if (dsys === "crypto") {
      if (pageId === "brief" || pageId === "watch" || pageId === "trade") {
        return (A.PAPERS || []).find((x) => x.id === "crypto-loop") || null;
      }
      return null;
    }
    const map = {
      search: "search", analysis: "search", brief: "brief",
      auto: "auto", scan: "scan", watch: "watchlist",
      portfolio: "portfolio", account: "account",
    };
    const pid = map[pageId];
    if (!pid) return null;
    return (A.PAPERS || []).find((x) => x.id === pid) || null;
  }

  function renderChapters(paper) {
    return (paper.chapters || []).map((ch) => {
      const body = ch.kind === "code"
        ? `<pre class="codeblock">${(ch.body || []).map((t) => esc(t)).join("\n")}</pre>`
        : (ch.body || []).map((t) => `<p>${esc(t)}</p>`).join("");
      return `<section class="chapter">
        <h2>${esc(ch.title)}</h2>
        ${body}
      </section>`;
    }).join("");
  }

  function deskLabel(name) {
    return String(name || "").replace(/\s*\([^)]*\)\s*$/, "");
  }

  function deskNav(D, dsys, page) {
    const extras = [
      { id: "shell", name: "셸" },
      { id: "chart", name: "차트·봉" },
      { id: "collect", name: "수집기" },
    ];
    const pages = (D.pages || []).map((p) => {
      const absorbed = p.id === "us" ? ' <span class="abs">흡수</span>' : "";
      return `<a class="${page === p.id ? "on" : ""}" href="#/desk/${dsys}/${p.id}">${esc(deskLabel(p.name))}${absorbed}</a>`;
    }).join("");
    const rest = extras.map((p) =>
      `<a class="${page === p.id ? "on" : ""}" href="#/desk/${dsys}/${p.id}">${esc(p.name)}</a>`
    ).join("");
    return `<nav class="dnav" aria-label="화면">${pages}<div class="sep"></div>${rest}</nav>`;
  }

  function dirClass(n) {
    if (n > 0) return "up";
    if (n < 0) return "dn";
    return "fl";
  }

  function chg(n, digits) {
    const d = digits == null ? 2 : digits;
    return (n > 0 ? "+" : "") + Number(n).toFixed(d) + "%";
  }

  function dxCap(label) {
    return `<div class="dx-cap"><b>시안 · 더미 숫자</b><span>${esc(label)} · 마음에 들면 데스크에 이식 · ${esc((A.SPEC && A.SPEC.asOf) || "")}</span></div>`;
  }

  function dxBtns(items) {
    return `<div class="dx-acts">${(items || []).map((it) =>
      `<button type="button" class="dx-btn${it.on ? " on" : ""}${it.gold ? " gold" : ""}${it.warn ? " warn" : ""}${it.ghost ? " ghost" : ""}" tabindex="-1">${esc(it.t)}</button>`
    ).join("")}</div>`;
  }

  function dxCells(items) {
    return `<div class="dx-cells">${(items || []).map((x) =>
      `<div><span class="k">${esc(x.k)}</span><b>${esc(x.v)}</b>${x.d != null ? `<em class="${dirClass(x.d)}">${chg(x.d)}</em>` : (x.s ? `<em>${esc(x.s)}</em>` : "")}</div>`
    ).join("")}</div>`;
  }

  function dxPctl(items) {
    return `<div class="dx-pctls">${(items || []).map((x) => {
      const p = Math.max(0, Math.min(100, Number(x.p) || 0));
      return `<div><span>${esc(x.n)}</span><div class="bar"><i style="width:${p}%"></i></div><b>${p}</b>${x.v ? `<em>${esc(x.v)}</em>` : "<em></em>"}</div>`;
    }).join("")}</div>`;
  }

  function dxIdx(items) {
    return `<div class="dx-idx">${items.map((x) => `<div class="${dirClass(x.d)}"><span class="k">${esc(x.k)}</span><b>${esc(x.v)}</b><em>${chg(x.d)}</em></div>`).join("")}</div>`;
  }

  function dxHeat(tiles) {
    return `<div class="dx-heat">${tiles.map((t) =>
      `<div class="dx-htile ${dirClass(t.d)}" style="flex:${t.w} 1 ${Math.max(5.2, t.w * 0.5)}rem"><span>${esc(t.n)}</span><b>${chg(t.d)}</b></div>`
    ).join("")}</div>`;
  }

  function dxTable(cols, rows) {
    return `<div class="dx-tbl"><table>
      <thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr class="${r.on ? "on" : ""}">${(r.cells || r).map((c) => {
        const cell = (c && typeof c === "object" && "t" in c) ? c : { t: c };
        const cls = [cell.d != null ? dirClass(cell.d) : "", cell.m ? "mono" : ""].filter(Boolean).join(" ");
        return `<td class="${cls}">${esc(cell.t)}</td>`;
      }).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  }

  function dxFlow(rows) {
    const max = Math.max(...rows.map((r) => Math.abs(r.v)), 1);
    return `<div class="dx-flow">${rows.map((r) => {
      const w = Math.round((100 * Math.abs(r.v)) / max);
      const sign = r.v > 0 ? "+" : "";
      return `<div class="${dirClass(r.v)}"><span>${esc(r.n)}</span><div class="bar"><i style="width:${w}%"></i></div><b>${sign}${r.v}억</b></div>`;
    }).join("")}</div>`;
  }

  function dxSpark(rows) {
    return `<div class="dx-sparks">${rows.map((r) => {
      const pts = r.pts;
      const mn = Math.min.apply(null, pts);
      const mx = Math.max.apply(null, pts);
      const span = mx - mn || 1;
      const poly = pts.map((v, i) => {
        const x = (i / (pts.length - 1)) * 80;
        const y = 18 - ((v - mn) / span) * 16;
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
      return `<div class="${dirClass(r.d)}"><span>${esc(r.n)}</span><svg viewBox="0 0 80 20" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.2" points="${poly}"/></svg><b>${esc(r.v)}</b></div>`;
    }).join("")}</div>`;
  }

  function dxChart(opts) {
    const w = 520;
    const h = 168;
    const pts = opts.pts;
    const poly = pts.map((p, i) => {
      const x = 8 + (i / (pts.length - 1)) * (w - 80);
      return x.toFixed(1) + "," + p;
    }).join(" ");
    const lines = (opts.levels || []).map((lv) => {
      const dash = lv.dash ? "4 4" : "7 5";
      const sw = lv.soft ? 0.9 : 1.4;
      return `<line x1="8" y1="${lv.y}" x2="${w - 72}" y2="${lv.y}" stroke="${lv.c}" stroke-dasharray="${dash}" stroke-width="${sw}"/>
        <text x="${w - 68}" y="${lv.y + 3}" fill="${lv.c}" font-size="8">${esc(lv.t)}</text>`;
    }).join("");
    return `<svg class="dx-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.aria || "차트 예시")}">
      <rect width="${w}" height="${h}" fill="oklch(0.13 0 0)"/>
      ${lines}
      <polyline fill="none" stroke="var(--ink)" stroke-width="1.25" points="${poly}"/>
      <text x="10" y="${h - 8}" fill="var(--dim)" font-size="8">${esc(opts.note || "")}</text>
    </svg>`;
  }

  function specTable(panes) {
    if (!panes || !panes.length) return "";
    const rows = panes.map((p) => `<tr>
      <td>${esc(p.name)}</td>
      <td>${esc(p.show)}</td>
      <td>${esc(p.collect)}</td>
      <td class="why">${esc(p.why)}</td>
      <td class="why">${esc(p.viz)}</td>
      <td class="path">${esc(p.src)}</td>
    </tr>`).join("");
    return `<section class="sec">
      <h2>칸 계약 — 보여줄지 · 어디서 · 왜 · 어떻게</h2>
      <div class="data"><table>
        <thead><tr><th>칸</th><th>보여</th><th>어디서</th><th>왜</th><th>어떻게</th><th>근거</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </section>`;
  }

  function borrowNote() {
    const S = A.SPEC;
    if (!S) return "";
    const take = (S.borrow || []).map((b) =>
      `<div><span class="fr">${esc(b.from)}</span><span>${esc(b.take)}</span></div>`
    ).join("");
    return `<div class="borrow">${take}</div>
      <p class="refuse">안 가져옴 · ${(S.refuse || []).map(esc).join(" · ")}</p>`;
  }

  function benchmarkNote(dsys) {
    const B = A.SPEC && A.SPEC.benchmark;
    if (!B) return "";
    const decisions = B[dsys] || [];
    const verified = (B.verified || []).map((v) => `<tr>
      <td>${esc(v.claim)}</td><td>${esc(v.evidence)}</td><td>${esc(v.verdict)}</td>
    </tr>`).join("");
    const rows = decisions.map((d) => `<tr>
      <td>${esc(d.take)}</td><td>${esc(d.place)}</td><td>${esc(d.collect)}</td><td>${esc(d.guard)}</td>
    </tr>`).join("");
    return `<section class="sec">
      <p class="meta">벤치마크 실측 · ${esc(B.checked || "")}</p>
      <h2>나박AI에서 가져올 것과 경계</h2>
      <p class="lede"><a href="${esc(B.source || "#")}" target="_blank" rel="noreferrer">검증 고래 풍향계</a>의 결과 전달과 상호작용을 실제 페이지·HTML로 확인했다. 서버 내부 선별식은 미확인이라 결과를 신호로 복제하지 않는다.</p>
      <p class="meta">공식 계약 · ${(B.docs || []).map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noreferrer">${esc(d.name)}</a>`).join(" · ")}</p>
      <div class="data"><table>
        <thead><tr><th>확인 항목</th><th>증거</th><th>판정</th></tr></thead><tbody>${verified}</tbody>
      </table></div>
      <div class="data" style="margin-top:1rem"><table>
        <thead><tr><th>채택</th><th>배치</th><th>수집·계산</th><th>가드</th></tr></thead><tbody>${rows}</tbody>
      </table></div>
      <h2 style="margin-top:1.4rem">데이터 폐회로</h2>
      <ol class="edges">${(B.pipeline || []).map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ol>
    </section>`;
  }

  function briefHubNav(dsys) {
    const active = (route && route.tab) || "today";
    const tabs = [
      ["today", "✦ 오늘"], ["macro", "지표 해석"], ["people", "인물 레이더"],
      ["whales", "고래"], ["flow", "흐름"],
    ];
    return `<nav class="dx-brief-nav" aria-label="브리핑 보기">${tabs.map(([id, label]) =>
      `<a class="${active === id ? "on" : ""}" href="#/desk/${dsys}/brief/${id}">${esc(label)}</a>`
    ).join("")}</nav>`;
  }

  function briefingLensMock(dsys, lens) {
    const basis = `<div class="dx-research-foot"><span>기준 2026-08-20 23:40 KST</span><span>시안 데이터 · 실제 배선 시 원문·관측시각 필수</span><span>매매 조언 아님</span></div>`;
    if (lens === "macro") return `<div class="dx" aria-label="지표 발표 해석 시안">
      ${dxCap("발표 숫자를 포트폴리오 행동까지 번역")}${briefHubNav(dsys)}
      <section class="dx-brief-hero"><div><span class="dx-eyebrow">미국 CPI · 발표 후 34분</span><h2>물가는 예상보다 식었습니다. 지금은 ‘호재’보다 <em>금리 하락이 확인되는지</em>가 핵심입니다.</h2><p>헤드라인과 근원이 함께 둔화했고 이전치 수정도 없습니다. 2년물·달러가 같이 내려 1차 반응은 유효하지만, 서비스 물가가 끈적해 연준 경로가 한 번에 바뀐 것은 아닙니다.</p></div><div class="dx-verdict-card"><b>기본 판정</b><strong class="up">위험선호 +1</strong><span>확신 중간 · 30분 확인 통과</span></div></section>
      <div class="dx-pane"><h3>발표표 · 무엇이 예상과 달랐나</h3>${dxTable(["세부 지표","실제","예상","이전","차이","읽기"],[[{t:"CPI YoY"},{t:"2.7%",m:1},{t:"2.8%",m:1},{t:"2.9%",m:1},{t:"−0.1%p",d:-.1},{t:"완화"}],[{t:"CPI MoM"},{t:"0.2%",m:1},{t:"0.2%",m:1},{t:"0.3%",m:1},{t:"부합"},{t:"중립"}],[{t:"Core YoY"},{t:"3.0%",m:1},{t:"3.1%",m:1},{t:"3.1%",m:1},{t:"−0.1%p",d:-.1},{t:"완화"}],[{t:"Core MoM"},{t:"0.2%",m:1},{t:"0.3%",m:1},{t:"0.2%",m:1},{t:"−0.1%p",d:-.1},{t:"핵심 호재"}],[{t:"주거비 MoM"},{t:"0.3%",m:1},{t:"—"},{t:"0.3%",m:1},{t:"변화 없음"},{t:"끈적"}]])}</div>
      <div class="dx-insight-grid"><article><h3>한 줄 해석</h3><b>연준이 급하게 긴축할 이유는 줄었지만, 즉시 인하를 확정할 숫자는 아닙니다.</b><p>헤드라인보다 Core MoM 하회가 중요합니다. 다만 주거·서비스 둔화가 더 확인돼야 지속성이 생깁니다.</p></article><article><h3>이 숫자가 중요한 이유</h3><b>할인율과 성장주의 밸류에이션을 동시에 움직입니다.</b><p>물가 하회 → 단기금리 하락 → 달러 약세 → 장기 듀레이션·크립토에 우호적인 순서입니다.</p></article><article><h3>반대 해석</h3><b>수요 둔화가 너무 빠르면 호재가 침체 우려로 뒤집힙니다.</b><p>경기민감주·은행이 밀리고 방어주만 오르면 ‘좋은 디스인플레’ 해석을 낮춥니다.</p></article></div>
      <div class="dx-2"><div class="dx-pane"><h3>시장 반응 타임라인</h3><div class="dx-timeline"><div><time>21:30</time><b>발표</b><span>2년물 −9bp · NQ +0.9% · BTC +1.4%</span></div><div><time>21:35</time><b>첫 되돌림</b><span>달러 낙폭 절반 회수 · 추격 금지 구간</span></div><div><time>22:00</time><b>확인</b><span>2년물 −6bp 유지 · 시장폭 68% 상승</span></div><div><time>23:30</time><b>현물 확인</b><span>반도체 강세, 은행 약세 — 할인율 반응 우세</span></div></div></div><div class="dx-pane"><h3>자산별 영향</h3>${dxTable(["자산","1차 영향","확인 조건","무효 조건"],[[{t:"NQ·성장주"},{t:"우호",d:1},{t:"2Y 하락 유지"},{t:"금리 되돌림"}],[{t:"KR 반도체"},{t:"익일 갭 +",d:1},{t:"NQ·SOX 동행"},{t:"원달러 급등"}],[{t:"BTC·ETH"},{t:"우호",d:1},{t:"현물 CVD 동행"},{t:"펀딩만 급등"}],[{t:"은행·보험"},{t:"혼조"},{t:"장단기 스프레드"},{t:"침체 프라이싱"}],[{t:"금·채권"},{t:"우호",d:1},{t:"실질금리 하락"},{t:"달러 반등"}]])}</div></div>
      <div class="dx-2"><div class="dx-pane"><h3>오늘의 3개 시나리오</h3><div class="dx-scenarios"><div><b>기본 55%</b><span>금리 하락 유지·성장주 강세 지속</span><small>확인: 2Y −5bp 이하, NQ VWAP 위</small></div><div><b>되돌림 30%</b><span>첫 반응 과대·달러 반등</span><small>확인: DXY 발표 전 수준 회복</small></div><div><b>침체 15%</b><span>물가 둔화보다 수요 약화가 부각</span><small>확인: 은행·소형주·원자재 동반 약세</small></div></div></div><div class="dx-pane"><h3>다음 확인 목록</h3><ul class="dx-checks"><li><b>내일 PPI</b><span>생산단 물가도 같은 방향인지</span></li><li><b>실업수당</b><span>고용 급랭으로 번지는지</span></li><li><b>연준 발언</b><span>인하 시점 언급 변화</span></li><li><b>KRW·외인 선물</b><span>국장으로 전달되는지</span></li></ul></div></div>
      <details class="dx-fold" open><summary>과거 유사 발표 12건 · 사후 성과</summary><div class="dx-pane">${dxTable(["창","NQ 중앙값","BTC 중앙값","KOSPI 다음날","양의 비율"],[[{t:"발표+30m"},{t:"+0.62%",d:.62},{t:"+0.81%",d:.81},{t:"—"},{t:"8/12"}],[{t:"1일"},{t:"+0.74%",d:.74},{t:"+1.30%",d:1.3},{t:"+0.38%",d:.38},{t:"7/12"}],[{t:"5일"},{t:"+1.10%",d:1.1},{t:"+2.20%",d:2.2},{t:"+0.54%",d:.54},{t:"7/12"}]])}<p class="dx-prose">조건: Core CPI MoM이 컨센서스를 0.1%p 이상 하회한 2018년 이후 사례. 표본이 작아 방향 확정용이 아니라 크기 감각용입니다.</p></div></details>${basis}</div>`;
    if (lens === "people") return `<div class="dx" aria-label="인물 레이더 시안">
      ${dxCap("게시물 나열이 아니라 주장·근거·시장 연결")}${briefHubNav(dsys)}
      <section class="dx-brief-hero"><div><span class="dx-eyebrow">최근 6시간 · 검증 계정 18개</span><h2>오늘 인물 흐름은 <em>‘빠른 인하’보다 ‘데이터 확인’</em> 쪽입니다.</h2><p>정책 계정은 인플레이션 둔화를 인정하지만 승리 선언은 피합니다. 시장 인물은 AI 설비투자 지속과 높은 밸류에이션 위험으로 갈립니다.</p></div><div class="dx-verdict-card"><b>주장 합의</b><strong>중립 6 · 완화 4</strong><span>상충 3건 · 새 주장 2건</span></div></section>
      <div class="dx-top">${dxBtns([{t:"전체",on:1},{t:"정책"},{t:"거시"},{t:"주식"},{t:"크립토"},{t:"반대 의견"}])}</div>
      <div class="dx-2"><div class="dx-pane"><h3>핵심 게시물 · 한국어 요약</h3><div class="dx-posts"><article><header><b>Federal Reserve</b><span>공식 기관 · 18분 전</span></header><p>최근 물가 진전은 확인됐지만 정책 변경은 추가 데이터와 고용 균형을 함께 보겠다는 취지입니다.</p><footer><span>통화정책</span><span>새 정보: 낮음</span><a>원문 ↗</a></footer></article><article><header><b>Claudia Sahm</b><span>경제학자 · 52분 전</span></header><p>고용 둔화가 아직 침체 신호는 아니지만 실업률의 상승 속도를 월간 노이즈로 치부하면 안 된다고 설명합니다.</p><footer><span>고용</span><span>새 정보: 중간</span><a>원문 ↗</a></footer></article><article><header><b>Ray Dalio</b><span>투자자 · 2시간 전</span></header><p>재정 적자와 국채 공급이 단기 물가 둔화보다 장기금리에 더 큰 압력을 줄 수 있다는 기존 관점을 재강조했습니다.</p><footer><span>채권·재정</span><span>새 정보: 낮음</span><a>원문 ↗</a></footer></article><article><header><b>검증된 크립토 연구자</b><span>시장 분석 · 3시간 전</span></header><p>BTC 상승과 함께 펀딩보다 현물 매수가 먼저 늘어 이번 움직임은 레버리지 단독 랠리와 다르다고 봅니다.</p><footer><span>BTC 수급</span><span>새 정보: 높음</span><a>원문 ↗</a></footer></article></div></div><div class="dx-pane"><h3>주장 지도</h3>${dxTable(["주장","동의","반대","변화","연결 자산"],[[{t:"인플레 둔화 지속"},{t:"6"},{t:"1"},{t:"+2"},{t:"채권·NQ"}],[{t:"9월 인하 가능"},{t:"4"},{t:"3"},{t:"변화 없음"},{t:"2Y·DXY"}],[{t:"AI CAPEX 유지"},{t:"5"},{t:"2"},{t:"+1"},{t:"반도체"}],[{t:"BTC 현물 주도"},{t:"3"},{t:"1"},{t:"+2"},{t:"BTC·COIN"}]])}<h3 style="margin-top:1rem">엇갈림을 어떻게 읽나</h3><p class="dx-prose">같은 ‘금리 하락’ 주장이라도 정책 근거와 포지션 토크를 분리합니다. 새 사실이 없는 반복 주장은 접고, 기존 입장 변경과 구체 수치가 있는 게시물을 위로 올립니다.</p><div class="dx-callout"><b>경보</b><span>유명 투자자 2명이 같은 반도체 낙관을 반복했지만, 내부자 매도·외국인 현물 흐름은 반대입니다. 사람 합의보다 데이터 불일치를 우선 표시합니다.</span></div></div></div>
      <div class="dx-pane"><h3>인물별 신뢰 맥락 · 적중률이 아니라 주장 이력</h3>${dxTable(["계정","유형","최근 90일 주장","입장 변경","근거 링크","라벨"],[[{t:"Federal Reserve"},{t:"1차 기관"},{t:"12"},{t:"2"},{t:"12/12"},{t:"공식"}],[{t:"Claudia Sahm"},{t:"경제학자"},{t:"8"},{t:"1"},{t:"8/8"},{t:"검증"}],[{t:"Ray Dalio"},{t:"투자자"},{t:"6"},{t:"0"},{t:"6/6"},{t:"검증"}],[{t:"Crypto Researcher"},{t:"분석가"},{t:"14"},{t:"4"},{t:"13/14"},{t:"claimed 1"}]])}<p class="dx-prose">실명·기관 라벨은 공식 도메인 게시 또는 주소 서명 근거가 있을 때만 붙입니다. 게시물은 판단 재료이며 주문과 연결하지 않습니다.</p></div>${basis}</div>`;
    if (lens === "whales" && dsys === "stocks") return `<div class="dx" aria-label="등록 주식 고래 시안">${dxCap("등록 심볼 → 주식 연동 시장 → 대형계정 포지션")}${briefHubNav(dsys)}
      <section class="dx-brief-hero"><div><span class="dx-eyebrow">주식 관심종목 7개 · HIP-3 매핑 3개 · 15분 스냅샷</span><h2>등록 종목 중 <em>삼성전자는 순롱, SK하이닉스는 순숏</em>으로 대형계정 방향이 갈렸습니다.</h2><p>BTC·ETH는 이 화면에서 제외합니다. 아래 값은 Hyperliquid 주식 연동 perp 포지션이며 실제 원주 보유나 주주 매매로 해석하지 않습니다.</p></div><div class="dx-verdict-card"><b>등록 종목 합의</b><strong>반도체 엇갈림</strong><span>매핑 3/7 · 관측 24/24</span></div></section>
      <div class="dx-pane"><h3>등록 심볼 매핑 · 추적 가능한 시장만</h3>${dxTable(["등록 종목","로컬 심볼","연결 시장","상품 성격","상태"],[[{t:"삼성전자"},{t:"005930",m:1},{t:"xyz:SMSN"},{t:"HIP-3 perp"},{t:"추적"}],[{t:"SK하이닉스"},{t:"000660",m:1},{t:"xyz:SKHX"},{t:"HIP-3 perp"},{t:"추적"}],[{t:"현대차"},{t:"005380",m:1},{t:"xyz:HYUNDAI"},{t:"HIP-3 perp"},{t:"추적"}],[{t:"한화오션"},{t:"042660",m:1},{t:"—"},{t:"상장 시장 없음"},{t:"미매핑"}],[{t:"NAVER"},{t:"035420",m:1},{t:"—"},{t:"상장 시장 없음"},{t:"미매핑"}]])}</div>
      <div class="dx-3"><div class="dx-pane"><h3>삼성전자 · 005930</h3>${dxCells([{k:"관측 지갑",v:"2"},{k:"롱/숏",v:"$1.12m / $0.46m"},{k:"순명목",v:"+$0.66m"},{k:"최근 6h 체결",v:"+$79k",s:"45건"}])}</div><div class="dx-pane"><h3>SK하이닉스 · 000660</h3>${dxCells([{k:"관측 지갑",v:"2"},{k:"롱/숏",v:"$0 / $1.40m"},{k:"순명목",v:"−$1.40m"},{k:"최근 6h 체결",v:"−$387k",s:"377건"}])}</div><div class="dx-pane"><h3>현대차 · 005380</h3>${dxCells([{k:"관측 지갑",v:"0"},{k:"롱/숏",v:"$0 / $0"},{k:"순명목",v:"$0"},{k:"최근 6h 체결",v:"0",s:"관측 없음"}])}</div></div>
      <div class="dx-2"><div class="dx-pane"><h3>최근 6시간 체결 · 등록 종목만</h3>${dxTable(["종목","체결","순매수","현재 순명목","읽기"],[[{t:"삼성전자"},{t:"45건"},{t:"+$79k",d:1},{t:"+$0.66m",d:1},{t:"순롱 강화"}],[{t:"SK하이닉스"},{t:"377건"},{t:"−$387k",d:-1},{t:"−$1.40m",d:-1},{t:"순숏 유지"}],[{t:"현대차"},{t:"0건"},{t:"$0"},{t:"$0"},{t:"신호 없음"}]])}<p class="dx-prose">공개 API 실조회 예시. 다음 스냅샷부터 순명목 직전 대비도 함께 계산합니다.</p></div><div class="dx-pane"><h3>원주 데이터와 교차확인</h3>${dxTable(["종목","파생 고래","외인 현물","기관","판정"],[[{t:"SK하이닉스"},{t:"순숏",d:-1},{t:"−620억",d:-1},{t:"+180억",d:1},{t:"약세 우세"}],[{t:"삼성전자"},{t:"순롱",d:1},{t:"+410억",d:1},{t:"+90억",d:1},{t:"동행"}],[{t:"현대차"},{t:"없음"},{t:"+120억",d:1},{t:"−40억",d:-1},{t:"파생 신호 없음"}]])}<div class="dx-callout"><b>읽는 법</b><span>파생 고래와 외국인 원주 현물이 같은 방향일 때만 합의로 올립니다. 한쪽만 움직이면 선행 가능성과 헤지를 구분할 때까지 관찰입니다.</span></div></div></div>
      <div class="dx-2"><div class="dx-pane"><h3>실제 주식 큰손 · 별도 레이어</h3><ul class="dx-checks"><li><b>DART 5%</b><span>대량보유 신규·증감·보유 목적 변경</span></li><li><b>국민연금</b><span>5% 공시와 분기 보유 변화</span></li><li><b>내부자</b><span>임원·주요주주 장내 매수/매도</span></li><li><b>미국 13F</b><span>분기 기관 보유 변화 · 최대 45일 지연</span></li></ul></div><div class="dx-pane"><h3>표시 금지</h3><div class="dx-alerts"><div><b>BTC·ETH 포지션</b><span>코인 브리핑 고래 탭에서만 표시</span></div><div><b>파생 = 원주 매수</b><span>소유권·배당·의결권이 없는 별도 상품</span></div><div><b>미매핑 종목 추정</b><span>연결 시장이 없으면 정직하게 미지원</span></div></div></div></div>${basis}</div>`;
    if (lens === "whales") return `<div class="dx" aria-label="코인 고래 시안">${dxCap("잔고 순위가 아니라 포지션 변화·지속성·위험")}${briefHubNav(dsys)}
      <section class="dx-brief-hero"><div><span class="dx-eyebrow">Hyperliquid 공개 모집단 · 85지갑 · 15분 스냅샷</span><h2>대형 고래는 BTC 롱을 늘렸지만, <em>지속 성과군은 ETH 위험을 줄였습니다.</em></h2><p>전체 순롱만 보면 강세지만 코호트 간 합의가 없습니다. 신규 롱의 61%가 BTC 한 종목에 몰려 복사보다 집중도 위험을 먼저 봅니다.</p></div><div class="dx-verdict-card"><b>외부 포지션 합의</b><strong class="up">+0.28 약한 롱</strong><span>합의 2/4 · 집중도 높음</span></div></section>
      <div class="dx-3"><div class="dx-pane"><h3>모집단</h3>${dxCells([{k:"대형 고래",v:"42"},{k:"지속 성과",v:"27"},{k:"활성 Vault",v:"16"},{k:"관측 성공",v:"82/85"}])}</div><div class="dx-pane"><h3>24시간 변화</h3>${dxCells([{k:"순명목",v:"+$18.4m",s:"롱 증가"},{k:"총 레버리지",v:"1.7×",s:"+0.2×"},{k:"집중도",v:"61%",s:"BTC"}])}</div><div class="dx-pane"><h3>품질</h3>${dxCells([{k:"중앙 계정가",v:"$1.8m"},{k:"30일 활성",v:"76%"},{k:"중복 제거",v:"11"}])}</div></div>
      <div class="dx-2"><div class="dx-pane"><h3>자산별 포지션 변화</h3>${dxTable(["자산","지갑","롱","숏","24h 순변화","코호트 합의"],[[{t:"BTC"},{t:"48"},{t:"$92m"},{t:"$41m"},{t:"+$21.2m",d:1},{t:"3/4"}],[{t:"ETH"},{t:"36"},{t:"$38m"},{t:"$35m"},{t:"−$7.8m",d:-1},{t:"1/4"}],[{t:"SOL"},{t:"22"},{t:"$19m"},{t:"$11m"},{t:"+$3.1m",d:1},{t:"2/4"}],[{t:"xyz:SKHX"},{t:"7"},{t:"$4.2m"},{t:"$1.8m"},{t:"+$0.9m",d:1},{t:"참고"}]])}</div><div class="dx-pane"><h3>행동 경보</h3><div class="dx-alerts"><div><b>신규 대형 포지션</b><span>0x71…9A · BTC +$8.4m · 4.1× · 청산거리 17%</span></div><div><b>승자 감축</b><span>30일 PnL 상위군 ETH 롱 23% 축소</span></div><div><b>코호트 불일치</b><span>고래 롱 증가 vs Vault delta 중립</span></div><div><b>복사 불가</b><span>5분 내 진입·청산 반복 계정 9개 제외</span></div></div></div></div>
      <div class="dx-2"><div class="dx-pane"><h3>관찰할 지갑 · 실명 확정 아님</h3>${dxTable(["주소/별칭","코호트","계정가","30일 PnL","현재 위험","변화"],[[{t:"0x71…9A"},{t:"고래"},{t:"$12.4m"},{t:"+$2.1m",d:1},{t:"BTC 4.1×"},{t:"확대"}],[{t:"Vault Alpha"},{t:"Vault"},{t:"$8.7m"},{t:"+$0.8m",d:1},{t:"delta 중립"},{t:"유지"}],[{t:"0x2F…B1"},{t:"지속 성과"},{t:"$3.2m"},{t:"+$0.6m",d:1},{t:"ETH short"},{t:"신규"}]])}</div><div class="dx-pane"><h3>판정이 바뀌는 조건</h3><ul class="dx-checks"><li><b>강세 강화</b><span>지속 성과군도 BTC 순롱 +$10m 이상 합류</span></li><li><b>중립 복귀</b><span>신규 롱 절반 이상 6시간 내 청산</span></li><li><b>약세 전환</b><span>BTC $95k 이탈과 함께 상위군 순숏</span></li><li><b>데이터 무효</b><span>관측 성공률 80% 미만 또는 스냅샷 30분 초과</span></li></ul></div></div>${basis}</div>`;
    if (lens === "flow") return `<div class="dx" aria-label="흐름 시안">${dxCap("시장별 표를 인과 사슬과 불일치로 압축")}${briefHubNav(dsys)}
      <section class="dx-brief-hero"><div><span class="dx-eyebrow">크로스마켓 · 장중</span><h2>금리는 우호적이지만 국장 현물 자금은 아직 확인되지 않았습니다.</h2><p>CPI 하회로 미국 성장주와 BTC가 올랐고 야간 반도체 프록시도 강합니다. 그러나 외국인 현물은 3일 연속 순매도라 국장 추격의 근거는 부족합니다.</p></div><div class="dx-verdict-card"><b>흐름 온도</b><strong>+0.36</strong><span>가격 4/5 · 자금 2/5</span></div></section>
      <div class="dx-flow-chain"><div><b>CPI 하회</b><span>Core −0.1%p</span></div><i>→</i><div><b>2Y·DXY 하락</b><span>−6bp · −0.3%</span></div><i>→</i><div><b>NQ·BTC 상승</b><span>+0.8% · +1.1%</span></div><i>→</i><div class="warn"><b>KR 전달 미확인</b><span>외인 현물 −1,840억</span></div></div>
      <div class="dx-3"><div class="dx-pane"><h3>가격 흐름</h3>${dxTable(["축","현재","1일","5일"],[[{t:"KOSPI"},{t:"2,641"},{t:"−0.84%",d:-.84},{t:"−1.4%",d:-1.4}],[{t:"NQ"},{t:"20,340"},{t:"+0.8%",d:.8},{t:"+2.1%",d:2.1}],[{t:"BTC"},{t:"97,240"},{t:"+1.1%",d:1.1},{t:"+3.8%",d:3.8}]])}</div><div class="dx-pane"><h3>자금 흐름</h3>${dxTable(["주체","당일","연속","누적"],[[{t:"외국인 현물"},{t:"−1,840억",d:-1},{t:"3일 매도"},{t:"−6,210억"}],[{t:"외국인 선물"},{t:"+2,410억",d:1},{t:"전환"},{t:"+1,180억"}],[{t:"기관"},{t:"+420억",d:1},{t:"2일 매수"},{t:"+730억"}]])}</div><div class="dx-pane"><h3>파생·고래</h3>${dxTable(["축","현재","변화"],[[{t:"BTC OI"},{t:"$31.2b"},{t:"+1.4%",d:1.4}],[{t:"펀딩"},{t:"0.008%"},{t:"정상"}],[{t:"고래 순명목"},{t:"+$18m"},{t:"롱 증가",d:1}],[{t:"청산"},{t:"조용"},{t:"과열 아님"}]])}</div></div>
      <div class="dx-2"><div class="dx-pane"><h3>섹터 회전 · 돈이 실제로 간 곳</h3>${dxTable(["섹터","가격","외인","기관","미국 연결","판정"],[[{t:"반도체"},{t:"−1.42%",d:-1.42},{t:"−980억",d:-1},{t:"+210억",d:1},{t:"SOX +1.3%"},{t:"익일 확인"}],[{t:"자동차"},{t:"+0.31%",d:.31},{t:"+330억",d:1},{t:"+120억",d:1},{t:"원달러"},{t:"동행"}],[{t:"인터넷"},{t:"+2.14%",d:2.14},{t:"+170억",d:1},{t:"+80억",d:1},{t:"금리 하락"},{t:"강함"}],[{t:"2차전지"},{t:"−0.84%",d:-.84},{t:"−420억",d:-1},{t:"−90억",d:-1},{t:"리튬 약세"},{t:"불일치"}]])}</div><div class="dx-pane"><h3>오늘의 불일치 3개</h3><div class="dx-alerts"><div><b>미국 반도체 ↑ / KR 반도체 ↓</b><span>시간차 기회일 수 있으나 외인 현물 확인 전 미확정</span></div><div><b>지수선물 매수 / 현물 매도</b><span>헤지 청산인지 방향 전환인지 다음 세션 확인</span></div><div><b>BTC 가격 ↑ / ETH 고래 위험 ↓</b><span>시장 전체 위험선호보다 BTC 선택적 강세 가능</span></div></div><h3 style="margin-top:1rem">행동 가능한 다음 확인</h3><p class="dx-prose">내일 09:05 외국인 선물 유지 → 09:30 현물 전환 → 반도체 시장폭 60% 이상 순서가 맞아야 ‘미국발 흐름 전달’로 승격합니다.</p></div></div>${basis}</div>`;
    return "";
  }

  function stockBrief() {
    const lens = (route && route.tab) || "today";
    if (lens !== "today") return briefingLensMock("stocks", lens);
    return `<div class="dx" aria-label="주식 브리핑 시안">
      ${dxCap("국장 본문 + 미국 레인 · 미장 탭 흡수")}
      ${briefHubNav("stocks")}
      <div class="dx-top">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;align-items:center">
          ${dxBtns([{ t: "장전" }, { t: "장중", on: 1 }, { t: "장마감" }])}
          <div class="dx-meta">서울 15:12 정규 · 뉴욕 02:12 전장 · 야간 숨김</div>
        </div>
        ${dxIdx([
          { k: "KOSPI", v: "2,641.20", d: -0.84 },
          { k: "KOSDAQ", v: "748.12", d: -1.21 },
          { k: "USD/KRW", v: "1,392.4", d: 0.22 },
          { k: "SPY", v: "562.10", d: 0.41 },
          { k: "QQQ", v: "492.80", d: 0.67 },
          { k: "NQ", v: "20,340", d: 0.55 },
        ])}
      </div>
      <p class="dx-view">외국인 순매도 3일째. 반도체가 지수 낙폭의 절반. 장중 ORB는 열리지 않음.<i>HOUSE · 위험회피</i></p>
      <div class="dx-3">
        <div class="dx-pane">
          <h3>섹터</h3>
          ${dxHeat([
            { n: "반도체", w: 32, d: -1.42 },
            { n: "2차전지", w: 18, d: -0.84 },
            { n: "자동차", w: 12, d: 0.31 },
            { n: "바이오", w: 10, d: -1.18 },
            { n: "금융", w: 9, d: 0.12 },
            { n: "인터넷", w: 8, d: 2.14 },
            { n: "화학", w: 6, d: -0.44 },
            { n: "건설", w: 5, d: -1.76 },
          ])}
        </div>
        <div class="dx-pane">
          <h3>수급 당일</h3>
          ${dxFlow([
            { n: "외인", v: -1840 },
            { n: "기관", v: 420 },
            { n: "개인", v: 1310 },
          ])}
          <h3 style="margin-top:0.85rem">퍼널</h3>
          <div class="dx-funnel">유니버스<b>1,842</b> 품질<b>611</b> 스카우트<b>48</b> 랭크<b>6</b></div>
        </div>
        <div class="dx-pane">
          <h3>관심</h3>
          ${dxTable(["종목", "가", "%"], [
            [{ t: "삼성전자" }, { t: "72,400", m: 1 }, { t: "−1.23", d: -1.23 }],
            [{ t: "SK하이닉스" }, { t: "178,500", m: 1 }, { t: "−2.08", d: -2.08 }],
            [{ t: "한화오션" }, { t: "82,100", m: 1 }, { t: "+3.40", d: 3.4 }],
            [{ t: "네이버" }, { t: "198,200", m: 1 }, { t: "+1.12", d: 1.12 }],
          ])}
          <h3 style="margin-top:0.85rem">실적·촉매</h3>
          <div class="dx-cal">
            <div><span>삼성전자</span><span class="when">08-21 잠정</span></div>
            <div><span>현대차</span><span class="when">08-22 컨콜</span></div>
            <div><span>FOMC 의사록</span><span class="when">08-21 03:00</span></div>
          </div>
        </div>
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          <h3>오늘 후보 · 행 클릭=분석</h3>
          ${dxTable(["코드", "이름", "적합", "전략", "자리", "거리", ""], [
            [{ t: "000660", m: 1 }, { t: "SK하이닉스" }, { t: "0.81", m: 1 }, { t: "VCP" }, { t: "지지 176.2k" }, { t: "−1.3%", d: -1.3 }, { t: "♥" }],
            [{ t: "042660", m: 1 }, { t: "한화오션" }, { t: "0.77", m: 1 }, { t: "돌파" }, { t: "저항 83.4k" }, { t: "+1.6%", d: 1.6 }, { t: "♥" }],
            [{ t: "035420", m: 1 }, { t: "네이버" }, { t: "0.71", m: 1 }, { t: "눌림" }, { t: "20일선" }, { t: "−0.4%", d: -0.4 }, { t: "♥" }],
            [{ t: "005930", m: 1 }, { t: "삼성전자" }, { t: "0.68", m: 1 }, { t: "템플릿" }, { t: "POC 73.1k" }, { t: "+1.0%", d: 1.0 }, { t: "♥" }],
            [{ t: "068270", m: 1 }, { t: "셀트리온" }, { t: "0.64", m: 1 }, { t: "컵핸들" }, { t: "손잡이" }, { t: "−0.8%", d: -0.8 }, { t: "♥" }],
            [{ t: "373220", m: 1 }, { t: "LG에너지" }, { t: "0.61", m: 1 }, { t: "수급" }, { t: "외인 +" }, { t: "−2.1%", d: -2.1 }, { t: "♥" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>매크로</h3>
          ${dxSpark([
            { n: "기준금리", pts: [3.5, 3.5, 3.5, 3.25, 3.25, 3.0, 2.75], v: "2.75%", d: -0.25 },
            { n: "원달러", pts: [1320, 1340, 1388, 1370, 1395, 1382, 1392], v: "1,392", d: 0.22 },
            { n: "CPI", pts: [3.1, 2.8, 2.6, 2.4, 2.3, 2.2, 2.1], v: "2.1%", d: -0.1 },
            { n: "M2", pts: [58, 59, 59.4, 60, 60.2, 60.8, 61.1], v: "+4.2% y", d: 0.2 },
            { n: "선행", pts: [98.2, 98.8, 99.1, 99.4, 99.0, 99.6, 99.8], v: "99.8", d: 0.2 },
            { n: "BSI", pts: [68, 70, 69, 72, 71, 74, 73], v: "73", d: -1 },
          ])}
        </div>
      </div>
      <div class="dx-uslane">
        <div class="dx-2">
          <div class="dx-pane">
            <h3>미국 레인 · 실행 권한 NONE</h3>
            <div class="dx-meta" style="margin-bottom:0.4rem">주말이면 이 칸이 국장보다 앞. 스캔·관심·자동의 US 탭과 같은 파일.</div>
            ${dxTable(["티커", "적합", "전략", "거리", ""], [
              [{ t: "NVDA" }, { t: "0.74", m: 1 }, { t: "VCP" }, { t: "−0.6%", d: -0.6 }, { t: "♥" }],
              [{ t: "AVGO" }, { t: "0.69", m: 1 }, { t: "눌림" }, { t: "+0.4%", d: 0.4 }, { t: "♥" }],
              [{ t: "META" }, { t: "0.61", m: 1 }, { t: "템플릿" }, { t: "−1.1%", d: -1.1 }, { t: "♥" }],
            ])}
          </div>
          <div class="dx-pane">
            <h3>미국 관심 · shadow</h3>
            ${dxTable(["종목", "출처", "가"], [
              [{ t: "NVDA" }, { t: "자동 승격" }, { t: "184.2", d: 0.4 }],
              [{ t: "AAPL" }, { t: "직접" }, { t: "228.1", d: -0.2 }],
            ])}
            <div class="dx-meta" style="margin-top:0.45rem">USD 목표 2 · shadow 보유 0 · 봇 기동 버튼 없음</div>
            ${dxBtns([{ t: "스캔에서 US", ghost: 1 }, { t: "관심 US 필터", ghost: 1 }, { t: "자동매매 US", ghost: 1 }])}
          </div>
        </div>
      </div>
      <details class="dx-fold" open>
        <summary>외부 포지션 프록시 · 연구 전용 · Hyperliquid HIP-3 ≠ 원주</summary>
        <div class="dx-2">
          <div class="dx-pane">
            <h3>방금 달라진 곳 · 변화 있을 때만</h3>
            ${dxTable(["자산", "어제→오늘", "사람", "돈", "n"], [
              [{ t: "AAPL proxy" }, { t: "롱→숏", d: -1 }, { t: "롱 33%" }, { t: "숏 67%" }, { t: "10" }],
              [{ t: "SKHX proxy" }, { t: "−15%p", d: -1 }, { t: "롱 41%" }, { t: "숏 59%" }, { t: "29" }],
              [{ t: "NVDA proxy" }, { t: "유지" }, { t: "롱 69%" }, { t: "롱 99%" }, { t: "16" }],
            ])}
            <div class="dx-meta" style="margin-top:0.35rem">더미 숫자 · 원주 랭크/주문/게이트 미사용 · stale이면 전체 숨김</div>
          </div>
          <div class="dx-pane">
            <h3>가격과 엇갈림 · 사후검증</h3>
            <div class="dx-log">
              <div><time>괴리</time>원주 5기록 ↑ · 공개 지갑 notional 숏</div>
              <div><time>큰손</time>사람 롱 · 돈 숏 차이 47%p</div>
            </div>
            <div class="dx-stat" style="margin-top:0.65rem">
              <span>1일 <b>—</b> n=0</span><span>3일 <b>—</b> n=0</span><span>7일 <b>—</b> n=0</span>
            </div>
            <div class="dx-meta" style="margin-top:0.35rem">Wilson 95% 구간 · 미확정 분리 · 효용 없으면 제거</div>
          </div>
        </div>
      </details>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>시장 수급 연속 · 확정 일별</h3>
          <div class="dx-streak">
            <div><span>외인</span><div class="dx-sdots">${[-1,-1,-1,-1,1,-1,-1,-1,-1,-1].map((s)=>`<i class="${s>0?"up":"dn"}"></i>`).join("")}</div><b class="dn">순매도 4일</b></div>
            <div><span>기관</span><div class="dx-sdots">${[1,1,-1,1,1,1,1,1,1,1].map((s)=>`<i class="${s>0?"up":"dn"}"></i>`).join("")}</div><b class="up">순매수 3일</b></div>
          </div>
          <div class="dx-meta" style="margin-top:0.4rem">FHPTJ04040000 · 종목 연속은 분석 수급 탭</div>
        </div>
        <div class="dx-pane">
          <h3>수출 · 관세청 순별</h3>
          ${dxTable(["항목", "억$", "YoY"], [
            [{ t: "반도체" }, { t: "62.4" }, { t: "+28.1%", d: 28.1 }],
            [{ t: "자동차" }, { t: "41.2" }, { t: "+4.6%", d: 4.6 }],
            [{ t: "석유제품" }, { t: "18.8" }, { t: "−9.2%", d: -9.2 }],
          ])}
          <div class="dx-meta" style="margin-top:0.35rem">01~20일 누적 · 잠정치 · 공표 11/21/1일</div>
        </div>
      </div>
      <div class="dx-pane" style="border-top:1px solid var(--line)">
        <div class="dx-meta">코어스크린 상위 어긋남 0 · 스캔 6과 포트 코어 일치</div>
      </div>
      <details class="dx-fold">
        <summary>야간 · 정규 종료 후에만 앞. 지금은 장중이라 접힘</summary>
        <div class="dx-pane">
          ${dxIdx([
            { k: "NK225", v: "38,420", d: 0.22 },
            { k: "HSI", v: "17,210", d: -0.41 },
            { k: "BTC", v: "97,240", d: 1.24 },
            { k: "005930 GDR", v: "48.2", d: -0.8 },
          ])}
          <div class="dx-meta">분모 = 로컬 정규 종가. 장중에 켜면 정규를 가림.</div>
        </div>
      </details>
      <details class="dx-fold">
        <summary>벤치 레이스 · 접힘 · 브리핑 첫 시선 아님</summary>
        <div class="dx-pane">
          ${dxSpark([
            { n: "봇", pts: [100, 101, 100.4, 102, 101.8, 103.1, 102.6], v: "102.6", d: 2.6 },
            { n: "BRK-B", pts: [100, 100.4, 101, 101.2, 101.8, 102.1, 102.4], v: "102.4", d: 2.4 },
            { n: "ARKK", pts: [100, 98.2, 99.1, 97.4, 98.8, 99.6, 98.9], v: "98.9", d: -1.1 },
            { n: "KOSPI", pts: [100, 99.4, 99.1, 98.6, 98.8, 99.0, 99.2], v: "99.2", d: -0.8 },
          ])}
          <div class="dx-meta">시작점 100 · 365일 · Yahoo+로컬 지수</div>
        </div>
      </details>
    </div>`;
  }

  function stockScan() {
    return `<div class="dx" aria-label="주식 스캔 시안">
      ${dxCap("KR/US 탭이 미장 탭을 대체")}
      <div class="dx-top">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.45rem;align-items:center">
          ${dxBtns([{ t: "국장 KR", on: 1 }, { t: "미장 US · 실행 NONE" }])}
          <div class="dx-funnel">유니버스<b>1,842</b> 시총·대금<b>904</b> 품질<b>611</b> 스카우트<b>48</b> 랭크<b>12</b></div>
        </div>
        <div class="dx-meta">하트 = /api/watchlist/add 마커. 국장 후보 ≠ 관심. US는 /api/us/scan.</div>
        <div class="dx-meta" style="margin-top:0.25rem">코어스크린 배너 없음 — 포트 코어와 스캔 상위가 어긋날 때만 한 줄.</div>
      </div>
      <div class="dx-pane">
        ${dxTable(["적합", "코드", "이름", "스캔", "진입", "지지", "저항", "매물", "거리", "외인5", ""], [
          [{ t: "0.81", m: 1 }, { t: "000660", m: 1 }, { t: "SK하이닉스" }, { t: "VCP" }, { t: "돌파대기" }, { t: "176.2k", m: 1 }, { t: "184.0k", m: 1 }, { t: "POC 178" }, { t: "−1.3%", d: -1.3 }, { t: "−612억", d: -1 }, { t: "♥" }],
          [{ t: "0.77", m: 1 }, { t: "042660", m: 1 }, { t: "한화오션" }, { t: "돌파" }, { t: "확인봉" }, { t: "78.4k", m: 1 }, { t: "83.4k", m: 1 }, { t: "VAH 82" }, { t: "+1.6%", d: 1.6 }, { t: "+88억", d: 1 }, { t: "♥" }],
          [{ t: "0.71", m: 1 }, { t: "035420", m: 1 }, { t: "네이버" }, { t: "눌림" }, { t: "20일선" }, { t: "192.5k", m: 1 }, { t: "206.0k", m: 1 }, { t: "VAL 196" }, { t: "−0.4%", d: -0.4 }, { t: "+41억", d: 1 }, { t: "♥" }],
          [{ t: "0.68", m: 1 }, { t: "005930", m: 1 }, { t: "삼성전자" }, { t: "템플릿" }, { t: "대기" }, { t: "71.1k", m: 1 }, { t: "75.4k", m: 1 }, { t: "POC 73.1" }, { t: "+1.0%", d: 1.0 }, { t: "−920억", d: -1 }, { t: "♥" }],
          [{ t: "0.64", m: 1 }, { t: "068270", m: 1 }, { t: "셀트리온" }, { t: "컵핸들" }, { t: "손잡이" }, { t: "168.0k", m: 1 }, { t: "181.5k", m: 1 }, { t: "주봉" }, { t: "−0.8%", d: -0.8 }, { t: "−22억", d: -1 }, { t: "♥" }],
          [{ t: "0.61", m: 1 }, { t: "373220", m: 1 }, { t: "LG에너지" }, { t: "수급" }, { t: "관찰" }, { t: "348k", m: 1 }, { t: "372k", m: 1 }, { t: "52주" }, { t: "−2.1%", d: -2.1 }, { t: "+15억", d: 1 }, { t: "♥" }],
          [{ t: "0.58", m: 1 }, { t: "207940", m: 1 }, { t: "삼성바이오로직스" }, { t: "삼각" }, { t: "대기" }, { t: "982k", m: 1 }, { t: "1.04M", m: 1 }, { t: "VA" }, { t: "−0.6%", d: -0.6 }, { t: "+9억", d: 1 }, { t: "♥" }],
          [{ t: "0.55", m: 1 }, { t: "012450", m: 1 }, { t: "한화에어로" }, { t: "플래그" }, { t: "리테스트" }, { t: "812k", m: 1 }, { t: "868k", m: 1 }, { t: "주봉" }, { t: "+0.9%", d: 0.9 }, { t: "+54억", d: 1 }, { t: "♥" }],
        ])}
      </div>
    </div>`;
  }

  function stockWatch() {
    return `<div class="dx" aria-label="주식 관심 시안">
      ${dxCap("시장 필터 + 가설/행동 셀렉트 · 실구현")}
      <div class="dx-top">
        ${dxBtns([{ t: "시장 전체" }, { t: "KR", on: 1 }, { t: "US" }])}
        ${dxBtns([{ t: "출처 전체", on: 1 }, { t: "자동 승격" }, { t: "직접" }])}
        ${dxBtns([{ t: "코어·유망" }, { t: "좋은 자리 대기", on: 1 }, { t: "분류 없음" }])}
      </div>
      <div class="dx-split">
        <div class="dx-pane">
          <h3>관심 원장 · 행 클릭=분석</h3>
          ${dxTable(["종목", "가설", "행동", "출처", "가", ""], [
            { on: 1, cells: [{ t: "삼성전자 KR" }, { t: "코어·유망 ▾" }, { t: "지지 대기 ▾" }, { t: "직접" }, { t: "72,400", d: -1.23 }, { t: "×" }] },
            { cells: [{ t: "SK하이닉스 KR" }, { t: "좋은 자리 ▾" }, { t: "돌파 감시 ▾" }, { t: "자동" }, { t: "178,500", d: -2.08 }, { t: "×" }] },
            { cells: [{ t: "한화오션 KR" }, { t: "코어·유망 ▾" }, { t: "보유 ▾" }, { t: "직접" }, { t: "82,100", d: 3.4 }, { t: "×" }] },
            { cells: [{ t: "NVDA US" }, { t: "좋은 자리 ▾" }, { t: "관찰 ▾" }, { t: "자동" }, { t: "184.2", d: 0.4 }, { t: "×" }] },
            { cells: [{ t: "셀트리온 KR" }, { t: "분류 없음 ▾" }, { t: "무효 감시 ▾" }, { t: "자동" }, { t: "172,800", d: -0.8 }, { t: "×" }] },
          ])}
          <div class="dx-meta" style="margin-top:0.4rem">셀렉트=classify/action 마커. ×=remove. 주문 주입 없음.</div>
        </div>
        <div class="dx-pane">
          <div class="dx-quote">
            <span class="nm">삼성전자 005930</span>
            <span class="px dn">72,400</span>
            <span class="chg dn">−1.23%</span>
          </div>
          <div class="dx-meta">거래량 18.2M · 외인 −420억 · 기관 +80억 · KOSPI</div>
          ${dxBtns([{ t: "♥ 관심 유지", on: 1 }, { t: "편입 계획", gold: 1 }, { t: "분석 열기" }])}
          ${dxChart({
            aria: "삼성전자 일봉 예시",
            pts: [120, 118, 114, 116, 112, 108, 110, 104, 102, 98, 100, 96],
            levels: [
              { y: 88, t: "저항 75.4k", c: "oklch(0.68 0.11 25)" },
              { y: 128, t: "지지 71.1k", c: "oklch(0.68 0.09 250)" },
              { y: 108, t: "POC 73.1k", c: "oklch(0.6 0.04 38)", dash: 1, soft: 1 },
            ],
            note: "일봉 · 판단 시리즈=완료봉 · 당일 표시만 부분봉",
          })}
          <div class="dx-book" style="margin-top:0.55rem">
            <div><span class="p">75,400</span><span>저항 · 52주 근처</span><span class="dn">+4.1%</span></div>
            <div><span class="p">73,100</span><span>POC</span><span class="up">+1.0%</span></div>
            <div><span class="p">71,100</span><span>지지 · 시나리오 SL</span><span class="dn">−1.8%</span></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  const ANL_TABS = [
    { id: "sum", name: "요약" },
    { id: "flow", name: "수급" },
    { id: "cons", name: "컨센서스" },
    { id: "biz", name: "사업" },
    { id: "fin", name: "재무" },
    { id: "disc", name: "공시" },
    { id: "px", name: "가격" },
    { id: "ev", name: "품질" },
  ];

  function anlTabBody(id) {
    if (id === "sum") {
      return `<div class="dx-2">
        <div class="dx-pane" style="padding-left:0">
          <div class="dx-kvs">
            <div><span>섹터 / 업종</span><span>반도체 · 메모리</span></div>
            <div><span>시가총액</span><span>130조 · 산업 2위 / 18</span></div>
            <div><span>PER (실적)</span><span>8.4x</span></div>
            <div><span>PBR (KIS)</span><span>1.6x · BPS 111,200</span></div>
            <div><span>Piotroski</span><span>7 / 9</span></div>
            <div><span>목표가 컨센서스</span><span>230,000 · +28.9% · 18개사</span></div>
            <div><span>EPS</span><span>21,180</span></div>
            <div><span>RSI14 / ATR14</span><span>42.1 / 5,540</span></div>
            <div><span>52주 고·저</span><span>296,500 / 124,800</span></div>
            <div><span>전고점 대비</span><span class="dn">−39.8% · 고점 296.5k (25.01)</span></div>
            <div><span>우선주 괴리</span><span>000660K 162,400 · −9.0% 할인</span></div>
          </div>
          <div class="dx-meta" style="margin-top:0.55rem">스캔 시점 · VCP · 돌파대기 · 적합 0.81 · KOSPI</div>
        </div>
        <div class="dx-pane">
          <h3>장기 편입 스크린</h3>
          <div class="dx-meta" style="margin-bottom:0.35rem">복합 72 · 4위 / 611 · 산업내 percentile</div>
          ${dxPctl([
            { n: "가치", p: 81, v: "가중 0.30" },
            { n: "질", p: 74, v: "0.28" },
            { n: "성장", p: 68, v: "0.22" },
            { n: "모멘텀", p: 41, v: "0.20" },
          ])}
          <div class="dx-meta" style="margin-top:0.45rem">2층 DART TTM · 3위 / 48 · 1층과 섞어 읽지 않음</div>
        </div>
      </div>
      <p class="dx-view" style="border-top:1px solid var(--line);margin-top:0.55rem">HBM3E 공급이 매출의 축. 전년 적자에서 영업이익률이 돌아왔다. 설비투자 확대가 현금 소진의 주원인이다.<i>사업 서술 앞 2문장</i></p>
      <div class="dx-chips">
        <span class="dx-chip dn">위험 1</span>
        <span class="dx-chip">실적 2</span>
        <span class="dx-chip up">촉매 1</span>
        <span class="dx-chip">지분 1</span>
        <span class="dx-chip">루틴 8 숨김</span>
      </div>
      <div class="dx-meta" style="margin-top:0.4rem">공시 90일 13건 · 루틴은 공시 탭. 커뮤니티 없음.</div>`;
    }
    if (id === "flow") {
      const dots = (seq) => seq.map((s) => `<i class="${s > 0 ? "up" : (s < 0 ? "dn" : "z")}"></i>`).join("");
      return `<p class="dx-view">기관 단독 매집 6일. 연기금이 축이다. 외인은 4일 반대로 판다. 동반은 깨져 있다.<i>연속 = 확정 일별 부호</i></p>
      <div class="dx-streak" aria-label="연속 순매수·순매도">
        <div><span>외인</span><div class="dx-sdots">${dots([-1, -1, 1, -1, -1, -1, -1, 1, -1, -1])}</div><b class="dn">순매도 4일 · −1,842억</b></div>
        <div><span>기관</span><div class="dx-sdots">${dots([1, -1, 1, 1, 1, 1, 1, 1, 1, 1])}</div><b class="up">순매수 6일 · +890억</b></div>
        <div><span>개인</span><div class="dx-sdots">${dots([-1, 1, -1, -1, -1, -1, -1, -1, 1, -1])}</div><b class="dn">순매도 6일 · −1,120억</b></div>
        <div><span>연기금</span><div class="dx-sdots">${dots([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])}</div><b class="up">순매수 8일 · +1,240억</b></div>
      </div>
      <div class="dx-chips" style="margin:0.45rem 0 0.65rem">
        <span class="dx-chip up">기관 단독 6일</span>
        <span class="dx-chip up">연기금 8일</span>
        <span class="dx-chip dn">외인 반대 4일</span>
        <span class="dx-chip">동반 0일</span>
      </div>
      <div class="dx-2">
        <div class="dx-pane" style="padding-left:0">
          <h3>당일 순매수 · 확정 일별</h3>
          ${dxFlow([
            { n: "외인", v: -612 },
            { n: "기관", v: 140 },
            { n: "개인", v: 470 },
          ])}
          <div class="dx-meta" style="margin-top:0.4rem">KIS FHPTJ04160001 · 백만원→원 · 기준 08-18</div>
        </div>
        <div class="dx-pane">
          <h3>창</h3>
          ${dxSpark([
            { n: "외인5", pts: [40, 10, -80, -200, -400, -520, -612], v: "−612억", d: -1 },
            { n: "공매", pts: [2.1, 2.0, 2.2, 2.4, 2.3, 2.5, 2.6], v: "2.6%", d: 0.1 },
            { n: "신용", pts: [4.2, 4.1, 4.0, 3.9, 3.8, 3.8, 3.7], v: "3.7%", d: -0.1 },
          ])}
        </div>
      </div>
      <h3 style="margin-top:0.75rem">최근 10거래일 · 연속을 눈으로 확인</h3>
      ${dxTable(["일자", "외인", "기관", "개인"], [
        [{ t: "08-18" }, { t: "−612", d: -1 }, { t: "+140", d: 1 }, { t: "+470", d: 1 }],
        [{ t: "08-14" }, { t: "−380", d: -1 }, { t: "+210", d: 1 }, { t: "+168", d: 1 }],
        [{ t: "08-13" }, { t: "−220", d: -1 }, { t: "+95", d: 1 }, { t: "+128", d: 1 }],
        [{ t: "08-12" }, { t: "−88", d: -1 }, { t: "+160", d: 1 }, { t: "−70", d: -1 }],
        [{ t: "08-11" }, { t: "+40", d: 1 }, { t: "+185", d: 1 }, { t: "−228", d: -1 }],
        [{ t: "08-08" }, { t: "−190", d: -1 }, { t: "+100", d: 1 }, { t: "+88", d: 1 }],
        [{ t: "08-07" }, { t: "−312", d: -1 }, { t: "−42", d: -1 }, { t: "+350", d: 1 }],
        [{ t: "08-06" }, { t: "+55", d: 1 }, { t: "+78", d: 1 }, { t: "−130", d: -1 }],
        [{ t: "08-05" }, { t: "−90", d: -1 }, { t: "−18", d: -1 }, { t: "+110", d: 1 }],
        [{ t: "08-04" }, { t: "−45", d: -1 }, { t: "+62", d: 1 }, { t: "−16", d: -1 }],
      ])}
      <h3 style="margin-top:0.75rem">기관 분해 · 방향이 갈리면 성격이 다름</h3>
      ${dxFlow([
        { n: "연기금", v: 220 },
        { n: "투신", v: -96 },
        { n: "보험", v: 31 },
        { n: "기타금융", v: -15 },
      ])}
      <div class="dx-kvs" style="margin-top:0.55rem">
        <div><span>연기금 연속</span><span class="up">순매수 8일 · 조용한 축</span></div>
        <div><span>투신 연속</span><span class="dn">순매도 3일 · 기관 합과 반대</span></div>
        <div><span>공매 잔고</span><span>2.6% · 5d +0.1%p · 급증 아님</span></div>
        <div><span>대차잔고</span><span>4.1% · 공매와 다름</span></div>
      </div>
      <h3 style="margin-top:0.75rem">거래원 · 한 시점 스냅샷</h3>
      ${dxTable(["측", "1위", "외국계", "수량"], [
        [{ t: "매수" }, { t: "MS" }, { t: "Y" }, { t: "+182k", d: 1 }],
        [{ t: "매수" }, { t: "삼성" }, { t: "N" }, { t: "+96k", d: 1 }],
        [{ t: "매도" }, { t: "키움" }, { t: "N" }, { t: "−141k", d: -1 }],
        [{ t: "매도" }, { t: "JPM" }, { t: "Y" }, { t: "−88k", d: -1 }],
      ])}
      <div class="dx-meta" style="margin-top:0.35rem">FHKST01010600 · 시계열 없음 · 외국계 매수 우위 qualifies. 스캔 enrich와 같은 스냅샷.</div>
      <h3 style="margin-top:0.75rem">신용잔고 · T+2</h3>
      ${dxTable(["일자", "융자(주)", "잔고율", "공여율"], [
        [{ t: "08-18" }, { t: "4.12M" }, { t: "3.7%" }, { t: "1.1%" }],
        [{ t: "08-14" }, { t: "4.08M" }, { t: "3.7%" }, { t: "0.9%" }],
        [{ t: "08-13" }, { t: "4.21M" }, { t: "3.8%" }, { t: "1.4%" }],
        [{ t: "08-12" }, { t: "4.18M" }, { t: "3.8%" }, { t: "1.2%" }],
        [{ t: "08-11" }, { t: "4.05M" }, { t: "3.6%" }, { t: "0.8%" }],
      ])}
      <div class="dx-meta" style="margin-top:0.35rem">10일 추이 +1.7% · 급증 아님. 잔고율=재고 · 공여율=유량. 미장 종목별 원장 없음.</div>
      <div class="dx-meta" style="margin-top:0.4rem">연속은 확정 일별 부호만. 당일 잠정은 끊지 않음. 0은 창을 리셋. 점은 왼쪽이 오래됨 · 오른쪽이 어제. 스캐너 SUPPLY_FOREIGN_INST_STREAK와 같은 정의. 미장은 일별 외인/기관 원장 없음.</div>`;
    }
    if (id === "cons") {
      return `${dxCells([
        { k: "평균 목표가", v: "230,000", d: 28.85 },
        { k: "중앙값", v: "228,000", d: 27.73 },
        { k: "최고", v: "280,000", d: 56.86 },
        { k: "최저", v: "190,000", d: 6.44 },
      ])}
      <div class="dx-meta" style="margin-bottom:0.45rem">목표가 18개사 · 최근 180일 · 의견 전체 22개사 · 최신 08-14 · 현재가 178,500 대비</div>
      ${dxTable(["발표일", "증권사", "의견", "목표가", "여력"], [
        [{ t: "08-14" }, { t: "삼성" }, { t: "Buy" }, { t: "250,000", m: 1 }, { t: "+28.6%", d: 28.6 }],
        [{ t: "08-12" }, { t: "미래에셋" }, { t: "Buy" }, { t: "240,000", m: 1 }, { t: "+25.6%", d: 25.6 }],
        [{ t: "08-07" }, { t: "NH" }, { t: "Buy" }, { t: "230,000", m: 1 }, { t: "+22.4%", d: 22.4 }],
        [{ t: "07-29" }, { t: "한국" }, { t: "Hold → Buy" }, { t: "220,000", m: 1 }, { t: "+18.9%", d: 18.9 }],
        [{ t: "07-18" }, { t: "키움" }, { t: "Buy" }, { t: "210,000", m: 1 }, { t: "+15.0%", d: 15.0 }],
        [{ t: "06-20" }, { t: "대신" }, { t: "Hold" }, { t: "190,000", m: 1 }, { t: "+6.1%", d: 6.1 }],
      ])}
      <div class="dx-meta" style="margin-top:0.4rem">여력 = (목표가−발표일 종가)/목표가. 위 4칸과 같은 방향 — 양수·빨강이 목표가까지 남은 거리. KIS 원필드 nday_divergence는 부호가 반대라 화면에서 뒤집는다. PDF와 합산하지 않음.</div>`;
    }
    if (id === "biz") {
      return `<div class="dx-kvs">
        <div><span>대표이사</span><span>곽노정</span></div>
        <div><span>설립</span><span>1983-02-01</span></div>
        <div><span>DART 코드</span><span class="mono">00164779</span></div>
        <div><span>결산월</span><span>12월</span></div>
      </div>
      <p class="dx-prose">DRAM·NAND·HBM을 설계·생산한다. 서버·모바일·그래픽 고객이 매출의 대부분이다. HBM3E가 현재 성장 축이다.</p>
      <p class="dx-prose">전공정은 이천·청주, 후공정은 중국·국내 외주가 섞인다. 설비투자는 업황 정점에서 늘고 하강에서 늦춘다. 고객 집중도가 높아 대형 서버 가이던스에 실적이 묶인다.</p>
      <div class="dx-meta">출처 DART 사업보고서 서술. 화면이 문장을 새로 짓지 않음. 미장은 SEC 10-K Item 1.</div>`;
    }
    if (id === "fin") {
      return `<h3>연간</h3>
      ${dxTable(["", "2022", "2023", "2024"], [
        [{ t: "매출" }, { t: "44.6조" }, { t: "32.8조" }, { t: "66.2조" }],
        [{ t: "영업이익" }, { t: "6.8조" }, { t: "−7.7조" }, { t: "23.5조" }],
        [{ t: "순이익" }, { t: "2.2조" }, { t: "−9.1조" }, { t: "19.8조" }],
        [{ t: "영업현금" }, { t: "14.1조" }, { t: "4.4조" }, { t: "28.6조" }],
        [{ t: "영업이익률" }, { t: "15.2%" }, { t: "−23.5%", d: -1 }, { t: "35.5%", d: 1 }],
        [{ t: "ROA" }, { t: "2.1%" }, { t: "−7.8%", d: -1 }, { t: "12.4%", d: 1 }],
        [{ t: "부채비율" }, { t: "48%" }, { t: "54%" }, { t: "41%" }],
        [{ t: "EPS" }, { t: "3,140", m: 1 }, { t: "−12,480", m: 1 }, { t: "27,210", m: 1 }],
      ])}
      <h3 style="margin-top:0.75rem">분기 · 손익 3개월 · 현금 연초누적 구분</h3>
      ${dxTable(["", "24.3Q", "24.4Q", "25.1Q", "25.2Q"], [
        [{ t: "매출" }, { t: "17.6조" }, { t: "19.8조" }, { t: "17.6조" }, { t: "22.2조" }],
        [{ t: "영업이익" }, { t: "7.0조" }, { t: "8.1조" }, { t: "7.4조" }, { t: "9.2조" }],
        [{ t: "손익 기간" }, { t: "3개월" }, { t: "3개월" }, { t: "3개월" }, { t: "3개월" }],
        [{ t: "매출 YoY" }, { t: "+94%", d: 94 }, { t: "+128%", d: 128 }, { t: "+42%", d: 42 }, { t: "+35%", d: 35 }],
        [{ t: "영업익 QoQ" }, { t: "+8%", d: 8 }, { t: "+16%", d: 16 }, { t: "−9%", d: -9 }, { t: "+24%", d: 24 }],
      ])}
      ${dxSpark([
        { n: "매출", pts: [8.2, 11.1, 16.4, 17.6, 19.8, 17.6, 22.2], v: "22.2조", d: 1 },
        { n: "영업익", pts: [-2.1, 2.9, 5.5, 7.0, 8.1, 7.4, 9.2], v: "9.2조", d: 1 },
      ])}
      <div class="dx-chips" style="margin-top:0.55rem">
        <span class="dx-chip up">✓ 순이익 흑자</span>
        <span class="dx-chip up">✓ 영업현금 +</span>
        <span class="dx-chip up">✓ ROA 개선</span>
        <span class="dx-chip up">✓ 현금>순이익</span>
        <span class="dx-chip up">✓ 레버리지 감소</span>
        <span class="dx-chip">✗ 유동비율</span>
        <span class="dx-chip up">✓ 무증자</span>
        <span class="dx-chip up">✓ 마진 개선</span>
        <span class="dx-chip">✗ 회전율</span>
      </div>
      <div class="dx-meta">Piotroski 7/9 · 2024↔2023. 순현금 18.4조 · 이자보상 42x</div>
      <h3 style="margin-top:0.75rem">동종 · 같은 업종 중분류</h3>
      ${dxTable(["#", "종목", "시총", "E/P", "ROE", "S/P"], [
        { on: 1, cells: [{ t: "2" }, { t: "SK하이닉스" }, { t: "130조" }, { t: "11.9%", d: 1 }, { t: "18.4%" }, { t: "51%" }] },
        { cells: [{ t: "1" }, { t: "삼성전자" }, { t: "412조" }, { t: "6.2%" }, { t: "9.1%" }, { t: "38%" }] },
        { cells: [{ t: "6" }, { t: "한미반도체" }, { t: "18조" }, { t: "3.4%" }, { t: "22.0%" }, { t: "8%" }] },
        { cells: [{ t: "9" }, { t: "리노공업" }, { t: "4.1조" }, { t: "4.8%" }, { t: "16.2%" }, { t: "11%" }] },
      ])}
      <div class="dx-meta" style="margin-top:0.35rem">E/P·ROE는 마스터 연환산 근사. 정본 행만 DART TTM. 모집단 = 시총 있는 동종 18.</div>`;
    }
    if (id === "disc") {
      return `<div class="dx-chips" style="margin-bottom:0.45rem">
        <span class="dx-chip dn">위험 1</span>
        <span class="dx-chip">자본 0</span>
        <span class="dx-chip up">촉매 1</span>
        <span class="dx-chip">실적 2</span>
        <span class="dx-chip">지분 1</span>
        <span class="dx-chip">운영 0</span>
        <span class="dx-chip">루틴 8 숨김</span>
      </div>
      <div class="dx-meta" style="margin-bottom:0.45rem">공시 구성 · 총 13건 · 90일 창 · DART</div>
      <div class="dx-disc">
        <div class="dx-dcard hard"><span class="k">위험</span><b>대규모 설비투자 결정 12.4조</b><span class="when">08-12</span></div>
        <div class="dx-dcard"><span class="k">실적</span><b>2Q 잠정 영업익 9.2조</b><span class="when">07-24</span></div>
        <div class="dx-dcard cat"><span class="k">촉매</span><b>HBM 공급계약 연장</b><span class="when">07-09</span></div>
        <div class="dx-dcard"><span class="k">실적</span><b>1Q 사업보고서</b><span class="when">05-15</span></div>
        <div class="dx-dcard"><span class="k">지분</span><b>국민연금 지분 변동 8.1%→8.4%</b><span class="when">06-03</span></div>
      </div>
      <h3 style="margin-top:0.75rem">내부자 · 임원·주요주주</h3>
      ${dxTable(["일", "보고자", "변동", "보유"], [
        [{ t: "07-02" }, { t: "등기이사 A" }, { t: "−2,000주", d: -1 }, { t: "48,200" }],
        [{ t: "05-21" }, { t: "미등기임원 B" }, { t: "+800주", d: 1 }, { t: "6,400" }],
      ])}
      <h3 style="margin-top:0.75rem">뉴스</h3>
      <div class="dx-cal">
        <div><span>HBM 수요 가이던스 상향</span><span class="when">08-16 연합</span></div>
        <div><span>2Q 컨콜 — 하반기 공급 타이트</span><span class="when">08-15 한경</span></div>
        <div><span>설비투자 일정 재확인</span><span class="when">08-13 매경</span></div>
      </div>
      <div class="dx-meta" style="margin-top:0.45rem">루틴 8건(임원소유·집단현황)은 접힘. 다이제스트 없는 공시에 ‘요약 없음’을 만들지 않음. 미장은 SEC + 13F.</div>`;
    }
    if (id === "px") {
      return `<div class="dx-2">
        <div class="dx-pane" style="padding-left:0">
          <h3>기술 지표 · producer 정본</h3>
          <div class="dx-kvs">
            <div><span>RSI(14)</span><span>42.1</span></div>
            <div><span>ATR(14)</span><span>5,540 · 3.1%</span></div>
            <div><span>이평 5·20·60</span><span>181.2k / 184.8k / 176.4k</span></div>
            <div><span>이평 120·240</span><span>168.0k / 154.2k</span></div>
            <div><span>볼린저(20,2)</span><span>169.4k · 184.8k · 200.2k</span></div>
            <div><span>52주 고·저</span><span>296,500 / 124,800</span></div>
            <div><span>베타 60일</span><span>1.34 · 지수보다 큼</span></div>
            <div><span>실현 변동성</span><span>38% · 고유분 21%</span></div>
          </div>
        </div>
        <div class="dx-pane">
          <h3>섹터·테마 흐름</h3>
          <div class="dx-kvs">
            <div><span>소속 섹터</span><span>반도체 · 42종목</span></div>
            <div><span>섹터 RS</span><span>6위 / 28 · −0.8%p · 선도 아님</span></div>
            <div><span>섹터/시장</span><span class="dn">−1.42% vs 시장 −0.84%</span></div>
          </div>
          <h3 style="margin-top:0.7rem">같은 업종 당일 스캔</h3>
          ${dxTable(["종목", "스캔", "적합"], [
            [{ t: "SK하이닉스" }, { t: "VCP" }, { t: "0.81", m: 1 }],
            [{ t: "한미반도체" }, { t: "돌파" }, { t: "0.66", m: 1 }],
            [{ t: "이수페타시스" }, { t: "수급" }, { t: "0.58", m: 1 }],
          ])}
        </div>
      </div>
      <div class="dx-meta" style="margin-top:0.45rem">지표는 trade.shared.indicators. 섹터 RS는 오늘 스캔 산출물이지 이 분석 revision이 아니다. 수급 숫자는 수급 탭.</div>`;
    }
    if (id === "ev") {
      return `<div class="dx-kvs">
        <div><span>analysis_id</span><span class="mono">ca_000660_20260818_r7</span></div>
        <div><span>revision</span><span>7</span></div>
        <div><span>evidence_set</span><span class="mono">ev_7f2c11</span></div>
        <div><span>PIT cutoff</span><span>2026-08-18 15:30</span></div>
      </div>
      <h3 style="margin-top:0.75rem">섹션 품질</h3>
      ${dxTable(["칸", "상태"], [
        [{ t: "ownership" }, { t: "정상" }],
        [{ t: "investor_flow" }, { t: "정상" }],
        [{ t: "credit_balance" }, { t: "정상" }],
        [{ t: "short" }, { t: "정상" }],
        [{ t: "consensus" }, { t: "정상" }],
        [{ t: "business" }, { t: "정상" }],
        [{ t: "fundamentals" }, { t: "정상" }],
        [{ t: "disclosures" }, { t: "정상" }],
        [{ t: "news" }, { t: "일부" }],
        [{ t: "us_research" }, { t: "미지원" }],
      ])}
      <div class="dx-meta" style="margin-top:0.45rem">미지원 = 국장에 원장 없음. 값을 지어내지 않음. 같은 revision을 자동매매도 읽는다.</div>`;
    }
    return "";
  }

  function stockAnalysis() {
    const allowed = {};
    ANL_TABS.forEach((t) => { allowed[t.id] = 1; });
    const tab = allowed[route.tab] ? route.tab : "sum";
    const tabs = ANL_TABS.map((t) =>
      `<a class="${tab === t.id ? "on" : ""}" href="#/desk/stocks/analysis/${t.id}">${esc(t.name)}</a>`
    ).join("");
    return `<div class="dx" aria-label="주식 종목분석 시안">
      ${dxCap("실버튼 · 하단 8탭을 눌러 내용 전환")}
      <div class="dx-top">
        <div class="dx-quote">
          <span class="nm">SK하이닉스 000660</span>
          <span class="px dn">178,500</span>
          <span class="chg dn">−2.08%</span>
        </div>
        <div class="dx-meta">거래대금 1.12조 · 외인 −612억 · 기관 +140억 · PER 8.4 · PBR 1.6 · RSI14 42 · ATR 3.1%</div>
        ${dxBtns([
          { t: "♥ 관심", on: 1 },
          { t: "◐ 편입 계획", gold: 1 },
          { t: "재분석" },
          { t: "시나리오 평가" },
          { t: "수동 평단" },
        ])}
        ${dxBtns([{ t: "일봉", on: 1 }, { t: "주봉" }, { t: "월봉" }, { t: "1분" }, { t: "5분" }, { t: "15분" }, { t: "4시간", ghost: 1 }])}
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          ${dxChart({
            aria: "SK하이닉스 일봉",
            pts: [130, 128, 122, 118, 120, 112, 108, 104, 110, 102, 98, 94],
            levels: [
              { y: 78, t: "저항 184.0k", c: "oklch(0.68 0.11 25)" },
              { y: 118, t: "진입1 176.2k", c: "oklch(0.78 0.08 80)", dash: 1 },
              { y: 138, t: "손절 171.4k", c: "oklch(0.68 0.09 250)", dash: 1, soft: 1 },
            ],
            note: "구조 진하게 · 시나리오 자리는 점선 · 대기 SL은 실선처럼 읽히지 않게",
          })}
        </div>
        <div class="dx-pane">
          <h3>시나리오 · SUPPORTED</h3>
          <div class="dx-kvs">
            <div><span>플레이북</span><span>VCP 손잡이</span></div>
            <div><span>진입 1 / 2</span><span>176,200 · 174,800</span></div>
            <div><span>손절</span><span>171,400 · −2.7%</span></div>
            <div><span>목표</span><span>192,000 · +8.9%</span></div>
            <div><span>무효</span><span>손잡이 하단 종가 이탈</span></div>
          </div>
          <h3 style="margin-top:0.75rem">레벨</h3>
          <div class="dx-book">
            <div><span class="p">184,000</span><span>주봉 저항</span><span>+3.1%</span></div>
            <div><span class="p">178,200</span><span>POC</span><span>−0.2%</span></div>
            <div><span class="p">176,200</span><span>일 지지</span><span>−1.3%</span></div>
            <div><span class="p">171,400</span><span>시나리오 SL</span><span>−4.0%</span></div>
          </div>
        </div>
      </div>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>관점 · WATCH_ONLY</h3>
          <div class="dx-sleeve">
            <div><span class="k">버핏 · 질/현금</span><b>62</b><em>RESEARCH_WATCH · 현금·ROE</em></div>
            <div><span class="k">ARK · 성장</span><b>71</b><em>RESEARCH_WATCH · HBM 침투</em></div>
            <div><span class="k">버리 · 역발상</span><b>28</b><em>NO_MATCH · 고점 대비 얕음</em></div>
          </div>
          <h3 style="margin-top:0.7rem">기간 점수 · 합산 금지</h3>
          <div class="dx-sleeve">
            <div><span class="k">단타</span><b>18</b><em>BLOCKED · 스프레드</em></div>
            <div><span class="k">스윙</span><b>54</b><em>SCORED · 손잡이</em></div>
            <div><span class="k">중장기</span><b>71</b><em>SCORED · 스크린 4위</em></div>
          </div>
          <div class="dx-meta" style="margin-top:0.35rem">주문 입력 아님. 섀도우로 교정되기 전 연구 사전값.</div>
        </div>
        <div class="dx-pane">
          <h3>시나리오 평가</h3>
          <div class="dx-kvs">
            <div><span>판정</span><span class="up">SUPPORTED</span></div>
            <div><span>근거</span><span>손잡이 유지 · 15m 미사용</span></div>
            <div><span>진입1 거리</span><span>−1.3%</span></div>
            <div><span>평가 시각</span><span>15:02 · rev 7</span></div>
          </div>
          <h3 style="margin-top:0.7rem">증권사 리포트 · 로컬 PDF</h3>
          ${dxTable(["일", "증권사", "의견", "목표가"], [
            [{ t: "08-14" }, { t: "삼성" }, { t: "Buy" }, { t: "250,000", m: 1 }],
            [{ t: "08-07" }, { t: "NH" }, { t: "Buy" }, { t: "230,000", m: 1 }],
          ])}
          <div class="dx-meta" style="margin-top:0.3rem">크롤 0. 워커가 인박스 파싱. KIS 컨센서스와 합산하지 않음.</div>
        </div>
      </div>
      <details class="dx-fold">
        <summary>호가 10줄 · 표시만 · 데스크 발주 0</summary>
        <div class="dx-pane">
          <div class="dx-oba">
            <div class="ask"><span>179,400</span><span>매도</span><span>1,120</span></div>
            <div class="ask"><span>179,200</span><span>매도</span><span>2,440</span></div>
            <div class="ask"><span>179,000</span><span>매도</span><span>3,810</span></div>
            <div class="ask"><span>178,800</span><span>매도</span><span>5,200</span></div>
            <div class="ask"><span>178,600</span><span>매도</span><span>8,140</span></div>
            <div class="now"><span>178,500</span><span>현재</span><span>스프레드 100</span></div>
            <div class="bid"><span>178,400</span><span>매수</span><span>6,220</span></div>
            <div class="bid"><span>178,200</span><span>매수</span><span>4,080</span></div>
            <div class="bid"><span>178,000</span><span>매수</span><span>2,960</span></div>
            <div class="bid"><span>177,800</span><span>매수</span><span>1,740</span></div>
            <div class="bid"><span>177,600</span><span>매수</span><span>980</span></div>
          </div>
          <div class="dx-meta" style="margin-top:0.35rem">스캔 enrich용 KisOrderBookProvider. 화면이 주문을 만들지 않음.</div>
        </div>
      </details>
      <div class="dx-pane" id="dx-anl-tabs" style="border-top:1px solid var(--line)">
        <nav class="dx-tabs" aria-label="분석 리포트 탭">${tabs}</nav>
        ${anlTabBody(tab)}
      </div>
    </div>`;
  }

  function stockPort() {
    return `<div class="dx" aria-label="주식 포트 시안">
      ${dxCap("원장 직독 · 히어로 카드 없음")}
      <div class="dx-2">
        <div class="dx-pane">
          <div class="dx-quote"><span class="nm">NAV</span><span class="px">128.4</span><span class="chg up">+0.62% 오늘</span></div>
          <div class="dx-meta">현금 18% · 집중 상위3 41% · 곡선 84일 · min_days 충족</div>
          ${dxChart({
            aria: "자본곡선",
            pts: [140, 138, 136, 132, 128, 124, 120, 118, 114, 110, 108, 100],
            levels: [{ y: 124, t: "고점", c: "oklch(0.55 0.02 38)", dash: 1, soft: 1 }],
            note: "원장 곡선 · 화면 재계산 0",
          })}
        </div>
        <div class="dx-pane">
          <h3>보유</h3>
          ${dxTable(["종목", "비중", "목표", "드리프트", "손익", ""], [
            [{ t: "삼성전자" }, { t: "18%", m: 1 }, { t: "16%" }, { t: "+2.0", d: 2 }, { t: "+4.1%", d: 4.1 }, { t: "재목표" }],
            [{ t: "SK하이닉스" }, { t: "14%", m: 1 }, { t: "15%" }, { t: "−1.0", d: -1 }, { t: "−2.2%", d: -2.2 }, { t: "재목표" }],
            [{ t: "한화오션" }, { t: "9%", m: 1 }, { t: "8%" }, { t: "+1.0", d: 1 }, { t: "+11.4%", d: 11.4 }, { t: "제거" }],
            [{ t: "현금 KR" }, { t: "18%", m: 1 }, { t: "20%" }, { t: "−2.0", d: -2 }, { t: "—" }, { t: "—" }],
            [{ t: "NVDA US" }, { t: "USD 12" }, { t: "12" }, { t: "0" }, { t: "+0.6%", d: 0.6 }, { t: "재목표" }],
          ])}
          <div class="dx-meta" style="margin-top:0.4rem">ADMIT/RETARGET/REMOVE 마커. 원장 writer는 워커 하나.</div>
          <h3 style="margin-top:0.75rem">코호트</h3>
          ${dxTable(["군", "n", "net-R"], [
            [{ t: "VCP" }, { t: "11", m: 1 }, { t: "+0.42", d: 0.42 }],
            [{ t: "눌림" }, { t: "7", m: 1 }, { t: "−0.18", d: -0.18 }],
            [{ t: "돌파" }, { t: "4", m: 1 }, { t: "+0.09", d: 0.09 }],
          ])}
          <h3 style="margin-top:0.75rem">월별</h3>
          ${dxTable(["월", "n", "net-R"], [
            [{ t: "06" }, { t: "9", m: 1 }, { t: "+0.21", d: 0.21 }],
            [{ t: "07" }, { t: "8", m: 1 }, { t: "−0.06", d: -0.06 }],
            [{ t: "08" }, { t: "5", m: 1 }, { t: "+0.18", d: 0.18 }],
          ])}
        </div>
      </div>
    </div>`;
  }

  function cryptoBrief() {
    const lens = (route && route.tab) || "today";
    if (lens !== "today") return briefingLensMock("crypto", lens);
    return `<div class="dx" aria-label="크립토 브리핑 시안">
      ${dxCap("코어 6이 유니버스 · 카드 4장 없음")}
      ${briefHubNav("crypto")}
      <div class="dx-top">
        ${dxIdx([
          { k: "BTC", v: "97,240", d: 1.24 },
          { k: "ETH", v: "3,412", d: 0.68 },
          { k: "SOL", v: "178.2", d: -1.12 },
          { k: "XRP", v: "2.41", d: 0.22 },
          { k: "BNB", v: "612.4", d: -0.34 },
          { k: "DOGE", v: "0.182", d: 2.08 },
        ])}
        <div class="dx-meta">펀딩 BTC 0.008% · OI +1.4% · F&G 47 · 김치 +0.4% · 폴 실패 시 STALE</div>
      </div>
      <p class="dx-view">현물 CVD는 남는데 펀딩이 비싸다. 구조는 1h 구름 위. 캐스케이드 없음. 진입 문장은 브리핑이 만들지 않는다.<i>읽기 전용 · LLM 인용</i></p>
      <div class="dx-2">
        <div class="dx-pane">
          <h3>캘린더</h3>
          <div class="dx-cal">
            <div><span>FOMC 의사록</span><span class="when">08-21 03:00</span></div>
            <div><span>ETH unlock</span><span class="when">08-22</span></div>
            <div><span>옵션 만기 Deribit</span><span class="when">08-29</span></div>
          </div>
        </div>
        <div class="dx-pane">
          <h3>봇 기록</h3>
          <div class="dx-log">
            <div><time>14:58</time>BTC 시나리오 무효 · 손잡이 이탈 아님 · 관측만</div>
            <div><time>13:12</time>SOL 진입 거부 · 펀딩 캐리 · 사이즈 0</div>
            <div><time>09:40</time>ETH 관찰 스냅샷 기록 · 레벨 3</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function cryptoWatch() {
    const W = A.WATCH || {};
    const glance = [
      { n: "basis", v: "+8.2bp", s: "up" },
      { n: "펀딩", v: "0.008%", s: "fl" },
      { n: "LSR", v: "1.18", s: "up" },
      { n: "top", v: "0.92", s: "dn" },
      { n: "OI Δ", v: "+1.4%", s: "up" },
      { n: "캐스케이드", v: "조용", s: "fl" },
      { n: "DVOL", v: "54", s: "fl" },
      { n: "PC IV", v: "+2.1", s: "up" },
      { n: "김치", v: "+0.4%", s: "up" },
      { n: "F&G", v: "47", s: "fl" },
      { n: "일목", v: "구름 위", s: "up" },
      { n: "돈치안", v: "0.71", s: "up" },
      { n: "현물 CVD", v: "+0.12", s: "up" },
      { n: "현선 괴리", v: "−0.04", s: "dn" },
    ];
    const rsi = [
      ["1m", 58], ["3m", 61], ["5m", 55], ["15m", 48], ["1h", 42], ["4h", 39],
    ].map(([tf, v]) => {
      const col = v >= 70 ? "var(--bad)" : (v <= 30 ? "oklch(0.72 0.1 250)" : "var(--dim)");
      return `<div class="rsi-row"><span>${tf}</span><div class="rsi-bar"><i style="width:${v}%;background:${col}"></i></div><span>${v}</span></div>`;
    }).join("");
    return `<div class="dx" aria-label="크립토 관찰 시안">
      ${dxCap("한 시선: 가격+판정 → 14축 색 → 차트")}
      <div class="dx-top">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.45rem;align-items:center">
          <div class="dx-syms">${["BTC", "ETH", "SOL", "XRP", "BNB", "DOGE"].map((s, i) =>
            `<button type="button" class="${i === 0 ? "on" : ""}" tabindex="-1">${s}</button>`).join("")}</div>
          <div class="dx-tfs">${["1m", "3m", "5m", "15m", "1h", "4h"].map((t) =>
            `<button type="button" class="${t === "15m" ? "on" : ""}" tabindex="-1">${t}</button>`).join("")}</div>
          <div class="dx-dots"><span><i class="ok"></i>LIVE 12s</span><span><i class="mid"></i>수급 received</span><span><i class="bad"></i>청산 스트림 없음</span></div>
        </div>
      </div>
      <div class="dx-ow-hero">
        <div>
          <div class="nm" style="font-size:0.78rem;color:var(--dim)">BTCUSDT</div>
          <div class="dx-quote" style="gap:0.55rem"><span class="px up">97,240</span><span class="chg up">+1.24%</span></div>
          <div class="dx-meta">mark 97,238 · basis +8.2bp · ${esc(W.poll || "12s")}</div>
        </div>
        <div>
          <div class="dx-verdict up">롱 기울기</div>
          <div class="bal">+0.42 · 독립 3 · 15m · 게이트 아님</div>
          <div class="dx-chips">
            <span class="dx-chip up">구조 +</span>
            <span class="dx-chip up">CVD +</span>
            <span class="dx-chip dn">펀딩 −</span>
          </div>
        </div>
        <div class="dx-ow-ai">현물 CVD는 남고 1h 구름 위. 펀딩만 비싸다. 진입·사이징에 쓰지 않음.</div>
      </div>
      <div class="dx-glance" aria-label="방향 14축">
        ${glance.map((c) => `<div class="dx-gcell ${c.s}"><span class="n">${esc(c.n)}</span><span class="v">${esc(c.v)}</span></div>`).join("")}
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          ${dxChart({
            aria: "봇 시야 차트",
            pts: [128, 124, 120, 116, 118, 110, 106, 102, 104, 96, 92, 88],
            levels: [
              { y: 70, t: "저항 97420", c: "oklch(0.68 0.11 25)" },
              { y: 100, t: "대기 SL", c: "oklch(0.55 0.1 25)", dash: 1, soft: 1 },
              { y: 132, t: "지지 95110", c: "oklch(0.68 0.09 250)" },
            ],
            note: "15m · 구조 진하게 · 대기손절 점선",
          })}
        </div>
        <div class="dx-pane dx-stack">
          <div class="rsi">${rsi}</div>
          <div class="dx-kvs">
            <div><span>1h POC</span><span>96,840</span></div>
            <div><span>진입까지</span><span>−0.38%</span></div>
            <div><span>확정 15m</span><span>δ +1.2 · z 0.4</span></div>
            <div><span>봇 근거</span><span>구름 위 · CVD +</span></div>
          </div>
        </div>
      </div>
      <div class="dx-tvbar">TradingView · 사람 도구 · 판단 역주입 금지 · interval=15m · 숨기지 않음</div>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>구조 레벨 · H1+</h3>
          <div class="dx-book">
            <div><span class="p">97,420</span><span>저항 · 1h</span><span>+0.19%</span></div>
            <div><span class="p">96,840</span><span>POC · 1h</span><span>−0.41%</span></div>
            <div><span class="p">95,110</span><span>지지 · 4h</span><span>−2.19%</span></div>
          </div>
          <div class="dx-meta" style="margin-top:0.3rem">왕복 0.303%보다 얇은 저TF는 구조가 아님</div>
        </div>
        <div class="dx-pane">
          <h3>단기 레벨 · 참고만</h3>
          <div class="dx-book">
            <div><span class="p">97,280</span><span>15m 고점</span><span>+0.04%</span></div>
            <div><span class="p">96,910</span><span>5m VAL</span><span>−0.34%</span></div>
          </div>
          <div class="dx-meta" style="margin-top:0.3rem">손절 앵커에 쓰지 않음</div>
        </div>
      </div>
      <details class="dx-fold" open>
        <summary>검증 지갑 합의 · 연구 전용 · 봇 판단 미사용</summary>
        <div class="dx-2">
          <div class="dx-pane">
            <h3>BTC · 사람과 돈을 따로</h3>
            <div class="dx-opbar"><i class="up" style="width:63%"></i><i class="dn" style="width:37%"></i></div>
            <div class="dx-stat"><span>사람 롱 <b>63%</b> · 19/30</span><span>돈 롱 <b>42%</b></span><span>전일 <b>−8%p</b></span></div>
            <div class="dx-meta" style="margin-top:0.4rem">지갑 n=30 · 스냅샷 3분 전 · 헤지 여부 미확인 · 더미 숫자</div>
          </div>
          <div class="dx-pane">
            <h3>변화·괴리만 남김</h3>
            ${dxTable(["사건", "지금", "표본", "용도"], [
              [{ t: "방향 교차" }, { t: "없음" }, { t: "n=0" }, { t: "알림" }],
              [{ t: "가격↑ vs 돈 숏" }, { t: "관찰" }, { t: "5기록" }, { t: "조사" }],
              [{ t: "사람/돈 불일치" }, { t: "21%p" }, { t: "30명" }, { t: "맥락" }],
            ])}
            <div class="dx-meta" style="margin-top:0.35rem">1·3·7일 scorecard n=0 · 충분한 표본 전 성능 문구 금지</div>
          </div>
        </div>
      </details>
      <details class="dx-fold">
        <summary>관측 검증표 · 값보다 시계</summary>
        <div class="dx-pane">
          ${dxTable(["축", "event", "수신", "봉", "품질"], [
            [{ t: "mark" }, { t: "12s" }, { t: "12s" }, { t: "진행" }, { t: "LIVE" }],
            [{ t: "펀딩" }, { t: "8h" }, { t: "12s" }, { t: "—" }, { t: "LIVE" }],
            [{ t: "CVD" }, { t: "12s" }, { t: "12s" }, { t: "닫힘" }, { t: "received" }],
            [{ t: "청산" }, { t: "—" }, { t: "—" }, { t: "—" }, { t: "없음" }],
          ])}
          <div class="dx-meta" style="margin-top:0.3rem">event timestamp 없으면 current를 사칭하지 않음</div>
        </div>
      </details>
    </div>`;
  }

  function stockSearch() {
    return `<div class="dx" aria-label="주식 검색 시안">
      ${dxCap("토스 상단검색 · 파일만")}
      <div class="dx-top">
        <input class="dx-in" value="하이닉" readonly tabindex="-1" aria-label="검색 예시"/>
        <div class="dx-pills">
          <span class="dx-pill on">최근 삼성전자</span>
          <span class="dx-pill">000660</span>
          <span class="dx-pill">한화오션</span>
          <span class="dx-pill">AAPL</span>
        </div>
      </div>
      <div class="dx-pane">
        ${dxTable(["코드", "이름", "시장", "분석축"], [
          { on: 1, cells: [{ t: "000660", m: 1 }, { t: "SK하이닉스" }, { t: "KOSPI" }, { t: "KR" }] },
          { cells: [{ t: "000670", m: 1 }, { t: "영풍" }, { t: "KOSPI" }, { t: "KR" }] },
          { cells: [{ t: "403870", m: 1 }, { t: "HPSP" }, { t: "KOSDAQ" }, { t: "KR" }] },
          { cells: [{ t: "AAPL", m: 1 }, { t: "Apple" }, { t: "NASDAQ" }, { t: "US" }] },
        ])}
        <div class="dx-meta" style="margin-top:0.55rem">클릭 → 분석. 검색 시점 네트워크 0. 시세는 분석이 연 뒤에 quote_poll.</div>
      </div>
    </div>`;
  }

  function stockAuto() {
    return `<div class="dx" aria-label="주식 자동매매 시안">
      ${dxCap("수명·자리·거부 · 주문창 아님")}
      <div class="dx-top">
        ${dxBtns([{ t: "국장 자동매매", on: 1 }, { t: "미장 자동매매 · NONE" }])}
        <div class="dx-stat" style="margin-top:0.45rem">
          <span>KR 봇 <b class="up">가동</b></span>
          <span>진입 <b>열림</b></span>
          <span>실현 오늘 <b class="up">+0.31R</b></span>
          <span>보유 2 · 관찰 4</span>
        </div>
        <div style="margin-top:0.45rem">${dxBtns([{ t: "자동매매 ON", on: 1, gold: 1 }, { t: "진입 잠금" }, { t: "US 봇 없음", ghost: 1 }])}</div>
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          <h3>포지션</h3>
          ${dxTable(["종목", "방향", "평단", "손절", "손익"], [
            [{ t: "한화오션" }, { t: "롱" }, { t: "78,400", m: 1 }, { t: "76,100", m: 1 }, { t: "+4.7%", d: 4.7 }],
            [{ t: "네이버" }, { t: "롱" }, { t: "196,500", m: 1 }, { t: "192,000", m: 1 }, { t: "+0.9%", d: 0.9 }],
          ])}
          <h3 style="margin-top:0.75rem">관찰 시나리오</h3>
          ${dxTable(["종목", "상태", "자리", "거리"], [
            [{ t: "SK하이닉스" }, { t: "존 대기" }, { t: "176.2k" }, { t: "−1.3%", d: -1.3 }],
            [{ t: "셀트리온" }, { t: "확인봉" }, { t: "손잡이" }, { t: "−0.8%", d: -0.8 }],
            [{ t: "삼성전자" }, { t: "무효 감시" }, { t: "POC" }, { t: "+1.0%", d: 1.0 }],
            [{ t: "LG에너지" }, { t: "스킵" }, { t: "ADD" }, { t: "—" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>미진입 사유 · 오늘</h3>
          <div class="dx-log">
            <div><time>14:22</time>삼성전자 · 스프레드 · 사이즈 0</div>
            <div><time>11:08</time>하이닉스 · 손잡이 미확인 · 존 유지</div>
            <div><time>09:41</time>LG에너지 · 데이터 품질 · RANK 탈락</div>
            <div><time>09:12</time>셀트리온 · rvol 미달 · 확인봉 대기</div>
          </div>
        </div>
      </div>
      <div class="dx-pane" style="border-top:1px solid var(--line)">
        <h3>미장 탭 · 실행 NONE</h3>
        <div class="dx-meta" style="margin-bottom:0.4rem">TRADE_MODE=shadow · US 봇 ON 없음 · 스캔·관심·shadow만</div>
        ${dxTable(["티커", "출처", "상태"], [
          [{ t: "NVDA" }, { t: "스캔 US" }, { t: "관찰" }],
          [{ t: "AVGO" }, { t: "관심 자동" }, { t: "shadow 0" }],
        ])}
      </div>
    </div>`;
  }

  function stockAccount() {
    return `<div class="dx" aria-label="주식 계좌 시안">
      ${dxCap("토스 폴러 직독 · 키 없음")}
      <div class="dx-top">
        <div class="dx-quote"><span class="nm">평가</span><span class="px">84,220,000</span><span class="chg up">+0.41% 오늘</span></div>
        <div class="dx-meta">현금 KRW 12.4M · USD 2,180 · 주 +1.2% · 월 −0.4% · 년 +6.1% · 주문 권한 없음</div>
        <div style="margin-top:0.4rem">${dxBtns([{ t: "토스 새로고침" }, { t: "수동 평단" }])}</div>
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          ${dxChart({
            aria: "계좌 성장",
            pts: [132, 130, 128, 124, 122, 118, 116, 114, 110, 108, 104, 100],
            levels: [{ y: 118, t: "고점", c: "oklch(0.55 0.02 38)", dash: 1, soft: 1 }],
            note: "주 창 · 표시만",
          })}
        </div>
        <div class="dx-pane">
          <h3>보유 · 외부</h3>
          ${dxTable(["종목", "수량", "평가", "손익"], [
            [{ t: "삼성전자" }, { t: "120", m: 1 }, { t: "8.69M" }, { t: "+3.1%", d: 3.1 }],
            [{ t: "SK하이닉스" }, { t: "20", m: 1 }, { t: "3.57M" }, { t: "−1.8%", d: -1.8 }],
            [{ t: "VOO" }, { t: "8", m: 1 }, { t: "6.12M" }, { t: "+0.6%", d: 0.6 }],
          ])}
        </div>
      </div>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>주문내역</h3>
          ${dxTable(["시각", "종목", "측", "가"], [
            [{ t: "08-18 13:02" }, { t: "한화오션" }, { t: "매수" }, { t: "78,400" }],
            [{ t: "08-15 10:11" }, { t: "네이버" }, { t: "매수" }, { t: "196,500" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>계획 복기 · exact 조인</h3>
          ${dxTable(["체결", "계획", "결과"], [
            [{ t: "한화오션 매수" }, { t: "돌파 확인" }, { t: "일치" }],
            [{ t: "네이버 매수" }, { t: "20일 눌림" }, { t: "일치" }],
            [{ t: "삼성전자 매수" }, { t: "—" }, { t: "계획 없음" }],
            [{ t: "—" }, { t: "하이닉스 대기" }, { t: "미체결" }],
          ])}
        </div>
      </div>
    </div>`;
  }

  function stockSystem() {
    return `<div class="dx" aria-label="주식 시스템 시안">
      ${dxCap("시계가 값보다 앞")}
      <div class="dx-pane">
        <h3>신선도</h3>
        <div class="dx-dots">
          <span><i class="ok"></i>surface 11s</span>
          <span><i class="ok"></i>지수 8s</span>
          <span><i class="mid"></i>수급 4분</span>
          <span><i class="bad"></i>ECOS 36h</span>
          <span><i class="ok"></i>러너 PID 44120</span>
          <span><i class="mid"></i>quote_poll 분석종목만</span>
        </div>
      </div>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>프로세스</h3>
          ${dxTable(["이름", "PID", "상태"], [
            [{ t: "trade_runner" }, { t: "44120", m: 1 }, { t: "live" }],
            [{ t: "quote_poll" }, { t: "44128", m: 1 }, { t: "idle" }],
            [{ t: "discord" }, { t: "—", m: 1 }, { t: "off" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>알림 · 제안</h3>
          <div class="dx-log">
            <div><time>14:01</time>KRX 일봉 sweep 지연 · 캐시 승계</div>
            <div><time>09:12</time>제안 VCP 손잡이 폭 −0.1ATR · 미채택</div>
            <div><time>08:40</time>대체공휴일 게이트 통과</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function stockBrain() {
    return `<div class="dx" aria-label="주식 지도 시안">
      ${dxCap("회로 + 지식 · 조언은 문장만")}
      <div class="dx-pane">
        <h3>파이프라인</h3>
        <div class="dx-pipe">
          <span>00 루프</span><span class="on">01 관측</span><span>02 레벨</span><span>03 의견</span><span>04 도면</span><span>05 감시</span><span>06 문</span><span>07 제출</span><span>08 관리</span><span>09 원장</span><span>10 인프라</span>
        </div>
      </div>
      <div class="dx-2" style="border-top:1px solid var(--line)">
        <div class="dx-pane">
          <h3>피드</h3>
          <div class="dx-log">
            <div><time>08-18</time>수급은 커뮤니티 뒤에 두지 않음 · 브리핑 계약</div>
            <div><time>08-16</time>데스크 퍼스트 재정의 · PHASES</div>
            <div><time>08-02</time>방향 축은 원자료 append</div>
          </div>
        </div>
        <div class="dx-pane">
          <h3>조언 · advisory</h3>
          <p class="dx-ai">외국인 3일 순매도와 반도체 낙폭이 같다. 스캔 상위는 방어보다 자리 거리. 사이징 문장 없음.</p>
        </div>
      </div>
    </div>`;
  }

  function stockLibrary() {
    return `<div class="dx" aria-label="주식 자료실 시안">
      ${dxCap("로컬 PDF · 크롤 0")}
      <div class="dx-top">
        <div class="dx-pills">
          <span class="dx-pill on">전부 11</span>
          <span class="dx-pill">리포트 7</span>
          <span class="dx-pill">전략 4</span>
        </div>
        <div class="dx-meta">드롭 · 20MB · 워커가 분류</div>
      </div>
      <div class="dx-pane">
        ${dxTable(["제목", "종류", "종목", "상태"], [
          [{ t: "하이닉스 2Q 리뷰" }, { t: "리포트" }, { t: "000660" }, { t: "추출됨" }],
          [{ t: "VCP 손잡이 노트" }, { t: "전략" }, { t: "—" }, { t: "추출됨" }],
          [{ t: "한화오션 수주" }, { t: "리포트" }, { t: "042660" }, { t: "대기" }],
        ])}
      </div>
    </div>`;
  }

  function stockUs() {
    return `<div class="dx" aria-label="미장 흡수안">
      ${dxCap("이 탭은 혼자 두지 않음 · 주식 화면에 분산")}
      <p class="dx-view">미장은 별 데스크가 아니라 주식의 시장 축이다. 실행 권한 NONE · KR runner import 0.<i>흡수 예정</i></p>
      <div class="dx-pane">
        <nav class="dx-dest" aria-label="흡수 위치">
          <a href="#/desk/stocks/brief"><b>브리핑</b><span>지수 스트립의 SPY/QQQ/NQ + 하단 미국 레인(스캔 3·관심·shadow)</span></a>
          <a href="#/desk/stocks/scan"><b>스캔</b><span>국장 | 미장 탭. US=/api/us/scan · 하트 동일</span></a>
          <a href="#/desk/stocks/watch"><b>관심</b><span>시장 필터 KR/US/전체. 가설·행동 셀렉트 공유</span></a>
          <a href="#/desk/stocks/auto"><b>자동매매</b><span>미장 탭 = 스캔·관심·shadow. 봇 ON 없음</span></a>
          <a href="#/desk/stocks/portfolio"><b>포트</b><span>USD 목표 행. ADMIT/RETARGET는 같은 마커</span></a>
          <a href="#/desk/stocks/analysis"><b>종목분석</b><span>analysis_market=US · 심층 탭 · Finnhub 의견</span></a>
        </nav>
      </div>
      <div class="dx-pane" style="border-top:1px solid var(--line)">
        <div class="dx-meta">확정 후 레일에서 이 항목을 뺍니다. 지금은 대조용으로만 남깁니다.</div>
      </div>
    </div>`;
  }

  function stockDev() {
    return `<div class="dx" aria-label="주식 운영 시안">
      ${dxCap("PID · 로그 · 제어 없음")}
      <div class="dx-2">
        <div class="dx-pane">
          <h3>데몬</h3>
          ${dxTable(["이름", "PID", "uptime"], [
            [{ t: "trade_runner" }, { t: "44120", m: 1 }, { t: "6h 12m" }],
            [{ t: "desk :9101" }, { t: "44001", m: 1 }, { t: "6h 14m" }],
            [{ t: "discord_bot" }, { t: "—", m: 1 }, { t: "off" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>로그 테일</h3>
          <div class="dx-tail">14:22:01 scan funnel rank=12
14:22:08 quote_poll 000660 ok
14:23:11 surface_export ttl indices 8s
14:24:02 watch_leg 000660 zone wait</div>
        </div>
      </div>
    </div>`;
  }

  function stockProgress() {
    return `<div class="dx" aria-label="주식 진행 시안">
      ${dxCap("결손을 숨기지 않음")}
      <div class="dx-pane">
        <div class="dx-dots">
          <span><i class="ok"></i>surface</span>
          <span><i class="ok"></i>일봉</span>
          <span><i class="mid"></i>지수 캐시 1공백</span>
          <span><i class="bad"></i>KRX 수급 1실패</span>
          <span><i class="ok"></i>계층 실증</span>
        </div>
      </div>
      <div class="dx-pane" style="border-top:1px solid var(--line)">
        ${dxTable(["항목", "상태", "사유"], [
          [{ t: "KOSDAQ 분" }, { t: "공백" }, { t: "blank_reason=session_closed" }],
          [{ t: "FHPTJ04040000" }, { t: "실패" }, { t: "KRX 429 · 직전 승계" }],
          [{ t: "dead-code scan" }, { t: "0" }, { t: "이번 주" }],
        ])}
      </div>
    </div>`;
  }

  function cryptoHub() {
    return `<div class="dx" aria-label="크립토 홈 시안">
      ${dxCap("문이지 시세판이 아님")}
      <div class="dx-top">
        <div class="dx-stat">
          <span>봇 <b class="up">ON</b></span>
          <span>kill <b>clear</b></span>
          <span>포지션 0</span>
          <span>127.0.0.1:9103</span>
        </div>
      </div>
      <div class="dx-pane">
        <nav class="dx-dest" aria-label="허브">
          <a href="#/desk/crypto/brief"><b>1 브리핑</b><span>하루를 한 문장으로</span></a>
          <a href="#/desk/crypto/watch"><b>2 관찰</b><span>코어 6 · 축 · 봇 시야</span></a>
          <a href="#/desk/crypto/trade"><b>3 자동매매</b><span>수명 · 원장 · 무기 19</span></a>
          <a href="#/desk/crypto/btest"><b>4 백테스트</b><span>리플레이 · A/B</span></a>
          <a href="#/desk/crypto/grow"><b>5 자가발전</b><span>제안만 · 적용 없음</span></a>
        </nav>
      </div>
    </div>`;
  }

  function cryptoTrade() {
    return `<div class="dx" aria-label="크립토 자동매매 시안">
      ${dxCap("플래그 + 원장 · /order 0")}
      <div class="dx-top">
        <div class="dx-stat">
          <span>자동매매 <b class="up">ON</b></span>
          <span>매매 게이트 <b>열림</b></span>
          <span>KILL <b>없음</b></span>
          <span>포지션 0 · 큐 2</span>
        </div>
        <div style="margin-top:0.4rem">${dxBtns([{ t: "ON", on: 1, gold: 1 }, { t: "재시작" }, { t: "KILL", warn: 1 }, { t: "매매 OFF" }])}</div>
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          <h3>큐</h3>
          ${dxTable(["심볼", "무기", "자리", "상태"], [
            [{ t: "BTC" }, { t: "cloud_retest" }, { t: "96,840" }, { t: "감시" }],
            [{ t: "ETH" }, { t: "vol_shock" }, { t: "3,388" }, { t: "대기" }],
          ])}
          <h3 style="margin-top:0.75rem">무기 ACTIVE</h3>
          ${dxTable(["이름", "TF", "state"], [
            [{ t: "cloud_retest" }, { t: "1h" }, { t: "ACTIVE" }],
            [{ t: "vol_shock" }, { t: "1h" }, { t: "ACTIVE" }],
            [{ t: "cascade_fade" }, { t: "15m" }, { t: "ACTIVE" }],
            [{ t: "…" }, { t: "19" }, { t: "SHADOW 0" }],
          ])}
        </div>
        <div class="dx-pane">
          <h3>성과 30일</h3>
          ${dxChart({
            aria: "크립토 성과",
            pts: [120, 118, 122, 116, 114, 110, 112, 108, 106, 104, 102, 100],
            levels: [{ y: 112, t: "0R", c: "oklch(0.55 0.02 38)", dash: 1, soft: 1 }],
            note: "원장 · 창 30일 · E[net R] 아직 −",
          })}
          <div class="dx-meta">7일 −0.21R · 30일 −0.14R · 전체 −0.14R · 표본 표시</div>
        </div>
      </div>
    </div>`;
  }

  function cryptoBtest() {
    return `<div class="dx" aria-label="크립토 백테스트 시안">
      ${dxCap("리플레이 · 본선 소켓 아님")}
      <div class="dx-top">
        <input class="dx-in" value="손잡이 폭을 0.2ATR 줄인 변주" readonly tabindex="-1" aria-label="초안 예시"/>
      </div>
      <div class="dx-2">
        <div class="dx-pane">
          <h3>번들</h3>
          ${dxTable(["이름", "심볼", "구간", "상태"], [
            { on: 1, cells: [{ t: "G0-base" }, { t: "BTC" }, { t: "90d" }, { t: "done" }] },
            { cells: [{ t: "handle-0.2" }, { t: "BTC" }, { t: "90d" }, { t: "queued" }] },
            { cells: [{ t: "eth-vol" }, { t: "ETH" }, { t: "60d" }, { t: "done" }] },
          ])}
        </div>
        <div class="dx-pane">
          <h3>A vs B</h3>
          ${dxTable(["", "A 기본", "B 변주"], [
            [{ t: "n" }, { t: "48", m: 1 }, { t: "41", m: 1 }],
            [{ t: "net-R" }, { t: "−0.14", d: -0.14 }, { t: "−0.06", d: -0.06 }],
            [{ t: "저품질 진입" }, { t: "3" }, { t: "0" }],
          ])}
        </div>
      </div>
    </div>`;
  }

  function cryptoGrow() {
    return `<div class="dx" aria-label="크립토 자가발전 시안">
      ${dxCap("제안만 · 봇에 안 넣음")}
      <div class="dx-2">
        <div class="dx-pane">
          <h3>진단</h3>
          <div class="dx-log">
            <div><time>원장</time>패배 트레이드 61%가 펀딩 캐리 구간</div>
            <div><time>원장</time>15m 추격 재진입 n=4 전부 −</div>
            <div><time>규칙</time>표본 0 무기 2개 · 성적 선언 금지</div>
          </div>
        </div>
        <div class="dx-pane">
          <h3>다이얼 제안</h3>
          ${dxTable(["대상", "지금", "제안", "적용"], [
            [{ t: "펀딩 캐리" }, { t: "무시" }, { t: "사이즈 0.5" }, { t: "사람" }],
            [{ t: "15m 재진입" }, { t: "허용" }, { t: "차단" }, { t: "사람" }],
          ])}
          <h3 style="margin-top:0.75rem">성적</h3>
          ${dxTable(["무기", "n", "net-R"], [
            [{ t: "cloud_retest" }, { t: "22", m: 1 }, { t: "+0.08", d: 0.08 }],
            [{ t: "vol_shock" }, { t: "9", m: 1 }, { t: "−0.31", d: -0.31 }],
            [{ t: "cascade_fade" }, { t: "0", m: 1 }, { t: "—" }],
          ])}
        </div>
      </div>
    </div>`;
  }

  function deskShell(dsys) {
    const crypto = dsys === "crypto";
    return `<div class="dx" aria-label="셸 시안">
      ${dxCap(crypto ? "CryptoTrader 창" : "STOCK DESK 창")}
      <div class="dx-top">
        <div class="dx-stat">
          <span>${crypto ? ":9103 · 127.0.0.1" : ":9101 · /desk"}</span>
          <span>검색 ${crypto ? "없음(허브)" : "#gsearch"}</span>
          <span>주문 레인 <b>0</b></span>
        </div>
      </div>
      <div class="dx-pane">
        <div class="dx-meta">고정 UI = ${crypto ? "스플래시 → 허브 5 → 레일. POST 헤더 필수." : "스플래시 · 검색 · 상태바 · 레일 11 · Ctrl+K."}</div>
        <div class="dx-pipe" style="margin-top:0.55rem">
          ${crypto
            ? "<span>브리핑</span><span class=\"on\">관찰</span><span>자동매매</span><span>백테스트</span><span>자가발전</span>"
            : "<span class=\"on\">브리핑</span><span>포트</span><span>검색</span><span>스캔</span><span>관심</span><span>자동</span><span>계좌</span><span>…</span>"}
        </div>
      </div>
    </div>`;
  }

  function deskChart(dsys) {
    const crypto = dsys === "crypto";
    return `<div class="dx" aria-label="차트 봉 시안">
      ${dxCap(crypto ? "닫힌 봉만 판단" : "판단=/chart · 표시=/latest")}
      <div class="dx-2">
        <div class="dx-pane">
          ${dxChart({
            aria: "봉 예시",
            pts: [124, 120, 118, 114, 116, 110, 108, 104, 106, 100, 98, 96],
            levels: [
              { y: 80, t: crypto ? "구조 1h" : "일 저항", c: "oklch(0.68 0.11 25)" },
              { y: 130, t: crypto ? "지지" : "일 지지", c: "oklch(0.68 0.09 250)" },
            ],
            note: crypto ? "15m 표시 · 형성봉은 판단 아님" : "일봉 판단 · 당일 부분봉은 표시만",
          })}
        </div>
        <div class="dx-pane">
          <h3>TF</h3>
          ${crypto
            ? dxTable(["TF", "역할", "바닥"], [
              [{ t: "1m" }, { t: "UI" }, { t: "8" }],
              [{ t: "3m" }, { t: "관리 140" }, { t: "145" }],
              [{ t: "15m" }, { t: "기본" }, { t: "145" }],
              [{ t: "1h" }, { t: "구조" }, { t: "500" }],
              [{ t: "4h" }, { t: "활성" }, { t: "무기" }],
            ])
            : dxTable(["TF", "저장", "비고"], [
              [{ t: "1d" }, { t: "유일 시리즈" }, { t: "판단" }],
              [{ t: "1w/1M" }, { t: "리샘플" }, { t: "표시" }],
              [{ t: "1m" }, { t: "분석 보관" }, { t: "진행 drop" }],
              [{ t: "4h" }, { t: "없음" }, { t: "TF_READY=false" }],
            ])}
        </div>
      </div>
    </div>`;
  }

  function deskCollect(dsys) {
    const crypto = dsys === "crypto";
    return `<div class="dx" aria-label="수집기 시안">
      ${dxCap(crypto ? "공개 GET + 봇 원장" : "러너가 채우고 데스크가 읽음")}
      <div class="dx-pane">
        ${crypto
          ? dxTable(["그룹", "무엇", "창"], [
            [{ t: "봉" }, { t: "klines 멀티TF" }, { t: "닫힌 봉 + margin 5" }],
            [{ t: "파생" }, { t: "펀딩·OI·LSR" }, { t: "공개 GET" }],
            [{ t: "옵션" }, { t: "Deribit" }, { t: "킬 아님" }],
            [{ t: "데스크" }, { t: "sqlite ro" }, { t: "네트워크 시세 0" }],
          ])
          : dxTable(["그룹", "무엇", "창"], [
            [{ t: "스캔" }, { t: "번들 18칸" }, { t: "hard 게이트" }],
            [{ t: "표면" }, { t: "지수·ECOS·야간" }, { t: "TTL 60s~일" }],
            [{ t: "분석" }, { t: "KIS+DART 심도" }, { t: "온디맨드 파일" }],
            [{ t: "틱" }, { t: "워처 피드" }, { t: "providers import 0" }],
          ])}
        <div class="dx-meta" style="margin-top:0.55rem">상세 생산자는 아래 기존 표. 화면이 소스를 다시 치지 않음.</div>
      </div>
    </div>`;
  }

  function deskMock(dsys, page) {
    const builders = {
      stocks: {
        brief: stockBrief, scan: stockScan, watch: stockWatch, analysis: stockAnalysis, portfolio: stockPort,
        search: stockSearch, auto: stockAuto, account: stockAccount, system: stockSystem, brain: stockBrain,
        library: stockLibrary, us: stockUs, dev: stockDev, progress: stockProgress,
        shell: () => deskShell("stocks"), chart: () => deskChart("stocks"), collect: () => deskCollect("stocks"),
      },
      crypto: {
        brief: cryptoBrief, watch: cryptoWatch, hub: cryptoHub, trade: cryptoTrade, btest: cryptoBtest, grow: cryptoGrow,
        shell: () => deskShell("crypto"), chart: () => deskChart("crypto"), collect: () => deskCollect("crypto"),
      },
    };
    const fn = (builders[dsys] || {})[page];
    if (!fn) return "";
    const spec = ((((A.SPEC || {}).screens || {})[dsys] || {})[page]) || {};
    let panes = spec.panes;
    if (dsys === "crypto" && page === "watch") panes = (A.WATCH && A.WATCH.panes) || panes;
    const axes = (dsys === "crypto" && page === "watch" && A.WATCH && A.WATCH.axes) ? A.WATCH.axes : null;
    const axisTbl = axes ? `<section class="sec">
      <h2>방향 축 수집기</h2>
      <div class="data"><table>
        <thead><tr><th>그룹</th><th>축</th><th>소스</th><th>왜</th></tr></thead>
        <tbody>${axes.map((a) => `<tr><td>${esc(a.g)}</td><td>${esc(a.name)}</td><td class="mono">${esc(a.src)}</td><td class="why">${esc(a.why)}</td></tr>`).join("")}</tbody>
      </table></div>
    </section>` : "";
    const head = (dsys === "stocks" && page === "brief") || (dsys === "crypto" && page === "brief") ? borrowNote() : "";
    const bench = (dsys === "stocks" && page === "brief") || (dsys === "crypto" && page === "watch")
      ? benchmarkNote(dsys) : "";
    return fn() + head + specTable(panes) + axisTbl + bench;
  }

  function deskPageBody(D, page, dsys) {
    if (page === "shell") {
      const sh = D.shell || {};
      const rows = [
        ["페이지", sh.pages],
        ["고정 UI", sh.chrome],
        ["화면 목록", sh.nav],
        ["데이터", sh.data],
        ["주문", sh.order],
        ["런처", sh.launcher],
        ["안 부르는 라우트", sh.unused_by_desk],
        ["읽기/쓰기", sh.desk_io],
      ];
      const spec = ((((A.SPEC || {}).screens || {})[dsys] || {}).shell) || {};
      return `<h1>셸</h1>
        ${spec.one ? `<p class="lede">${esc(spec.one)}</p>` : ""}
        ${deskMock(dsys, "shell")}
        <dl class="dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v || "")}</dd></div>`).join("")}</dl>`;
    }
    if (page === "chart") {
      const ch = D.chart || {};
      const rows = (ch.tfs || []).map((t) => `<tr>
        <td class="mono">${esc(t.tf)}</td>
        <td>${esc(t.how)}</td>
        <td>${esc(t.bars)}</td>
      </tr>`).join("");
      const spec = ((((A.SPEC || {}).screens || {})[dsys] || {}).chart) || {};
      return `<h1>차트 · 봉</h1>
        ${spec.one ? `<p class="lede">${esc(spec.one)}</p>` : ""}
        ${deskMock(dsys, "chart")}
        <dl class="dl">
          <div><dt>라이브러리</dt><dd>${esc(ch.lib || "")}</dd></div>
          <div><dt>그리는 것</dt><dd>${esc(ch.overlays || "")}</dd></div>
          <div><dt>미완료봉</dt><dd>${esc(ch.incomplete || "")}</dd></div>
          <div><dt>정체성</dt><dd>${esc(ch.identity || "")}</dd></div>
          <div><dt>라이브</dt><dd>${esc(ch.live || "")}</dd></div>
        </dl>
        <section class="sec">
          <h2>타임프레임</h2>
          <div class="data"><table>
            <thead><tr><th>TF</th><th>그리는 법</th><th>창</th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
        </section>`;
    }
    if (page === "collect") {
      const groups = [];
      const seen = {};
      for (const c of D.collect || []) {
        const g = c.g || "수집";
        if (!seen[g]) { seen[g] = []; groups.push(g); }
        seen[g].push(c);
      }
      const blocks = groups.map((g) => {
        const rows = seen[g].map((c) => `<tr>
          <td>${esc(c.what)}</td>
          <td class="mono">${esc(c.src)}</td>
          <td>${esc(c.window)}</td>
          <td class="path">${esc(c.who)}</td>
        </tr>`).join("");
        return `<section class="collect-block">
          <h2>${esc(g)}</h2>
          <div class="data"><table>
            <thead><tr><th>무엇</th><th>소스</th><th>창</th><th>누가</th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
        </section>`;
      }).join("");
      return `<h1>수집기</h1>
        <p class="lede">데스크는 파일을 읽습니다. 아래는 그 파일을 채우는 생산자입니다.</p>
        ${deskMock(dsys, "collect")}
        ${blocks}`;
    }
    const pg = (D.pages || []).find((x) => x.id === page);
    if (!pg) return `<h1>없는 화면</h1><p class="now">${esc(page)}</p>`;
    const paper = paperForDesk(dsys, page);
    const spec = ((((A.SPEC || {}).screens || {})[dsys] || {})[page]) || {};
    const tabs = (pg.tabs || []).map((t) => `<li>${esc(t)}</li>`).join("");
    const secs = (pg.sections || []).map((t) => `<li>${esc(t)}</li>`).join("");
    const board = deskMock(dsys, page);
    const outline = `<div class="spec">
      ${board ? "" : `<section><h2>이 화면에 있는 칸</h2><ul>${secs}</ul></section>`}
      ${tabs ? `<section><h2>리포트 탭</h2><ul>${tabs}</ul></section>` : ""}
      <section><h2>읽는 데이터</h2><p>${esc(pg.data)}</p></section>
      <section><h2>누가 모으는가</h2><p>${esc(pg.collect)}</p></section>
      <section><h2>이 화면이 쓰는 것</h2><p>${esc(pg.writes)}</p></section>
    </div>`;
    const lede = spec.one || (paper && paper.one) || "";
    if (!paper) {
      return `<h1>${esc(pg.name)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}${board}${outline}`;
    }
    return `<h1>${esc(pg.name)}</h1>
      <p class="lede">${esc(lede)}</p>
      ${board}
      ${outline}
      <article class="prose" style="margin-top:3rem">
        ${renderChapters(paper)}
      </article>`;
  }

  function deskView() {
    const dsys = route.dsys === "crypto" ? "crypto" : "stocks";
    const D = deskData(dsys);
    if (!D) return "<h1>데스크 자료가 없습니다</h1>";
    const page = route.page || firstDeskPage(dsys);
    const other = dsys === "crypto" ? "stocks" : "crypto";
    return `<div class="desk-tabs">
        <a class="${dsys === "stocks" ? "on" : ""}" href="#/desk/stocks/${dsys === "stocks" ? page : firstDeskPage("stocks")}">주식</a>
        <a class="${dsys === "crypto" ? "on" : ""}" href="#/desk/crypto/${dsys === "crypto" ? page : firstDeskPage("crypto")}">크립토</a>
      </div>
      <div class="desk">
        ${deskNav(D, dsys, page)}
        <div class="desk-body">${deskPageBody(D, page, dsys)}</div>
      </div>`;
  }

  function paperIndex() {
    const papers = A.PAPERS || [];
    if (!papers.length) {
      return `<div class="page"><h1>논문이 없습니다</h1><p class="now">papers.js를 확인하세요.</p></div>`;
    }
    const items = papers.map((p) => {
      const first = p.chapters && p.chapters[0] ? p.chapters[0].id : "";
      return `<li>
        <a href="#/paper/${p.id}/${first}">${esc(p.title)}</a>
        <p>${esc(p.one)}</p>
      </li>`;
    }).join("");
    return `<div class="page">
      <p class="meta">구현된 경로만. 설계 소원은 적지 않는다.</p>
      <h1>과정 논문</h1>
      <p class="lede">한 과정을 고르면 장만 연다. 말은 원리와 쓰임, 코드 장은 파일과 상수다.</p>
      <ul class="papers">${items}</ul>
    </div>`;
  }

  function paperView() {
    const papers = A.PAPERS || [];
    if (!papers.length) return "<div class='page'><h1>논문이 없습니다</h1><p class='now'>papers.js를 확인하세요.</p></div>";
    if (!route.paper) return paperIndex();
    const paper = papers.find((x) => x.id === route.paper);
    if (!paper) return paperIndex();
    const chs = paper.chapters || [];
    const ch = chs.find((x) => x.id === route.chapter) || chs[0];
    if (!ch) return `<div class="page"><h1>${esc(paper.title)}</h1><p class="now">장이 없습니다.</p></div>`;
    const nav = chs.map((c) =>
      `<a class="${c.id === ch.id ? "on" : ""}" href="#/paper/${paper.id}/${c.id}">${esc(c.title)}</a>`
    ).join("");
    const papersNav = papers.map((p) => {
      const first = p.chapters && p.chapters[0] ? p.chapters[0].id : "";
      return `<a class="${p.id === paper.id ? "on" : ""}" href="#/paper/${p.id}/${first}">${esc(p.title)}</a>`;
    }).join("");
    const body = ch.kind === "code"
      ? `<pre class="codeblock">${(ch.body || []).map((t) => esc(t)).join("\n")}</pre>`
      : (ch.body || []).map((t) => `<p>${esc(t)}</p>`).join("");
    const i = chs.findIndex((x) => x.id === ch.id);
    const prev = i > 0 ? chs[i - 1] : null;
    const next = i >= 0 && i < chs.length - 1 ? chs[i + 1] : null;
    return `<div class="desk">
      <nav class="dnav" aria-label="논문">
        ${papersNav}
        <div class="sep"></div>
        ${nav}
      </nav>
      <article class="prose desk-body">
        <p class="meta">${esc(paper.title)} · ${ch.kind === "code" ? "코드" : "서술"}</p>
        <h1>${esc(ch.title)}</h1>
        ${body}
        <nav class="pager">
          ${prev
            ? `<a href="#/paper/${paper.id}/${prev.id}"><span class="dir">이전 장</span>${esc(prev.title)}</a>`
            : `<a href="#/paper"><span class="dir">이전</span>과정 목록</a>`}
          ${next
            ? `<a href="#/paper/${paper.id}/${next.id}" style="text-align:right"><span class="dir">다음 장</span>${esc(next.title)}</a>`
            : "<span></span>"}
        </nav>
      </article>
    </div>`;
  }

  function render() {
    route = parseHash();
    if (route.view === "stage" && (sys === "crypto" || sys === "stocks")) {
      route.side = sys;
    }
    drawChrome();
    if (route.view === "stage") main.innerHTML = stageView(route.id);
    else if (route.view === "desk") main.innerHTML = deskView();
    else if (route.view === "paper") main.innerHTML = paperView();
    else if (route.view === "plans") main.innerHTML = plansView();
    else if (route.view === "flow") main.innerHTML = flowView();
    else main.innerHTML = aimsView();

    if (route.view === "stage" && route.jump) {
      const el = document.getElementById("sec-" + route.jump);
      if (el) el.scrollIntoView({ block: "start" });
      else main.scrollTop = 0;
    } else if (route.view === "desk" && route.tab) {
      const el = document.getElementById("dx-anl-tabs");
      if (el) el.scrollIntoView({ block: "start" });
      else main.scrollTop = 0;
    } else {
      main.scrollTop = 0;
    }
  }

  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { location.hash = "#/home"; return; }
    if (e.key === "d" || e.key === "D") {
      location.hash = "#/desk/" + defaultDesk() + "/" + firstDeskPage(defaultDesk());
      return;
    }
    if (e.key === "p" || e.key === "P") { location.hash = "#/plans"; return; }
    if (e.key === "f" || e.key === "F") { location.hash = "#/flow"; return; }
    const i = route.view === "stage" ? A.STAGES.findIndex((s) => s.id === route.id) : -1;
    const side = route.side || defaultSide();
    if (e.key === "j" || e.key === "J") {
      if (route.view === "home" || route.view === "flow") location.hash = "#/stage/" + A.STAGES[0].id + "/" + side;
      else if (i >= 0 && i < A.STAGES.length - 1) location.hash = "#/stage/" + A.STAGES[i + 1].id + "/" + side;
    }
    if (e.key === "k" || e.key === "K") {
      if (i > 0) location.hash = "#/stage/" + A.STAGES[i - 1].id + "/" + side;
      else if (i === 0) location.hash = "#/home";
    }
  });
  window.addEventListener("hashchange", render);
  render();
})();
