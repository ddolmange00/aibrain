import { useEffect, useMemo, useState, type CSSProperties } from "react"
import { ArrowUpRight, BookOpen, ChevronDown, ChevronRight, Folder, Grid2X2, Home, List, Plus, Search } from "lucide-react"
import { documentIndex, resetDocumentIndex } from "./OperatingManual"
import { DocumentDrawer } from "./DocumentDrawer"
import { LibraryCollectionDialog } from "./LibraryCollection"
import { buildCollections, displayTitle, SHELVES, type LibraryCollection } from "@/lib/library"
import type { DocumentSummary } from "@/lib/types"

type Props = { refreshKey?: number; onAdd: () => void; onInbox: () => void; onFullSearch: (query: string) => void }
const COVER: Record<string, number> = { "ai/core": 0, "ai/agents": 1, "ai/coding": 2, "ai/ml": 3, "ai/models": 4, "stocks/core": 5, "stocks/auto-trading": 6, "stocks/ideas": 7, "stocks/references": 8, "stocks/research": 9 }
function lastModified(book: LibraryCollection) { return Math.max(0, ...book.documents.map((d) => { const t = Date.parse(d.modifiedAt); return Number.isFinite(t) ? t : 0 })) }
export function Bookshelf({ refreshKey = 0, onAdd, onInbox, onFullSearch }: Props) {
  const [documents, setDocuments] = useState<DocumentSummary[] | null>(null)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [shelf, setShelf] = useState("all")
  const [sort, setSort] = useState("recent")
  const [layout, setLayout] = useState<"shelf" | "list">("shelf")
  const [opened, setOpened] = useState<LibraryCollection | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [directPath, setDirectPath] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false; setError("")
    documentIndex().then((index) => { if (!cancelled) setDocuments([...index.values()]) }).catch((reason) => { if (!cancelled) setError(String(reason)) })
    return () => { cancelled = true }
  }, [refreshKey, attempt])
  const collections = useMemo(() => buildCollections(documents ?? []), [documents])
  const visible = useMemo(() => collections.filter((book) => (shelf === "all" || shelf === book.shelfId) && (!query.trim() || [book.title, book.description, ...book.documents.map(displayTitle)].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))).sort((a, b) => sort === "title" ? a.title.localeCompare(b.title, "ko") : sort === "count" ? b.documents.length - a.documents.length : lastModified(b) - lastModified(a)), [collections, shelf, query, sort])
  return <section className="library-home">
    <div className="library-breadcrumb"><Home size={14} aria-hidden="true" /><span>나의 서재</span></div>
    <header className="library-intro"><h1>나의 서재</h1><button className="database-add" onClick={onAdd}><Plus size={17} />새 문서 추가</button></header>
    <div className="library-tools">
      <form className="library-search" onSubmit={(event) => { event.preventDefault(); if (query.trim()) onFullSearch(query.trim()) }}>
        <Search size={21} aria-hidden="true" /><input aria-label="서재 제목 검색" placeholder="문서집, 주제, 문서 제목을 검색하세요…" value={query} onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="검색어 지우기">×</button>}
      </form>
      <div className="library-view-switch" aria-label="서재 보기 방식"><button aria-pressed={layout === "shelf"} onClick={() => setLayout("shelf")} aria-label="책장 보기"><Grid2X2 size={18} /></button><button aria-pressed={layout === "list"} onClick={() => setLayout("list")} aria-label="목록 보기"><List size={21} /></button></div>
    </div>
    <div className="library-filter-row">
      <nav className="library-filters" aria-label="책장 분야"><button aria-pressed={shelf === "all"} onClick={() => setShelf("all")}>모든 책장</button>{SHELVES.filter((item) => collections.some((c) => c.shelfId === item.id)).map((item) => <button key={item.id} aria-pressed={shelf === item.id} onClick={() => setShelf(item.id)}>{item.title}</button>)}</nav>
      <label className="library-sort"><select aria-label="문서집 정렬" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">최근 수정순</option><option value="title">제목순</option><option value="count">문서 많은순</option></select><ChevronDown size={15} aria-hidden="true" /></label>
    </div>
    {query.trim() && <div className="library-query-note"><span>제목·주제로 문서집을 찾았습니다.</span><button onClick={() => onFullSearch(query.trim())}>본문까지 검색 <ArrowUpRight size={14} /></button></div>}
    {error && <div className="error-banner" role="alert"><span>서재를 읽지 못했습니다. {error}</span><button onClick={() => { resetDocumentIndex(); setAttempt((n) => n + 1) }}>다시 읽기</button></div>}
    {!documents && !error && <div className="library-loading" role="status">문서집을 불러오는 중…</div>}
    {documents && visible.length === 0 && <div className="library-empty"><BookOpen /><h3>{query ? "일치하는 문서집이 없습니다" : "아직 정리된 문서집이 없습니다"}</h3><button className="library-text-button" onClick={onInbox}>수집함 열기 <ArrowUpRight size={15} /></button></div>}
    {SHELVES.map((row) => {
      const books = visible.filter((book) => book.shelfId === row.id)
      if (!books.length) return null
      return <section key={row.id} className={"library-shelf tone-" + row.tone} aria-label={row.title + " 책장"}>
        <header className="shelf-heading"><h2>{row.title}</h2><button onClick={() => setShelf(shelf === row.id ? "all" : row.id)} aria-label={row.title + " 분야 보기"}>{books.length}개 문서집<ChevronRight size={17} /></button></header>
        <div className={layout === "shelf" ? "shelf-books" : "shelf-list"}>
          {books.map((book, index) => <button key={book.id} className={"binder tone-" + book.tone} style={{ "--cover-index": (COVER[book.id] ?? index) % 5 } as CSSProperties} onClick={() => { setDirectPath(null); setOpened(book) }} aria-label={book.title + " 문서집 열기"} aria-haspopup="dialog">
            <span className="binder-art" aria-hidden="true" />
            <span className="binder-cover"><Folder size={21} className="binder-folder" aria-hidden="true" /><strong>{book.title}</strong><span className="binder-description">{book.description}</span><span className="binder-footer"><span>{book.documents.length}개 문서</span><ArrowUpRight size={19} aria-hidden="true" /></span></span>
          </button>)}
        </div>
      </section>
    })}
    {opened && !directPath && <LibraryCollectionDialog collection={opened} onOpen={setDirectPath} onClose={() => setOpened(null)} />}
    {directPath && <DocumentDrawer path={directPath} onClose={() => setDirectPath(null)} />}
  </section>
}
