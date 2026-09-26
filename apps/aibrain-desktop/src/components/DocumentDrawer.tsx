import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { BookOpen, LoaderCircle, X } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { api } from "@/lib/api"
import { readableBody } from "@/lib/library"
import { useModalDialog } from "@/lib/useModalDialog"
import { Button } from "@/components/ui/button"

type Props = { path: string | null; onClose: () => void }

export function DocumentDrawer({ path, onClose }: Props) {
  const [content, setContent] = useState("")
  const [error, setError] = useState("")
  const [raw, setRaw] = useState(false)
  const [loading, setLoading] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useModalDialog({ open: Boolean(path), dialogRef, initialFocusRef: closeRef, onClose })

  useEffect(() => {
    if (!path) return
    let cancelled = false
    setLoading(true); setError(""); setContent(""); setRaw(false)
    api.readSource(path)
      .then((value) => { if (!cancelled) setContent(value) })
      .catch((reason) => { if (!cancelled) setError(String(reason)) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [path])

  if (!path) return null
  return createPortal(
    <div className="document-overlay" data-modal-layer>
      <aside ref={dialogRef} className="document-drawer" role="dialog" aria-modal="true" aria-labelledby="document-drawer-title" aria-describedby="document-drawer-path">
        <header>
          <div className="document-title"><BookOpen size={18} aria-hidden="true" /><div><strong id="document-drawer-title">문서 원문</strong><span id="document-drawer-path">{path}</span></div></div>
          <div className="reader-controls"><Button variant="ghost" size="sm" aria-pressed={raw} onClick={() => setRaw((value) => !value)}>{raw ? "읽기 화면" : "파일 원문"}</Button><Button ref={closeRef} variant="ghost" size="icon" onClick={onClose} aria-label="문서 닫기"><X aria-hidden="true" /></Button></div>
        </header>
        <div className="document-body">
          {loading && <div className="document-loading" role="status"><LoaderCircle className="animate-spin" aria-hidden="true" /><span>원문을 불러오는 중…</span></div>}
          {error && <div className="error-banner" role="alert">{error}</div>}
          {!loading && !error && <article className="markdown-reader">{raw ? <pre className="reader-raw">{content}</pre> : <ReactMarkdown remarkPlugins={[remarkGfm]}>{readableBody(content)}</ReactMarkdown>}</article>}
        </div>
      </aside>
    </div>, document.body,
  )
}
