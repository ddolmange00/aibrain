import { renderSpecimen, rendererExists } from "/renderers.js"

const state = {
  meta: null, examples: [], contracts: [], selectedId: "", view: "visual",
  inspector: "spec", width: "wide", query: "", group: "all", media: "visual",
  visualSource: "all", docsSource: "all", evidence: "all",
  visualItems: [], visualTotal: 0, visualNextOffset: null,
  docsItems: [], docsTotal: 0, docsNextOffset: null,
}

const groupGlyphs = { all: "ALL", motion: "M", screens: "S", experiments: "A/B", trust: "T", assets: "IMG" }
const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => [...document.querySelectorAll(selector)]
const number = (value) => new Intl.NumberFormat("ko-KR").format(Number(value ?? 0))
const escapeHtml = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;")
const safeUrl = (value) => {
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null } catch { return null }
}

let toastTimer
let frameTimer
let searchSerial = 0

function toast(message) {
  const element = $("#toast")
  element.textContent = message
  element.classList.add("is-visible")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => element.classList.remove("is-visible"), 2200)
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value)
  const textarea = document.createElement("textarea")
  textarea.value = value
  textarea.style.cssText = "position:fixed;opacity:0"
  document.body.append(textarea)
  textarea.select()
  document.execCommand("copy")
  textarea.remove()
}

async function request(pathname) {
  const response = await fetch(pathname, { cache: "no-store" })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.error ?? `${response.status} ${response.statusText}`)
  }
  return response.json()
}

