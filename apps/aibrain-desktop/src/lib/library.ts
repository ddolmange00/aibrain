import type { DocumentSummary } from "./types"

export type LibraryKind = "knowledge" | "instruction" | "skill" | "source" | "record"
export type LibraryCollection = {
  id: string; title: string; description: string; shelfId: string; tone: string
  documents: DocumentSummary[]
}
export const SHELVES = [
  { id: "ai", title: "AI와 개발", subtitle: "도구를 이해하고, 더 나은 작업 방식을 찾는 기록", tone: "sage" },
  { id: "stocks", title: "주식", subtitle: "시장을 읽는 관점부터 진입과 관리까지", tone: "blue" },
  { id: "crypto", title: "코인", subtitle: "시장 구조, 시나리오와 매매 검증", tone: "clay" },
  { id: "create", title: "디자인과 만들기", subtitle: "화면·콘텐츠·프로젝트를 만드는 방법", tone: "plum" },
  { id: "reference", title: "공통 자료", subtitle: "분야를 연결하는 가이드와 참고 기록", tone: "stone" },
] as const
const TOPICS: Record<string, [string, string]> = {
  coding: ["코드와 작업 방식", "구현, 디버깅과 코드 판단에 관한 자료"],
  agents: ["에이전트와 협업", "역할 분담과 여러 모델의 작업을 연결하는 방법"],
  models: ["모델 이해와 선택", "모델의 특성·비용·사용 경험을 모은 자료"],
  ml: ["머신러닝과 연구", "학습·평가·검색과 응용 연구"],
  "auto-trading": ["자동매매의 구조", "분석부터 집행까지, 실제 시스템의 연결 기록"],
  ideas: ["전략과 아이디어", "검증할 가설과 새로운 접근"],
  research: ["연구와 검증", "방법론, 반례와 실험 기록"],
  references: ["시장과 근거 자료", "다시 찾아볼 정의와 원문 근거"],
  web: ["웹과 인터페이스", "정보 구조, 화면 설계와 사용자 경험"],
  app: ["앱 만들기", "앱의 구조와 구현을 위한 자료"],
  video: ["영상과 미디어", "촬영·생성·편집의 방법과 도구"],
  product: ["제품과 기획", "목표를 실제 제품으로 연결하는 방법"],
  slides: ["발표와 문서", "생각을 읽기 좋은 이야기로 정리하는 방법"],
  automation: ["업무 자동화", "반복 작업을 연결하는 방법"],
  guide: ["서재 사용 안내", "지식을 모으고 꺼내 쓰는 방법"],
  core: ["분야별 기본서", "이 분야의 정리 문서와 기본 개념"],
}
export function normalizedPath(path: string) { return path.split("\\").join("/").replace(/^\.\//, "") }
export function documentKind(doc: Pick<DocumentSummary, "path" | "kind">): LibraryKind {
  const path = normalizedPath(doc.path)
  if (path.startsWith("sources/")) return "source"
  if (/(^|\/)skills\//.test(path)) return "skill"
  if (path.startsWith("main/instructions/") || path.startsWith("main/agents/") || /(^|\/)(AGENTS|CLAUDE)\.md$/.test(path)) return "instruction"
  return path.startsWith("domains/") || path.startsWith("guide/") ? "knowledge" : "record"
}
export function isArchived(doc: DocumentSummary) { return /^(rejected|retired|superseded|archived|deprecated)$/i.test(doc.lifecycleStatus) }
export function isReviewed(doc: DocumentSummary) {
  return !isArchived(doc) && ["verified", "approved"].includes(doc.trustClass) && ["active", "approved", "verified", "promoted"].includes(doc.lifecycleStatus)
}
export function statusLabel(doc: DocumentSummary) {
  const labels: Record<string, string> = { active: "활성 기록", verified: "검증 기록", approved: "승인 기록", promoted: "정리·승격 기록", reference: "참고 자료", inbox: "미정리", hold: "보류", rejected: "제외", superseded: "대체됨", retired: "보관", archived: "보관", draft: "초안" }
  return labels[doc.lifecycleStatus] ?? (doc.lifecycleStatus || "상태 미기록")
}
export function displayTitle(doc: Pick<DocumentSummary, "title" | "path">) { return doc.title.replace(/^#+\s*/, "").split("**").join("").trim() || normalizedPath(doc.path).split("/").pop() || "제목 없는 문서" }
export function topicFor(doc: DocumentSummary): { shelfId: string; topic: string } {
  const p = normalizedPath(doc.path).split("/")
  if (p[0] === "domains" && p[1] === "ai") return { shelfId: "ai", topic: p.length > 3 ? p[2] : "core" }
  if (p[0] === "domains" && p[1] === "invest" && p[2] === "stocks") return { shelfId: "stocks", topic: p.length > 4 ? p[3] : "core" }
  if (p[0] === "domains" && p[1] === "invest" && p[2] === "crypto") return { shelfId: "crypto", topic: p.length > 4 ? p[3] : "core" }
  if (p[0] === "domains" && p[1] === "create") return { shelfId: "create", topic: p.length > 3 ? p[2] : "core" }
  return { shelfId: "reference", topic: p[0] === "guide" ? "guide" : "core" }
}

export function buildCollections(input: DocumentSummary[]): LibraryCollection[] {
  const groups: Record<string, LibraryCollection> = {}
  const seen = new Set<string>()
  for (const doc of input) {
    const path = normalizedPath(doc.path)
    if (seen.has(path) || isArchived(doc) || documentKind(doc) !== "knowledge" || path.includes("_TEMPLATE")) continue
    seen.add(path)
    const { shelfId, topic } = topicFor(doc)
    const id = shelfId + "/" + topic
    const shelf = SHELVES.find((s) => s.id === shelfId)!
    const [title, description] = TOPICS[topic] ?? [topic, "저장된 분류의 문서"]
    groups[id] ??= { id, title, description, shelfId, tone: shelf.tone, documents: [] }
    groups[id].documents.push({ ...doc, path })
  }
  return Object.values(groups)
}

export function readableBody(raw: string) {
  return raw.replace(/^\uFEFF/, "").replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").trim()
}
