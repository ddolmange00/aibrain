import { useEffect, useState } from "react"
import { BookOpen, LoaderCircle, X } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"

type Props = { path: string | null; onClose: () => void }

export function DocumentDrawer({ path, onClose }: Props) {
  const [content, setContent] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!path) return
    let cancelled = false
    setLoading(true); setError(""); setContent("")
    api.readSource(path)
      .then((value) => { if (!cancelled) setContent(value) })
      .catch((reason) => { if (!cancelled) setError(String(reason)) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [path])

  if (!path) return null
  return (
    <div className="document-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <aside className="document-drawer" role="dialog" aria-modal="true" aria-label={`${path} 문서 원문`}>
        <header>
          <div className="document-title"><BookOpen size={18} /><div><strong>문서 원문</strong><span>{path}</span></div></div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="문서 닫기"><X /></Button>
        </header>
        <div className="document-body">
          {loading && <div className="document-loading"><LoaderCircle className="animate-spin" /><span>원문을 불러오는 중입니다</span></div>}
          {error && <div className="error-banner">{error}</div>}
          {!loading && !error && <article className="markdown-reader"><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></article>}
        </div>
      </aside>
    </div>
  )
}