function parseHash() {
  const [pathPart, queryPart = ""] = location.hash.replace(/^#\/?/, "").split("?")
  const parts = pathPart.split("/").filter(Boolean)
  const requested = parts[0] === "catalog" ? "docs" : parts[0]
  if (["visual", "gallery", "docs", "contracts"].includes(requested)) state.view = requested
  if (requested === "gallery" && parts[1]) state.selectedId = decodeURIComponent(parts[1])
  state.query = new URLSearchParams(queryPart).get("q") ?? ""
}

function updateHash() {
  const suffix = state.query ? `?q=${encodeURIComponent(state.query)}` : ""
  const path = state.view === "gallery" ? `gallery/${encodeURIComponent(state.selectedId)}` : state.view
  const next = `#/${path}${suffix}`
  if (location.hash !== next) history.replaceState({}, "", next)
}

async function loadAll({ preserveLists = false } = {}) {
  const [meta, examplesBody, contractsBody] = await Promise.all([request("/api/meta"), request("/api/examples"), request("/api/contracts")])
  state.meta = meta
  state.examples = examplesBody.examples.filter((item) => rendererExists(item.renderer))
  state.contracts = contractsBody.contracts
  if (!state.examples.some((item) => item.id === state.selectedId)) state.selectedId = state.examples[0]?.id ?? ""
  renderChrome()
  renderGallery()
  renderContracts()
  setPanelVisibility()
  if (!preserveLists || state.view === "visual") await loadVisual({ append: false })
  if (!preserveLists || state.view === "docs") await loadDocs({ append: false })
}

function sourceOptions({ visualOnly }) {
  return (state.meta?.sources ?? [])
    .filter((source) => !visualOnly || Number(source.mediaCount ?? 0) > 0)
    .map((source) => `<option value="${escapeHtml(source.id)}">${escapeHtml(source.name)} · ${number(visualOnly ? source.mediaCount : source.count)}</option>`)
    .join("")
}

function groupThumbnail(group) {
  const url = safeUrl(group.thumbnailUrl)
  return url && group.thumbnailKind === "image"
    ? `<img src="${escapeHtml(url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<span class="filter-glyph">${escapeHtml(groupGlyphs[group.id] ?? "UI")}</span>`
}

function renderChrome() {
  const meta = state.meta
  if (!meta) return
  $("#rail-total").textContent = number(meta.mediaCounts.visual)
  $("#rail-revision").textContent = `revision ${meta.revision.slice(0, 10)}`
  $("#stat-media").textContent = number(meta.mediaCounts.visual)
  $("#stat-sources").textContent = number(meta.itemCount)
  $("#stat-examples").textContent = number(meta.implementedCount)
  $("#stat-contracts").textContent = number(meta.contractCount)
  $("#visual-count").textContent = number(meta.mediaCounts.visual)
  $("#gallery-count").textContent = number(meta.implementedCount)
  $("#catalog-count").textContent = number(meta.itemCount)
  $("#contract-count").textContent = number(meta.contractCount)
  $("#video-count").textContent = number(meta.mediaCounts.video)
  $("#image-count").textContent = number(meta.mediaCounts.image)
  $("#category-nav").innerHTML = meta.visualGroups.map((group) => `<button class="category-button" type="button" data-group="${group.id}" aria-current="${state.view === "visual" && state.group === group.id ? "page" : "false"}"><span class="category-glyph">${escapeHtml(groupGlyphs[group.id] ?? "UI")}</span><span class="category-label"><strong>${escapeHtml(group.label)}</strong><small>${escapeHtml(group.description)}</small></span><span class="category-count">${number(group.count)}</span></button>`).join("")
  $("#visual-filter-rail").innerHTML = meta.visualGroups.map((group) => `<button class="visual-filter-card" type="button" data-group="${group.id}" aria-pressed="${state.group === group.id}">${groupThumbnail(group)}<span><strong>${escapeHtml(group.label)}</strong><small>${number(group.count)}개 · ${escapeHtml(group.description)}</small></span></button>`).join("")
  $$('[data-group]').forEach((button) => button.addEventListener("click", () => {
    state.group = button.dataset.group
    state.query = ""
    $("#global-query").value = ""
    setView("visual")
  }))
  const visualSource = $("#visual-source-filter")
  visualSource.innerHTML = `<option value="all">전체 출처</option>${sourceOptions({ visualOnly: true })}`
  visualSource.value = state.visualSource
  const docsSource = $("#source-filter")
  docsSource.innerHTML = `<option value="all">전체 출처</option>${sourceOptions({ visualOnly: false })}`
  docsSource.value = state.docsSource
}

function setPanelVisibility() {
  $$('[data-view]').forEach((button) => button.setAttribute("aria-selected", String(button.dataset.view === state.view)))
  $$(".view-panel").forEach((panel) => { panel.hidden = panel.id !== `${state.view}-view`; panel.classList.toggle("is-active", !panel.hidden) })
  const descriptions = {
    visual: "실제 이미지와 영상을 카테고리별로 보고 AIBRAIN ID를 선택합니다.",
    gallery: "대표님이 저장을 승인한 디자인만 독립 HTML과 구현 계약으로 확인합니다.",
    docs: "10,726건의 코드·스킬·방법론을 출처와 구현 계약으로 검색합니다.",
    contracts: "상태·접근성·반응형·모션의 구현 요구사항을 확인합니다.",
  }
  $("#mode-description").textContent = descriptions[state.view]
}

function setView(view) {
  state.view = view
  renderChrome()
  setPanelVisibility()
  updateHash()
  if (view === "visual") void loadVisual({ append: false })
  if (view === "gallery") renderGallery()
  if (view === "docs") void loadDocs({ append: false })
}

function mediaMarkup(item, { detail = false } = {}) {
  const mediaUrl = safeUrl(item.mediaUrl)
  const posterUrl = safeUrl(item.mediaPosterUrl)
  if (!mediaUrl) return `<div class="media-fallback"><strong>미디어 주소 없음</strong><span>자료·규격에서 내용을 확인하십시오.</span></div>`
  if (item.mediaKind === "video") return `<video src="${escapeHtml(mediaUrl)}"${posterUrl ? ` poster="${escapeHtml(posterUrl)}"` : ""} preload="metadata" playsinline muted loop referrerpolicy="no-referrer"${detail ? " controls" : ""}></video>`
  return `<img src="${escapeHtml(mediaUrl)}" alt="${detail ? escapeHtml(item.title) : ""}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
}

function visualCardHtml(item) {
  const sourceUrl = safeUrl(item.sourceUrl)
  const year = String(item.date ?? "").match(/\b(19|20)\d{2}\b/)?.[0] ?? "SOURCE"
  return `<article class="visual-card" data-kind="${escapeHtml(item.mediaKind)}"><button class="visual-open" type="button" data-open-item="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.title)} 상세 보기"><span class="visual-card-top"><span>${escapeHtml(year)}</span><strong>${escapeHtml(item.source)}</strong></span><span class="media-frame">${mediaMarkup(item)}<span class="media-loading">불러오는 중</span><span class="media-error">미디어를 표시하지 못했습니다</span>${item.mediaKind === "video" ? '<span class="play-badge" aria-hidden="true">▶</span>' : ""}</span><span class="visual-card-copy"><code>${escapeHtml(item.id)}</code><strong>${escapeHtml(item.title)}</strong></span></button><span class="visual-card-foot"><span>${escapeHtml(item.visualGroup)} · ${escapeHtml(item.mediaKind)}</span>${sourceUrl ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">원본 ↗</a>` : ""}</span></article>`
}

function bindMedia(scope = document) {
  scope.querySelectorAll(".media-frame img, .media-frame video").forEach((media) => {
    const frame = media.closest(".media-frame")
    const markReady = () => frame?.classList.add("is-loaded")
    const markError = () => frame?.classList.add("is-error")
    media.addEventListener(media.tagName === "VIDEO" ? "loadeddata" : "load", markReady, { once: true })
    media.addEventListener("error", markError, { once: true })
    if (media.tagName === "IMG" && media.complete) media.naturalWidth ? markReady() : markError()
    if (media.tagName === "VIDEO" && media.readyState >= 2) markReady()
  })
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  scope.querySelectorAll(".visual-open").forEach((button) => {
    const video = button.querySelector("video")
    if (!video) return
    const play = () => video.play().catch(() => {})
    const pause = () => video.pause()
    button.addEventListener("pointerenter", play); button.addEventListener("pointerleave", pause)
    button.addEventListener("focus", play); button.addEventListener("blur", pause)
  })
}

async function loadVisual({ append }) {
  if (!state.meta) return
  const offset = append ? state.visualNextOffset : 0
  if (append && offset === null) return
  const params = new URLSearchParams({ q: state.query, group: state.group, media: state.media, source: state.visualSource, offset: String(offset ?? 0), limit: "24" })
  $("#visual-result-count").textContent = "검색 중…"
  try {
    const result = await request(`/api/catalog?${params}`)
    state.visualItems = append ? [...state.visualItems, ...result.items] : result.items
    state.visualTotal = result.total
    state.visualNextOffset = result.nextOffset
    let docsFallbackTotal = 0
    if (!append && result.total === 0 && state.query) docsFallbackTotal = (await request(`/api/catalog?q=${encodeURIComponent(state.query)}&media=all&limit=1`)).total
    renderVisual(docsFallbackTotal)
  } catch (error) {
    $("#visual-grid").innerHTML = `<div class="empty-state"><strong>비주얼을 불러오지 못했습니다</strong><p>${escapeHtml(error.message)}</p><button class="quiet-button" type="button" data-retry-visual>다시 시도</button></div>`
    $("#visual-result-count").textContent = "불러오기 실패"
    $("[data-retry-visual]")?.addEventListener("click", () => void loadVisual({ append: false }))
  }
}

function renderVisual(docsFallbackTotal = 0) {
  $("#visual-result-count").textContent = `전체 ${number(state.visualTotal)}개 · 표시 ${number(state.visualItems.length)}개`
  $("#visual-grid").innerHTML = state.visualItems.length ? state.visualItems.map(visualCardHtml).join("") : `<div class="empty-state"><strong>일치하는 실제 미디어가 없습니다</strong><p>검색어를 줄이거나 다른 카테고리를 선택하십시오.${docsFallbackTotal ? `<br>자료·규격에는 ${number(docsFallbackTotal)}개가 있습니다.` : ""}</p><div>${docsFallbackTotal ? '<button class="primary-button" type="button" data-open-docs>자료·규격에서 보기</button>' : ""}<button class="quiet-button" type="button" data-clear-visual>검색·필터 지우기</button></div></div>`
  $("#visual-load-more").hidden = state.visualNextOffset === null
  bindMedia($("#visual-grid"))
  $$('[data-open-item]').forEach((button) => button.addEventListener("click", () => openVisualDetail(button.dataset.openItem)))
  $("[data-open-docs]")?.addEventListener("click", () => setView("docs"))
  $("[data-clear-visual]")?.addEventListener("click", clearVisualFilters)
}

async function openVisualDetail(id) {
  const item = state.visualItems.find((candidate) => candidate.id === id) ?? await request(`/api/catalog/item/${encodeURIComponent(id)}`)
  const dialog = $("#visual-detail")
  const sourceUrl = safeUrl(item.sourceUrl)
  $("#visual-detail-content").innerHTML = `<div class="detail-media media-frame">${mediaMarkup(item, { detail: true })}<span class="media-loading">불러오는 중</span><span class="media-error">원격 미디어를 불러오지 못했습니다. 원본 출처에서 확인하십시오.</span></div><div class="detail-copy"><div class="detail-kicker"><span>${escapeHtml(item.source)}</span><code>${escapeHtml(item.id)}</code></div><h2 id="visual-detail-title">${escapeHtml(item.title)}</h2><p>${escapeHtml(item.summary)}</p><div class="detail-actions"><button class="primary-button" type="button" data-copy-detail-id>ID 복사</button>${sourceUrl ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">원본 출처 열기 ↗</a>` : ""}</div><section><h3>태그</h3><div class="tag-row">${item.tags.slice(0, 14).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("") || "기록 없음"}</div></section><section><h3>구현 계약</h3><div class="tag-row">${item.contractRefs.map((ref) => `<code>${escapeHtml(ref)}</code>`).join("") || "연결 대기"}</div></section>${item.matchedExampleIds.length ? `<section><h3>연결된 AIBRAIN HTML</h3><div class="detail-related">${item.matchedExampleIds.map((exampleId) => `<button class="quiet-button" type="button" data-open-example="${escapeHtml(exampleId)}">${escapeHtml(exampleId)}</button>`).join("")}</div></section>` : ""}</div>`
  bindMedia(dialog)
  $("[data-copy-detail-id]")?.addEventListener("click", async () => { await copyText(item.id); toast(`${item.id} 복사 완료`) })
  dialog.querySelectorAll("[data-open-example]").forEach((button) => button.addEventListener("click", () => { dialog.close(); state.selectedId = button.dataset.openExample; state.query = ""; $("#global-query").value = ""; setView("gallery") }))
  if (!dialog.open) dialog.showModal()
}

function clearVisualFilters() {
  state.group = "all"; state.media = "visual"; state.visualSource = "all"; state.query = ""
  $("#global-query").value = ""; $("#visual-media-filter").value = "visual"
  renderChrome(); updateHash(); void loadVisual({ append: false })
}

function filteredExamples() {
  const query = state.query.trim().toLocaleLowerCase("en-US")
  if (!query) return state.examples
  const terms = query.split(/\s+/)
  return state.examples.filter((item) => terms.every((term) => [item.id, item.title, item.summary, item.family, ...item.tags, ...item.contractRefs].join(" ").toLocaleLowerCase("en-US").includes(term)))
}

function selectedExample(visible = filteredExamples()) {
  return visible.find((item) => item.id === state.selectedId) ?? visible[0] ?? null
}

function showFrameState(kind, title, message) {
  const status = $("#frame-status")
  const frame = $("#specimen-frame")
  status.hidden = false
  status.dataset.state = kind
  status.innerHTML = `${kind === "loading" ? '<span class="frame-spinner" aria-hidden="true"></span>' : ""}<strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)}</p>${kind === "empty" ? '<button class="primary-button" type="button" data-frame-visual>비주얼 탐색으로 이동</button>' : ""}${kind === "error" ? '<button class="quiet-button" type="button" data-frame-retry>다시 렌더링</button>' : ""}`
  frame.hidden = true
  $("[data-frame-visual]")?.addEventListener("click", () => { state.query = ""; $("#global-query").value = ""; setView("visual") })
  $("[data-frame-retry]")?.addEventListener("click", renderGallery)
}

function renderGallery() {
  const visible = filteredExamples()
  const selected = selectedExample(visible)
  $("#specimen-filter-result").textContent = `${number(visible.length)}개 표시`
  $("#specimen-strip").innerHTML = visible.length ? visible.map((item) => `<button class="specimen-tile" type="button" data-example="${item.id}" data-category="${item.category}" aria-current="${item.id === selected?.id}"><span class="tile-visual" aria-hidden="true"><iframe src="/examples/${encodeURIComponent(item.id)}.html" title="" tabindex="-1" scrolling="no" allow="" referrerpolicy="no-referrer"></iframe></span><span class="tile-copy"><code>${item.id}</code><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.family)}</span></span></button>`).join("") : `<div class="empty-state compact"><strong>아직 승인해 저장한 디자인이 없습니다</strong><p>프로젝트 중 대표님이 저장을 승인한 항목만 여기에 누적됩니다.</p></div>`
  $$('[data-example]').forEach((button) => button.addEventListener("click", () => selectExample(button.dataset.example)))
  if (!selected) {
    state.selectedId = ""
    $("#selected-id").textContent = "구현 대기"; $("#selected-title").textContent = "일치하는 HTML 예시가 없습니다"
    $("#selected-summary").textContent = "검색을 지우거나 비주얼 탐색에서 구현 대상을 고르십시오."
    $("#copy-id").disabled = true; $("#open-isolated").disabled = true
    $("#inspector-content").innerHTML = `<div class="empty-inspector">선택된 구현 규격이 없습니다.</div>`
    $("#specimen-frame").removeAttribute("src")
    showFrameState("empty", "승인 컬렉션이 비어 있습니다", "자동 생성하지 않습니다. 대표님이 저장을 승인한 디자인만 표시합니다.")
    return
  }
  state.selectedId = selected.id
  $("#copy-id").disabled = false; $("#open-isolated").disabled = false
  $("#selected-id").textContent = selected.id; $("#selected-title").textContent = selected.title; $("#selected-summary").textContent = selected.summary
  const frame = $("#specimen-frame")
  frame.dataset.width = state.width
  showFrameState("loading", "HTML 예시를 준비합니다", `${selected.id} 렌더러 응답을 확인하는 중입니다.`)
  clearTimeout(frameTimer)
  frame.src = `/examples/${encodeURIComponent(selected.id)}.html`
  frameTimer = setTimeout(() => showFrameState("error", "HTML 예시 응답이 없습니다", "렌더러를 다시 실행하거나 독립 HTML로 여십시오."), 4000)
  renderInspector(selected)
}

function selectExample(id) {
  state.selectedId = id; state.query = ""; $("#global-query").value = ""
  renderGallery(); updateHash()
  $(".gallery-workbench").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })
}

function renderInspector(example) {
  const content = $("#inspector-content")
  if (state.inspector === "code") {
    const code = renderSpecimen(example)
    content.innerHTML = `<div class="code-view"><button class="code-copy" type="button">HTML 복사</button><pre><code>${escapeHtml(code)}</code></pre></div>`
    $(".code-copy").addEventListener("click", async () => { await copyText(code); toast("HTML을 복사했습니다") })
    return
  }
  if (state.inspector === "source") {
    content.innerHTML = `<section class="inspector-block"><h3>차용한 원본 근거</h3><p>표면을 복제하지 않고 topology·state·motion 역할만 사용합니다.</p></section><section class="inspector-block">${example.sourceRefs.map((ref) => `<button class="source-link" type="button" data-source-ref="${escapeHtml(ref)}"><span>${escapeHtml(ref)}</span><code>자료·규격에서 이 ID 찾기</code></button>`).join("")}</section><section class="inspector-block"><h3>구현 계약</h3><div class="tag-row">${example.contractRefs.map((ref) => `<code>${escapeHtml(ref)}</code>`).join("")}</div></section>`
    $$('[data-source-ref]').forEach((button) => button.addEventListener("click", () => openDocsQuery(button.dataset.sourceRef)))
    return
  }
  const spec = example.spec
  const list = (title, items) => `<section class="inspector-block"><h3>${title}</h3><ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>`
  content.innerHTML = `<section class="inspector-block"><div class="spec-pair"><span>사용할 때</span><p>${escapeHtml(spec.useWhen)}</p></div><div class="spec-pair"><span>사용하지 않을 때</span><p>${escapeHtml(spec.avoidWhen)}</p></div><div class="spec-pair"><span>모션</span><p>${escapeHtml(spec.motion)}</p></div></section>${list("구조", spec.anatomy)}${list("규격", spec.dimensions)}${list("상태", spec.states)}${list("키보드", spec.keyboard)}${list("반응형", spec.responsive)}${list("접근성", spec.accessibility)}<section class="inspector-block"><h3>토큰</h3><div class="tag-row">${spec.tokens.map((token) => `<code>${escapeHtml(token)}</code>`).join("")}</div></section>`
}

function openDocsQuery(query) { state.query = query; $("#global-query").value = query; setView("docs") }

function docsItemHtml(item) {
  const sourceUrl = safeUrl(item.sourceUrl)
  return `<article class="catalog-item"><div class="catalog-source"><span>${escapeHtml(item.source)}</span><code>${escapeHtml(item.id)}</code><small>${escapeHtml(item.evidenceTier)}</small></div><div class="catalog-copy"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary)}</p><div class="catalog-contracts">${item.contractRefs.slice(0, 6).map((ref) => `<code class="contract-code">${escapeHtml(ref)}</code>`).join("")}</div></div><div class="catalog-actions"><span>${item.matchedExampleIds.length ? `승인 저장 ${item.matchedExampleIds.join(", ")}` : "승인 컬렉션에 저장되지 않음"}</span><div class="catalog-action-row">${item.matchedExampleIds.length ? `<button class="quiet-button" type="button" data-open-example="${item.matchedExampleIds[0]}">승인 컬렉션</button>` : ""}${sourceUrl ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">원본 출처 ↗</a>` : ""}</div></div></article>`
}

