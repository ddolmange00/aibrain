import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, BookOpen, Search, X } from "lucide-react"
import { displayTitle, isReviewed, statusLabel, type LibraryCollection } from "@/lib/library"

export function LibraryCollectionDialog({ collection, onOpen, onClose }: { collection: LibraryCollection; onOpen: (path: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const [limit, setLimit] = useState(40)
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close() }, [])
  const documents = collection.documents.filter((doc) => displayTitle(doc).toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <dialog ref={ref} className={"collection-dialog tone-" + collection.tone} aria-labelledby="collection-title" onCancel={onClose}>
    <header className="collection-heading"><span><BookOpen size={22} /> 나의 서재 / 문서집</span><button className="library-icon-button" aria-label="문서집 닫기" onClick={onClose}><X size={21} /></button></header>
    <div className="collection-body"><aside className="collection-intro"><BookOpen size={40} /><h2 id="collection-title">{collection.title}</h2><p>{collection.description}</p><dl><div><dt>수록 문서</dt><dd>{collection.documents.length}</dd></div><div><dt>색인상 신뢰 분류</dt><dd>{collection.documents.filter(isReviewed).length}</dd></div></dl><p className="collection-caveat">기존 분류로 모은 문서입니다. 상태는 색인에서 전달된 분류입니다. 새 내용 검증이나 2차 해석을 수행한 것은 아닙니다.</p></aside>
    <div className="collection-documents"><label className="library-search"><Search size={18} /><input aria-label="문서집 안에서 찾기" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(40) }} placeholder="문서 제목으로 찾기" /></label>
      <div className="collection-count">{documents.length}개 문서</div>
      <div className="collection-list">{documents.slice(0, limit).map((doc, index) => <button key={doc.path} style={{ animationDelay: Math.min(index, 7) * 25 + "ms" }} onClick={() => onOpen(doc.path)}><span className="document-order">{String(index + 1).padStart(2, "0")}</span><span><strong>{displayTitle(doc)}</strong><small>{statusLabel(doc)} · {doc.path}</small></span><ArrowUpRight size={17} /></button>)}</div>
      {documents.length === 0 && <p className="library-empty">이 제목의 문서가 없습니다.</p>}
      {documents.length > limit && <button className="library-text-button" onClick={() => setLimit((value) => value + 40)}>다음 문서 더 보기</button>}
    </div></div>
  </dialog>
}
