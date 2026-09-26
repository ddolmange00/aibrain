import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowUpRight, BookOpen, Bell, CheckCircle2, ChevronRight,
  Database, ExternalLink, FileSearch, Inbox, Layers3, Link2,
  AlertTriangle, LoaderCircle, MessageSquareText, Plus, RefreshCw, Search, Send,
  ShieldCheck, Sparkles,
} from "lucide-react"
import { openUrl } from "@tauri-apps/plugin-opener"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { TooltipProvider } from "@/components/ui/tooltip"
import { api } from "@/lib/api"
import type { AnswerResponse, DashboardStats, InboxItem, QueueItem, SearchResponse, SearchResult } from "@/lib/types"
import "./App.css"
import "./library.css"
import { resetDocumentIndex } from "@/components/OperatingManual"

const DocumentDrawer = lazy(() => import("@/components/DocumentDrawer").then((module) => ({ default: module.DocumentDrawer })))
const Bookshelf = lazy(() => import("@/components/Bookshelf").then((m) => ({ default: m.Bookshelf })))
const ManagementRoom = lazy(() => import("@/components/ManagementRoom").then((m) => ({ default: m.ManagementRoom })))

type View = "home" | "manage" | "ask" | "explore" | "inbox" | "queue"

export function routeFromHash(hash: string): { view: View; redirectTo?: string } | null {
  const direct: Record<string, View> = { "#/library": "home", "#/manage": "manage", "#/inbox": "inbox", "#/explore": "explore", "#/ask": "ask", "#/queue": "queue" }
  if (direct[hash]) return { view: direct[hash] }
  if (hash === "#/map") return { view: "home", redirectTo: "#/library" }
  if (hash === "#/teams" || hash.startsWith("#/teams/")) return { view: "manage", redirectTo: "#/manage" }
  return null
}

function currentRoute() {
  if (typeof window === "undefined") return null
  return routeFromHash(window.location.hash)
}

const nav = [
  { id: "home" as const, label: "나의 서재", icon: BookOpen },
  { id: "manage" as const, label: "관리실", icon: Layers3 },
  { id: "ask" as const, label: "AI에게 질문", icon: MessageSquareText },
  { id: "explore" as const, label: "자료 탐색", icon: FileSearch },
  { id: "inbox" as const, label: "수집함", icon: Inbox },
  { id: "queue" as const, label: "처리 대기열", icon: Database },
]

const prompts = [
  "기획서 작성은 어떻게 해야 해?",
  "클로드 전역 지침 프롬프트를 알려줘",
  "디자인을 강화하는 스킬 목록과 용도를 설명해줘",
  "aibrain에 저장된 투자 자료는 어떤 종류가 있어?",
]