async function loadDocs({ append }) {
  if (!state.meta) return
  const offset = append ? state.docsNextOffset : 0
  if (append && offset === null) return
  const params = new URLSearchParams({ q: state.query, media: "all", source: state.docsSource, evidence: state.evidence, offset: String(offset ?? 0), limit: "30" })
  $("#catalog-result-count").textContent = "검색 중…"
  try {
    const result = await request(`/api/catalog?${params}`)
    state.docsItems = append ? [...state.docsItems, ...result.items] : result.items
    state.docsTotal = result.total; state.docsNextOffset = result.nextOffset
    renderDocs()
  } catch (error) {
    $("#catalog-list").innerHTML = `<div class="empty-state"><strong>자료를 불러오지 못했습니다</strong><p>${escapeHtml(error.message)}</p></div>`
    $("#catalog-result-count").textContent = "검색 실패"
  }
}

function renderDocs() {
  $("#catalog-result-count").textContent = `전체 ${number(state.docsTotal)}개 · 표시 ${number(state.docsItems.length)}개`
  $("#catalog-list").innerHTML = state.docsItems.length ? state.docsItems.map(docsItemHtml).join("") : `<div class="empty-state"><strong>일치하는 자료가 없습니다</strong><p>ID, 제품명, 과업 또는 상태를 다시 입력하십시오.</p></div>`
  $("#load-more").hidden = state.docsNextOffset === null
  $$('[data-open-example]').forEach((button) => button.addEventListener("click", () => { state.selectedId = button.dataset.openExample; state.query = ""; $("#global-query").value = ""; setView("gallery") }))
}

