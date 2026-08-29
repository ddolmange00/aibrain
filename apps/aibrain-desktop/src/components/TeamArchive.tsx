import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { convertFileSrc } from "@tauri-apps/api/core"
import { Archive, BookOpen, Database, FileStack, LoaderCircle, Search, ShieldCheck, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import type { TeamArchiveItem, TeamArchivePage, TeamArchiveResponse } from "@/lib/types"

function depthFor(nodeId: string, archive: TeamArchiveResponse) {
  let depth = 0
  let node = archive.profile.nodes.find((candidate) => candidate.id === nodeId)
  const seen = new Set<string>()
  while (node?.parentId && !seen.has(node.parentId)) {
    seen.add(node.parentId); depth += 1
    node = archive.profile.nodes.find((candidate) => candidate.id === node?.parentId)
  }
  return depth
}

function ArchiveMedia({ item }: { item: TeamArchiveItem }) {
  if (item.localMediaUrl && item.mediaKind === "image") return <img src={convertFileSrc(item.localMediaUrl)} alt={`${item.title} 로컬 아카이브`} loading="lazy" />
  if (item.localMediaUrl && item.mediaKind === "video") return <video src={convertFileSrc(item.localMediaUrl)} controls preload="metadata" />
  return null
}

function classificationLabel(value: string) {
  if (value === "heuristic-v1") return "자동 분류"
  if (value === "explicit-membership") return "명시 연결"
  return value || "분류 방식 미기록"
}

function reviewLabel(value: string) {
  if (value === "candidate") return "자동 분류 후보"
  if (value === "catalog-reviewed") return "카탈로그 검토 표본"
  if (value === "reviewed") return "기존 검토 상태(reviewed)"
  return value || "검토 상태 미기록"
}

function reviewEvidenceLabel(value: string) {
  return value === "catalog-reviewed" || value === "reviewed" ? "검토자·검토 시각 미기록" : ""
}

type ArchiveLocation =
  | { kind: "archive"; nodeId: string; itemId: string }
  | { kind: "team-root" }
  | { kind: "outside" }

function archiveLocation(teamId: string): ArchiveLocation {
  if (typeof window === "undefined") return { kind: "outside" }
  if (window.location.hash === `#/teams/${teamId}`) return { kind: "team-root" }
  const match = new RegExp(`^#/teams/${teamId}/archive/([a-z0-9-]+)(?:/([^/?#]+))?$`).exec(window.location.hash)
  if (!match) return { kind: "outside" }
  try { return { kind: "archive", nodeId: match[1], itemId: match[2] ? decodeURIComponent(match[2]) : "" } }
  catch { return { kind: "outside" } }
}

export function TeamArchive({ teamId, onOpenDocument }: { teamId: string; onOpenDocument: (path: string) => void }) {
  const [archive, setArchive] = useState<TeamArchiveResponse | null>(null)
  const [activeNode, setActiveNode] = useState("")
  const [page, setPage] = useState<TeamArchivePage | null>(null)
  const [selectedItem, setSelectedItem] = useState<TeamArchiveItem | null>(null)
  const [filter, setFilter] = useState("")
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState("")
  const generation = useRef(0)
  const detailGeneration = useRef(0)
  const closeButton = useRef<HTMLButtonElement | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const activeNodeState = useRef("")
  const pageState = useRef<TeamArchivePage | null>(null)
  const lastSyncedHash = useRef("")

  useEffect(() => {
    activeNodeState.current = activeNode
    pageState.current = page
  }, [activeNode, page])

  async function browse(nodeId: string, cursor?: string, updateRoute = true): Promise<boolean> {
    const request = ++generation.current
    setBusy(true); setError("")
    if (!cursor) {
      detailGeneration.current += 1
      setActiveNode(nodeId); setPage(null); setFilter(""); setSelectedItem(null)
      if (updateRoute) {
        window.history.pushState({ aibrainArchive: true }, "", `#/teams/${teamId}/archive/${nodeId}`)
        lastSyncedHash.current = window.location.hash
      }
    }
    try {
      const result = await api.browseTeamArchive(teamId, nodeId, 24, cursor)
      if (request !== generation.current || result.teamId !== teamId || result.nodeId !== nodeId) return false
      setPage((current) => cursor && current ? { ...result, items: [...current.items, ...result.items] } : result)
      return true
    } catch (reason) {
      if (request === generation.current) setError(String(reason))
      return false
    } finally {
      if (request === generation.current) setBusy(false)
    }
  }

  async function loadRoute(nodeId: string, itemId = "", updateRoute = false) {
    const loaded = await browse(nodeId, undefined, updateRoute)
    if (!loaded || !itemId) return
    const request = ++detailGeneration.current
    try {
      const item = await api.teamArchiveItem(teamId, nodeId, itemId)
      const route = archiveLocation(teamId)
      if (request === detailGeneration.current && route.kind === "archive" && route.nodeId === nodeId && route.itemId === itemId) setSelectedItem(item)
    } catch (reason) {
      if (request === detailGeneration.current) setError(String(reason))
    }
  }

  useEffect(() => {
    const request = ++generation.current
    setArchive(null); setPage(null); setSelectedItem(null); setActiveNode(""); setFilter(""); setError(""); setBusy(true)
    api.teamArchive(teamId).then(async (result) => {
      if (request !== generation.current || result.profile.teamId !== teamId) return
      setArchive(result)
      const route = archiveLocation(teamId)
      const validRoute = route.kind === "archive" && result.profile.nodes.some((node) => node.id === route.nodeId) ? route : null
      const nodeId = validRoute?.nodeId ?? result.profile.defaultNode
      if (!validRoute) window.history.replaceState({ aibrainArchive: true }, "", `#/teams/${teamId}/archive/${nodeId}`)
      lastSyncedHash.current = window.location.hash
      await loadRoute(nodeId, validRoute?.itemId)
    }).catch((reason) => { if (request === generation.current) { setError(String(reason)); setBusy(false) } })
    return () => { generation.current += 1; detailGeneration.current += 1 }
  }, [teamId])

  useEffect(() => {
    if (!archive) return
    const syncRoute = () => {
      if (lastSyncedHash.current === window.location.hash) return
      lastSyncedHash.current = window.location.hash
      const route = archiveLocation(teamId)
      if (route.kind !== "archive") {
        generation.current += 1
        detailGeneration.current += 1
        setBusy(false)
        setSelectedItem(null)
        return
      }
      if (!archive.profile.nodes.some((node) => node.id === route.nodeId)) {
        window.history.replaceState({ aibrainArchive: true }, "", `#/teams/${teamId}/archive/${archive.profile.defaultNode}`)
        lastSyncedHash.current = window.location.hash
        void loadRoute(archive.profile.defaultNode)
        return
      }
      if (!route.itemId && route.nodeId === activeNodeState.current && pageState.current) {
        detailGeneration.current += 1
        setSelectedItem(null)
        return
      }
      void loadRoute(route.nodeId, route.itemId)
    }
    window.addEventListener("popstate", syncRoute)
    window.addEventListener("hashchange", syncRoute)
    return () => {
      window.removeEventListener("popstate", syncRoute)
      window.removeEventListener("hashchange", syncRoute)
    }
  }, [archive, teamId])

  function openItem(item: TeamArchiveItem, trigger: HTMLElement) {
    detailGeneration.current += 1
    returnFocus.current = trigger
    window.history.pushState({ aibrainArchiveItem: true }, "", `#/teams/${teamId}/archive/${activeNode}/${encodeURIComponent(item.id)}`)
    lastSyncedHash.current = window.location.hash
    setSelectedItem(item)
  }

  function closeItem() {
    const route = archiveLocation(teamId)
    detailGeneration.current += 1
    if (route.kind === "archive" && route.itemId && window.history.state?.aibrainArchiveItem) window.history.back()
    else {
      if (route.kind === "archive" && route.itemId) {
        window.history.replaceState({ aibrainArchive: true }, "", `#/teams/${teamId}/archive/${route.nodeId}`)
        lastSyncedHash.current = window.location.hash
      }
      setSelectedItem(null)
    }
  }

  useEffect(() => {
    if (!selectedItem) return
    closeButton.current?.focus()
    const onKeyDown = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") closeItem() }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      const target = returnFocus.current
      if (target?.isConnected) target.focus()
    }
  }, [selectedItem])

  const active = archive?.profile.nodes.find((node) => node.id === activeNode)
  const localGallery = archive?.profile.nodes.find((node) => node.id === "offline-ready")
  const visibleItems = useMemo(() => {
    const needle = filter.trim().toLocaleLowerCase()
    if (!needle) return page?.items ?? []
    return (page?.items ?? []).filter((item) => [item.title, item.summary, item.source, ...item.tags].join(" ").toLocaleLowerCase().includes(needle))
  }, [filter, page])
  const nodesByParent = useMemo(() => {
    const grouped = new Map<string, TeamArchiveResponse["profile"]["nodes"]>()
    for (const node of archive?.profile.nodes ?? []) {
      const parent = node.parentId ?? ""
      grouped.set(parent, [...(grouped.get(parent) ?? []), node])
    }
    return grouped
  }, [archive])

  function navigationLevel(parentId: string | null = null): ReactNode {
    const children = nodesByParent.get(parentId ?? "") ?? []
    if (children.length === 0) return null
    return <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{children.map((node) => <li key={node.id}>
      <button aria-current={activeNode === node.id ? "page" : undefined} className={activeNode === node.id ? "active" : ""} style={{ width: "100%", paddingLeft: `${14 + depthFor(node.id, archive!) * 18}px` }} onClick={() => void browse(node.id)} aria-label={`${node.label} 아카이브 열기`}>
        <span>{node.label}</span><small>{node.itemCount.toLocaleString()}</small>
      </button>
      {navigationLevel(node.id)}
    </li>)}</ul>
  }

  if (!archive && busy) return <div className="map-loading"><LoaderCircle className="animate-spin" />팀 전용 아카이브를 읽는 중입니다</div>
  if (!archive) return <div className="error-banner"><span>{error || "팀 아카이브를 열 수 없습니다"}</span></div>

  return <section className="team-archive" aria-label={archive.profile.title}>
    <header className="archive-header">
      <div><span>TEAM-SPECIFIC ARCHIVE</span><h2>{archive.profile.title}</h2><p>{archive.profile.description}</p></div>
      <div className="archive-truth"><ShieldCheck /><div><strong>로컬 우선·권리 게이트</strong><span>원격 링크 fallback 없음 · 정본 {archive.sourcePath}</span></div></div>
    </header>
    <div className="archive-shell">
      <aside className="archive-sidebar">
        <div className="archive-sidebar-title"><Archive /><strong>분류</strong><Badge variant="outline">{archive.profile.nodes.length}</Badge></div>
        <nav aria-label={`${archive.profile.title} 분류`}>{navigationLevel()}</nav>
      </aside>
      <div className="archive-browser">
        <div className="archive-browser-head">
          <div><span>{archive.profile.title}</span><h3>{active?.label ?? activeNode}</h3><p>{active?.description}</p></div>
          <label className="archive-filter"><Search /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="현재 불러온 카드 안에서 필터" /></label>
        </div>
        <div className="archive-status-strip">
          <span><Database />전체 {page?.totalCount ?? active?.itemCount ?? 0}개 · 로드 {page?.items.length ?? 0}개 · 현재 필터 표시 {visibleItems.length}개</span><span>이 분류의 검증된 로컬 자산 {page?.localAssetCount ?? active?.localReadyCount ?? 0}개</span>
          {teamId === "uiux-production" && <span className="archive-rights-note">권리 미확인 자료는 메타데이터만 표시</span>}
          {teamId === "uiux-production" && activeNode !== "offline-ready" && (page?.localAssetCount ?? active?.localReadyCount ?? 0) === 0 && (localGallery?.localReadyCount ?? 0) > 0 &&
            <button type="button" className="archive-local-gallery-link" onClick={() => void browse("offline-ready")}>검증된 로컬 이미지 {localGallery!.localReadyCount.toLocaleString()}개 보기</button>}
        </div>
        {error && <div className="error-banner"><span>{error}</span></div>}
        {busy && !page ? <div className="map-loading"><LoaderCircle className="animate-spin" />{active?.label ?? "분류"} 자료를 구성하는 중입니다</div>
          : visibleItems.length === 0 ? <div className="archive-empty"><FileStack /><h3>이 분류에 연결된 로컬 자료가 없습니다</h3><p>빈 분류를 다른 팀의 디자인 자료로 채우지 않습니다. 해당 팀의 검증 자료가 연결될 때 여기에 누적됩니다.</p></div>
          : <div className="archive-card-grid">{visibleItems.map((item) => <article className="archive-card" key={item.id}>
              {item.localMediaUrl && <div className="archive-card-media"><ArchiveMedia item={item} /><Badge>{item.downloadStatus === "local-document" ? "로컬 문서" : item.downloadStatus}</Badge></div>}
              <div className="archive-card-copy"><div className="archive-card-badges"><Badge variant="outline">{item.itemKind}</Badge><Badge variant="outline">{item.rightsStatus}</Badge><Badge variant="outline">{classificationLabel(item.classification)}</Badge><Badge variant="outline">{reviewLabel(item.reviewStatus)}</Badge>{reviewEvidenceLabel(item.reviewStatus) && <Badge variant="outline">{reviewEvidenceLabel(item.reviewStatus)}</Badge>}</div>{item.downloadStatus === "metadata-only" && <div className="archive-media-status">미디어 미보관 · 메타데이터만 제공</div>}<h4>{item.title}</h4><p>{item.summary}</p><div className="resource-tags">{item.tags.slice(0, 6).map((tag) => <span key={tag}>{tag}</span>)}</div><Button type="button" variant="outline" aria-label={`${item.title} 상세 보기`} onClick={(event) => openItem(item, event.currentTarget)}>상세 보기</Button></div>
            </article>)}</div>}
        {page?.nextCursor && <Button variant="outline" disabled={busy} onClick={() => void browse(activeNode, page.nextCursor!)}>{busy ? <LoaderCircle className="animate-spin" /> : null}더 보기</Button>}
      </div>
    </div>
    {selectedItem && <aside className={`archive-detail${selectedItem.localMediaUrl ? "" : " archive-detail-metadata"}`} aria-label={`${selectedItem.title} 상세`}>
      <button ref={closeButton} className="archive-detail-close" onClick={closeItem} aria-label="상세 닫기"><X /></button>
      <ArchiveMedia item={selectedItem} />
      <div className="archive-detail-copy"><span>{archive.profile.title} · {active?.label}</span><h3>{selectedItem.title}</h3><p>{selectedItem.summary}</p>
        {selectedItem.downloadStatus === "metadata-only" && <div className="archive-detail-media-status">이 자료는 분류와 설명만 보관되어 있으며, 표시할 로컬 미디어는 없습니다.</div>}
        <dl><div><dt>자료 유형</dt><dd>{selectedItem.itemKind}</dd></div><div><dt>분류 방식</dt><dd>{classificationLabel(selectedItem.classification)}</dd></div><div><dt>분류 검토</dt><dd>{reviewLabel(selectedItem.reviewStatus)}</dd></div>{reviewEvidenceLabel(selectedItem.reviewStatus) && <div><dt>검토 증거</dt><dd>{reviewEvidenceLabel(selectedItem.reviewStatus)}</dd></div>}<div><dt>권리 상태</dt><dd>{selectedItem.rightsStatus}</dd></div><div><dt>보관 상태</dt><dd>{selectedItem.downloadStatus}</dd></div><div><dt>출처</dt><dd>{selectedItem.source}</dd></div></dl>
        <div className="resource-tags">{selectedItem.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        {selectedItem.canonicalRef && <button className="canonical-ref" onClick={() => onOpenDocument(selectedItem.canonicalRef!)}><BookOpen />로컬 정본 열기</button>}
      </div>
    </aside>}
  </section>
}