function formatDate(value?: string) {
  if (!value) return "기록 없음"
  return new Intl.DateTimeFormat("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value))
}

function SourceCard({ result, index, onOpen }: { result: SearchResult; index?: number; onOpen: (path: string) => void }) {
  return (
    <button className="source-card" onClick={() => onOpen(result.path)}>
      <div className="flex min-w-0 items-center gap-2">
        {index !== undefined && <span className="source-index">S{index + 1}</span>}
        <Badge variant="secondary">{result.kind}</Badge>
        <Badge variant="outline" className="source-trust">{result.trustClass}</Badge>
        <span className="source-lifecycle">{result.lifecycleStatus}</span>
        <span className="truncate text-xs text-muted-foreground">{result.path}</span>
      </div>
      <h3>{result.heading || result.title}</h3>
      <p>{result.snippet}</p>
      <span className="source-open">원문 읽기 <ArrowUpRight size={13} /></span>
    </button>
  )
}

function retrievalLabel(mode: DashboardStats["retrievalMode"] | SearchResponse["retrievalMode"]) {
  if (mode === "hybrid") return "검증된 혼합 검색"
  if (mode === "hybrid-partial") return "부분 혼합 검색"
  return "어휘 검색만"
}

function RetrievalHealth({ value, compact = false }: {
  value: Pick<SearchResponse, "retrievalMode" | "degradedReason" | "embeddingIdentity">
  compact?: boolean
}) {
  const degraded = value.retrievalMode !== "hybrid" || Boolean(value.degradedReason)
  return (
    <div className={`retrieval-health${degraded ? " degraded" : ""}${compact ? " compact" : ""}`} role="status" aria-live="polite">
      {degraded ? <AlertTriangle aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
      <div><strong>{retrievalLabel(value.retrievalMode)}</strong>{value.degradedReason && <span>{value.degradedReason}</span>}</div>
      {value.embeddingIdentity && <code title={value.embeddingIdentity.modelDigest}>{value.embeddingIdentity.model} · {value.embeddingIdentity.modelDigest.slice(0, 10)}</code>}
    </div>
  )
}

function App() {
  const initialRoute = currentRoute()
  const [view, setView] = useState<View>(initialRoute?.view ?? "home")
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [libraryRevision, setLibraryRevision] = useState(0)
  const [query, setQuery] = useState("")
  const [globalQuery, setGlobalQuery] = useState("")
  const globalSearchRef = useRef<HTMLInputElement>(null)
  const searchSequence = useRef(0)
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null)
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState<AnswerResponse | null>(null)
  const [queueKind, setQueueKind] = useState("url")
  const [queueValue, setQueueValue] = useState("")
  const [openDocument, setOpenDocument] = useState<string | null>(null)
  const [inbox, setInbox] = useState<InboxItem[] | null>(null)
  const [inboxCategory, setInboxCategory] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError("")
    try { const [dashboard, items] = await Promise.all([api.dashboard(), api.queue()]); setStats(dashboard); setQueue(items) }
    catch (reason) { setError(String(reason)) }
    finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); globalSearchRef.current?.focus() } }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    const syncRoute = () => {
      const route = currentRoute()
      setView(route?.view ?? "home")
      if (route?.redirectTo) window.history.replaceState({ aibrainView: route.view }, "", route.redirectTo)
    }
    syncRoute()
    window.addEventListener("popstate", syncRoute)
    window.addEventListener("hashchange", syncRoute)
    return () => { window.removeEventListener("popstate", syncRoute); window.removeEventListener("hashchange", syncRoute) }
  }, [])

  function navigateView(next: View) {
    setView(next)
    const target = next === "home" ? "library" : next
    window.history.pushState({ aibrainView: next }, "", `#/${target}`)
  }

  async function refreshAll() {
    setBusy(true); setError(""); setNotice("")
    try {
      const result = await api.dashboard()
      resetDocumentIndex()
      setStats(result)
      setLibraryRevision((value) => value + 1)
      setNotice("문서 목록을 다시 읽었습니다. 의미 색인 생성이나 모델 답변은 실행하지 않았습니다.")
      setInbox(null)
    }
    catch (reason) { setError(String(reason)) }
    finally { setBusy(false) }
  }

  async function runFullSearch(value: string) {
    const cleaned = value.trim()
    if (!cleaned) return
    const sequence = ++searchSequence.current
    setQuery(cleaned); setGlobalQuery(cleaned); navigateView("explore"); setBusy(true); setError("")
    try { const result = await api.search(cleaned); if (sequence === searchSequence.current) setSearchResponse(result) }
    catch (reason) { if (sequence === searchSequence.current) setError(String(reason)) }
    finally { if (sequence === searchSequence.current) setBusy(false) }
  }
  async function search() { await runFullSearch(query) }

  async function ask(value = question) {
    if (!value.trim()) return
    setQuestion(value); setBusy(true); setError(""); setAnswer(null); setView("ask")
    try { setAnswer(await api.ask(value)) }
    catch (reason) { setError(String(reason)) }
    finally { setBusy(false) }
  }

  async function enqueue() {
    if (!queueValue.trim()) return
    setBusy(true); setError("")
    try { const items = await api.enqueue(queueKind, queueValue); setQueue(items); setQueueValue(""); setStats(await api.dashboard()) }
    catch (reason) { setError(String(reason)) }
    finally { setBusy(false) }
  }

  useEffect(() => {
    if (view !== "inbox" || inbox !== null) return
    api.inbox().then(setInbox).catch((reason) => setError(String(reason)))
  }, [view, inbox])

  const results = searchResponse?.results ?? []
  const inboxCategories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of inbox ?? []) counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [inbox])
  const inboxVisible = useMemo(
    () => (inbox ?? []).filter((item) => !inboxCategory || item.category === inboxCategory),
    [inbox, inboxCategory],
  )

  return (
    <TooltipProvider>
      <a className="skip-link" href="#main-content">본문 바로가기</a>
      <div className="app-shell">
        <aside className="sidebar">
          <button className="brand" onClick={() => navigateView("home")} aria-label="DATABASE 서재 홈"><Layers3 className="database-mark" size={32} strokeWidth={1.7} aria-hidden="true" /><strong>DATABASE</strong></button>
          <nav aria-label="주요 화면">{nav.map(({ id, label, icon: Icon }) => <button key={id} aria-label={label} title={label} className={view === id ? "nav-item active" : "nav-item"} aria-current={view === id ? "page" : undefined} onClick={() => navigateView(id)}><Icon size={18} aria-hidden="true" /><span>{label}</span>{view === id && <ChevronRight className="ml-auto nav-current-marker" size={15} aria-hidden="true" />}</button>)}</nav>
          <div className="sidebar-spacer" />
          <div className="sidebar-catalog"><span>로컬 자료</span><strong>{stats ? stats.totalDocuments.toLocaleString("ko-KR") + "개 문서" : "목록 확인 중"}</strong><small>원본 파일은 그대로 보관됩니다.</small></div>
        </aside>

        <main className="main-area" id="main-content" tabIndex={-1}>
          <header className="topbar">
            <form className="topbar-search" onSubmit={(event) => { event.preventDefault(); void runFullSearch(globalQuery) }}><Search size={18} aria-hidden="true" /><input ref={globalSearchRef} aria-label="전체 문서 검색" placeholder="문서, 주제, 키워드를 검색하세요…" value={globalQuery} onChange={(event) => setGlobalQuery(event.target.value)} /><kbd>Ctrl</kbd><kbd>K</kbd></form>
            <details className="database-status"><summary aria-label="검색 상태 알림" title={stats?.degradedReason || "문서 및 검색 상태"}><Bell size={20} />{stats?.degradedReason && <span className="database-status-dot" />}</summary><div className="database-status-body"><strong>문서 및 검색 상태</strong><p>{stats?.degradedReason || (stats ? "현재 보고된 검색 경고가 없습니다." : "상태를 확인하고 있습니다.")}</p><dl><div><dt>신뢰</dt><dd>{stats?.trustedChunks ?? "—"}</dd></div><div><dt>제외</dt><dd>{stats?.excludedChunks ?? "—"}</dd></div><div><dt>색인 오류</dt><dd>{stats?.indexIssueCount ?? "—"}</dd></div></dl><button onClick={() => void refreshAll()} disabled={busy} aria-label="문서 목록 다시 읽기"><RefreshCw size={15} className={busy ? "animate-spin" : ""} />문서 다시 읽기</button></div></details>
            <div className="database-profile"><span className="profile-stone" aria-hidden="true" /><span>DDOL X</span></div>
          </header>

          <ScrollArea className="content-scroll">
            <div className="content">
              {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={() => setError("")} aria-label="오류 알림 닫기">닫기</button></div>}
              {notice && <div className="notice-banner" role="status" aria-live="polite"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="완료 알림 닫기">닫기</button></div>}
              {loading ? <Loading /> : view === "home" ? (
                <Suspense fallback={<Loading />}><Bookshelf refreshKey={libraryRevision} onAdd={() => navigateView("queue")} onInbox={() => navigateView("inbox")} onFullSearch={(value) => void runFullSearch(value)} /></Suspense>
              ) : view === "manage" ? (
                <Suspense fallback={<Loading />}><ManagementRoom onOpen={setOpenDocument} /></Suspense>
              ) : view === "ask" ? (
                <section className="ask-layout">
                  <div className="ask-main">
                    <Card className="question-card"><CardHeader><Badge variant="secondary" className="w-fit"><Sparkles aria-hidden="true" /> aibrain 전용 LLM</Badge><CardTitle>무엇을 찾아드릴까요?</CardTitle><CardDescription>인터넷이 아니라 이 폴더에 저장된 지식만 읽고 답합니다.</CardDescription></CardHeader><CardContent><Textarea aria-label="aibrain 질문" name="aibrain-question" autoComplete="off" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="예: 저장된 기획서 작성 방법을 알려줘…" rows={4} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void ask() }} /><div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Ctrl + Enter로 질문</span><Button onClick={() => void ask()} disabled={busy || !question.trim()}>{busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}질문하기</Button></div></CardContent></Card>
                    {!answer && !busy && <div className="prompt-grid">{prompts.map((prompt) => <button key={prompt} onClick={() => void ask(prompt)}><MessageSquareText size={16} /><span>{prompt}</span><ChevronRight size={15} /></button>)}</div>}
                    {busy && <Card><CardContent className="answer-loading"><LoaderCircle className="animate-spin" /><div><strong>aibrain을 탐색하고 있습니다</strong><span>관련 문서를 찾고 로컬 모델이 답을 구성합니다.</span></div></CardContent></Card>}
                    {answer && <Card className="answer-card"><CardHeader className="flex-row items-center justify-between"><div><CardDescription>답변 모델</CardDescription><CardTitle className="text-base">{answer.model}</CardTitle></div>{answer.degradedReason ? <AlertTriangle className="text-amber-600" /> : <CheckCircle2 className="text-emerald-500" />}</CardHeader><CardContent><RetrievalHealth value={answer} compact /><div className="answer-text">{answer.answer}</div></CardContent></Card>}
                  </div>
                  <aside className="sources-panel"><div className="panel-heading"><div><h3>답변 근거</h3><span>{answer?.sources.length ?? 0}개 자료</span></div><FileSearch size={18} /></div><div className="space-y-3">{answer?.sources.map((source, index) => <SourceCard key={source.id} result={source} index={index} onOpen={setOpenDocument} />) ?? <div className="empty-state"><Database /><p>질문하면 사용된 파일과 섹션이 여기에 표시됩니다.</p></div>}</div></aside>
                </section>
              ) : view === "explore" ? (
                <section><Card><CardHeader><CardTitle>지식 탐색</CardTitle><CardDescription>검색 결과를 누르면 요약 카드가 아니라 저장된 Markdown 원문 전체를 읽을 수 있습니다.</CardDescription></CardHeader><CardContent><form className="search-form" onSubmit={(e) => { e.preventDefault(); void search() }}><Search aria-hidden="true" /><Input aria-label="aibrain 지식 검색" name="knowledge-search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="기획서, 전역 지침, 디자인 스킬…" /><Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : "검색"}</Button></form>{searchResponse && <RetrievalHealth value={searchResponse} compact />}</CardContent></Card><div className="results-grid">{results.map((result) => <SourceCard key={result.id} result={result} onOpen={setOpenDocument} />)}{results.length === 0 && <div className="empty-large"><FileSearch aria-hidden="true" /><h3>찾고 싶은 지식을 입력하세요</h3><p>검색 결과는 원본 Markdown 경로와 섹션을 유지합니다.</p></div>}</div></section>
              ) : view === "inbox" ? (
                <section>
                  <Card>
                    <CardHeader>
                      <CardTitle>자동 수집함 검토</CardTitle>
                      <CardDescription>X 좋아요·조사 자료가 멱등 적재되는 곳입니다. 검증된 지식만 domains로 승격하세요. 원본은 앱이 수정하지 않습니다.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {inbox === null ? (
                        <div className="document-loading"><LoaderCircle className="animate-spin" /><span>수집함을 읽는 중입니다</span></div>
                      ) : (
                        <>
                          <div className="inbox-chips">
                            <button className={inboxCategory === null ? "active" : ""} onClick={() => setInboxCategory(null)}>전체 {inbox.length}</button>
                            {inboxCategories.map(([category, count]) => (
                              <button key={category} className={inboxCategory === category ? "active" : ""} onClick={() => setInboxCategory(inboxCategory === category ? null : category)}>{category} {count}</button>
                            ))}
                          </div>
                          <div className="inbox-list">
                            {inboxVisible.map((item) => (
                              <div className="inbox-row" key={item.path}>
                                <button className="inbox-open" onClick={() => setOpenDocument(item.path)}>
                                  <strong className="truncate">{item.title}</strong>
                                  <span>@{item.author || "unknown"} · {item.category} · {formatDate(item.capturedAt)}{item.confidence !== undefined && ` · 분류 신뢰도 ${Math.round(item.confidence * 100)}%`}</span>
                                </button>
                                <Badge variant={item.status === "inbox" ? "secondary" : "outline"}>{item.status}</Badge>
                                {item.sourceUrl && <Button variant="ghost" size="icon" title="원본 열기" aria-label="원본 열기" onClick={() => void openUrl(item.sourceUrl)}><ExternalLink /></Button>}
                              </div>
                            ))}
                            {inboxVisible.length === 0 && <div className="empty-state py-12"><Inbox /><p>이 분류에는 수집된 자료가 없습니다.</p></div>}
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </section>
              ) : (
                <section className="queue-layout"><Card><CardHeader><CardTitle>새 자료 등록</CardTitle><CardDescription>링크와 파일 경로를 수집 대기열에 등록합니다. 원문을 자동 수정하거나 지침에 반영하지 않습니다.</CardDescription></CardHeader><CardContent className="space-y-4"><div className="kind-tabs">{[["url","링크"],["youtube","YouTube"],["pdf","PDF 경로"],["file","파일 경로"]].map(([id,label]) => <button key={id} className={queueKind === id ? "active" : ""} onClick={() => setQueueKind(id)}>{label}</button>)}</div><div className="flex gap-2"><Input aria-label="새 자료 URL 또는 파일 경로" name="queue-source" autoComplete="off" value={queueValue} onChange={(e) => setQueueValue(e.target.value)} placeholder={queueKind === "url" || queueKind === "youtube" ? "https://…" : "C:\\자료\\문서.pdf…"} /><Button onClick={() => void enqueue()} disabled={busy || !queueValue.trim()}><Plus aria-hidden="true" />등록</Button></div><p className="text-xs leading-5 text-muted-foreground">현재 대기열은 앱 로컬 DB에 저장됩니다. 다른 세션의 좋아요 수집 CLI가 완료되면 같은 상태 계약으로 연결할 수 있습니다.</p></CardContent></Card><Card><CardHeader><CardTitle>처리 대기 자료</CardTitle><CardDescription>{queue.length}건 · 중복 등록은 자동 무시</CardDescription></CardHeader><CardContent className="space-y-2">{queue.map((item) => <div className="queue-row" key={item.id}><div className="file-icon"><Link2 size={16} aria-hidden="true" /></div><div className="min-w-0"><strong className="truncate">{item.value}</strong><span>{item.sourceKind} · {formatDate(item.createdAt)}</span></div><Badge variant="outline">{item.status}</Badge></div>)}{queue.length === 0 && <div className="empty-state py-12"><Inbox aria-hidden="true" /><p>아직 등록된 대기 자료가 없습니다.</p></div>}</CardContent></Card></section>
              )}
            </div>
          </ScrollArea>
        </main>
        {openDocument && <Suspense fallback={null}><DocumentDrawer path={openDocument} onClose={() => setOpenDocument(null)} /></Suspense>}
      </div>
    </TooltipProvider>
  )
}

function Loading() { return <div className="space-y-5"><Skeleton className="h-56 w-full rounded-2xl" /><div className="stats-grid">{[1,2,3,4].map((i) => <Skeleton className="h-36" key={i} />)}</div><Skeleton className="h-72 w-full" /></div> }

export default App