function renderContracts() {
  $("#contract-index").innerHTML = state.contracts.map((contract) => `<article class="contract-entry"><code>${escapeHtml(contract.id)}</code><h3>${escapeHtml(contract.kind)}</h3><p>${escapeHtml(contract.use_when)}</p><dl><div><dt>차용</dt><dd>${escapeHtml(contract.borrow)}</dd></div><div><dt>비복제</dt><dd>${escapeHtml(contract.do_not_copy)}</dd></div><div><dt>상태</dt><dd>${escapeHtml((contract.states ?? []).slice(0, 5).join(" · "))}</dd></div></dl></article>`).join("")
}

async function routeSearch() {
  const query = $("#global-query").value.trim()
  state.query = query
  const serial = ++searchSerial
  if (!query) {
    updateHash()
    if (state.view === "gallery") renderGallery()
    else if (state.view === "docs") void loadDocs({ append: false })
    else setView("visual")
    return
  }
  const exact = state.examples.find((item) => item.id.toLocaleLowerCase("en-US") === query.toLocaleLowerCase("en-US"))
  if (exact) { state.selectedId = exact.id; setView("gallery"); return }
  try {
    const visual = await request(`/api/catalog?q=${encodeURIComponent(query)}&media=visual&limit=1`)
    if (serial !== searchSerial) return
    state.group = "all"
    if (visual.total > 0) setView("visual"); else setView("docs")
  } catch (error) { if (serial === searchSerial) toast(`검색 실패: ${error.message}`) }
}

function bindEvents() {
  $$('[data-view]').forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.view === "gallery" && state.query && !state.examples.some((item) => item.id === state.query)) { state.query = ""; $("#global-query").value = "" }
    setView(button.dataset.view)
  }))
  $$('[data-inspector]').forEach((button) => button.addEventListener("click", () => { state.inspector = button.dataset.inspector; $$('[data-inspector]').forEach((item) => item.setAttribute("aria-selected", String(item === button))); const selected = selectedExample(); if (selected) renderInspector(selected) }))
  $$('[data-width]').forEach((button) => button.addEventListener("click", () => { state.width = button.dataset.width; $$('[data-width]').forEach((item) => item.setAttribute("aria-pressed", String(item === button))); $("#specimen-frame").dataset.width = state.width }))
  $("#copy-id").addEventListener("click", async () => { if (!state.selectedId) return; await copyText(state.selectedId); toast(`${state.selectedId} 복사 완료`) })
  $("#open-isolated").addEventListener("click", () => { if (state.selectedId) window.open(`/examples/${encodeURIComponent(state.selectedId)}.html`, "_blank", "noopener") })
  $("#replay-preview").addEventListener("click", () => { const selected = selectedExample(); if (selected) renderGallery() })
  $("#refresh-button").addEventListener("click", async () => { await loadAll(); toast("최신 정본을 다시 읽었습니다") })
  $("#global-search-form").addEventListener("submit", (event) => { event.preventDefault(); void routeSearch() })
  let searchTimer
  let composing = false
  const queryInput = $("#global-query")
  queryInput.addEventListener("compositionstart", () => { composing = true })
  queryInput.addEventListener("compositionend", () => { composing = false; clearTimeout(searchTimer); searchTimer = setTimeout(() => void routeSearch(), 120) })
  queryInput.addEventListener("input", () => { if (composing) return; clearTimeout(searchTimer); searchTimer = setTimeout(() => void routeSearch(), 260) })
  $("#visual-media-filter").addEventListener("change", (event) => { state.media = event.currentTarget.value; void loadVisual({ append: false }) })
  $("#visual-source-filter").addEventListener("change", (event) => { state.visualSource = event.currentTarget.value; void loadVisual({ append: false }) })
  $("#visual-clear-filters").addEventListener("click", clearVisualFilters)
  $("#visual-load-more").addEventListener("click", () => void loadVisual({ append: true }))
  $("#source-filter").addEventListener("change", (event) => { state.docsSource = event.currentTarget.value; void loadDocs({ append: false }) })
  $("#evidence-filter").addEventListener("change", (event) => { state.evidence = event.currentTarget.value; void loadDocs({ append: false }) })
  $("#clear-filters").addEventListener("click", () => { state.docsSource = "all"; state.evidence = "all"; state.query = ""; $("#global-query").value = ""; $("#evidence-filter").value = "all"; renderChrome(); updateHash(); void loadDocs({ append: false }) })
  $("#load-more").addEventListener("click", () => void loadDocs({ append: true }))
  $("#visual-detail-close").addEventListener("click", () => $("#visual-detail").close())
  $("#visual-detail").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close() })
  // 준비 신호는 스펙시멘 스크립트가 보낸다. 신호가 없어도 문서가 실제로 로드되면
  // 화면은 보여 준다 — 정적 위젯은 스크립트 없이도 완성된 렌더이기 때문이다.
  $("#specimen-frame").addEventListener("load", () => { const frame = $("#specimen-frame"); if (!frame.getAttribute("src")) return; clearTimeout(frameTimer); $("#frame-status").hidden = true; frame.hidden = false })
  window.addEventListener("message", (event) => { const frame = $("#specimen-frame"); if (event.source !== frame.contentWindow || event.data?.type !== "aibrain:specimen-ready") return; clearTimeout(frameTimer); $("#frame-status").hidden = true; frame.hidden = false })
  document.addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase("en-US") === "k") { event.preventDefault(); queryInput.focus(); queryInput.select() } if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { event.preventDefault(); queryInput.focus() } })
  window.addEventListener("hashchange", () => { parseHash(); queryInput.value = state.query; renderChrome(); setPanelVisibility(); if (state.view === "visual") void loadVisual({ append: false }); if (state.view === "gallery") renderGallery(); if (state.view === "docs") void loadDocs({ append: false }) })
}

function connectLiveReload() {
  const events = new EventSource("/events")
  events.addEventListener("ready", () => { $("#live-state").classList.remove("is-error"); $("#live-state").innerHTML = "<i></i>실시간 동기화" })
  events.addEventListener("catalog", async () => { await loadAll({ preserveLists: false }); toast("정본 변경을 실시간 반영했습니다") })
  events.addEventListener("reload", () => location.reload())
  events.onerror = () => { $("#live-state").classList.add("is-error"); $("#live-state").innerHTML = "<i></i>연결 재시도 중" }
}

parseHash()
$("#global-query").value = state.query
bindEvents()
connectLiveReload()
loadAll().catch((error) => {
  $("#visual-grid").innerHTML = `<div class="empty-state"><strong>아카이브를 시작하지 못했습니다</strong><p>${escapeHtml(error.message)}</p><button class="quiet-button" type="button" onclick="location.reload()">다시 불러오기</button></div>`
  $("#live-state").classList.add("is-error")
})
