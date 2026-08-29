import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ArrowLeft, BookOpen, Boxes, ExternalLink, FileCheck2, ImageOff, LoaderCircle,
  Search, ShieldCheck, Sparkles, UserRoundCog, Wrench,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DocumentDrawer } from "@/components/DocumentDrawer"
import { api } from "@/lib/api"
import type { TeamKnowledge, TeamRoomResponse, TeamSummary, TeamVisualReference } from "@/lib/types"

export type TeamRoomTab = "members" | "knowledge" | "library" | "sources" | "visuals"

type ViewProps = {
  team: TeamSummary
  room: TeamRoomResponse
  knowledge: TeamKnowledge[]
  visuals: TeamVisualReference[]
  activeTab: TeamRoomTab
  onTabChange: (tab: TeamRoomTab) => void
  onBack: () => void
  onOpenDocument: (path: string) => void
  onSearchVisuals: (query: string) => void
  visualSearching: boolean
}

const tabLabels: { id: TeamRoomTab; label: string }[] = [
  { id: "members", label: "구성원·지침" },
  { id: "knowledge", label: "검증 지식" },
  { id: "library", label: "문서·방법론" },
  { id: "sources", label: "도구·데이터 소스" },
  { id: "visuals", label: "디자인·시각 레퍼런스" },
]

const providerLabel: Record<string, string> = {
  "cloud-required": "클라우드 필수",
  "local-preferred": "로컬 우선",
  "independent-cloud": "독립 클라우드",
  "independent-local": "독립 로컬",
  "independent-dynamic": "독립 동적 배치",
  dynamic: "난이도별 동적 배치",
}

const statusLabel: Record<string, string> = {
  baseline: "조직 기준선", candidate: "후보", validated: "검증됨",
  superseded: "대체됨", retired: "은퇴",
}

function EmptyState({ icon, children }: { icon: "book" | "image"; children: string }) {
  return <div className="team-room-empty">{icon === "book" ? <BookOpen /> : <ImageOff />}<p>{children}</p></div>
}

function ResourceGrid({ resources, onOpenDocument }: { resources: TeamRoomResponse["resources"]; onOpenDocument: (path: string) => void }) {
  if (resources.length === 0) return <EmptyState icon="book">이 분류에 연결된 자료가 없습니다.</EmptyState>
  return <div className="team-resource-grid">{resources.map((resource) => (
    <Card key={resource.id} className="team-resource-card">
      <CardHeader><div><Badge variant="outline">{resource.kind}</Badge><Badge className={`resource-${resource.status}`}>{statusLabel[resource.status] ?? resource.status}</Badge></div><CardTitle>{resource.title}</CardTitle><CardDescription>{resource.summary}</CardDescription></CardHeader>
      <CardContent><div className="resource-tags">{resource.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><button className="canonical-ref" onClick={() => onOpenDocument(resource.canonicalRef)}><BookOpen size={13} /><span>{resource.canonicalRef}</span><ExternalLink size={12} /></button></CardContent>
    </Card>
  ))}</div>
}

function VisualMedia({ item }: { item: TeamVisualReference }) {
  const [failed, setFailed] = useState(false)
  if (!item.mediaUrl || item.mediaKind === "none" || failed) return <div className="visual-media-missing"><ImageOff /><span>미디어 없음 또는 허용되지 않은 출처</span></div>
  if (item.mediaKind === "video") return <video src={item.mediaUrl} controls preload="metadata" onError={() => setFailed(true)} />
  return <img src={item.mediaUrl} alt={`${item.title} 레퍼런스`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

export function TeamRoomView({ team, room, knowledge, visuals, activeTab, onTabChange, onBack, onOpenDocument, onSearchVisuals, visualSearching }: ViewProps) {
  const [query, setQuery] = useState("")
  const library = room.resources.filter((item) => ["guide", "method", "playbook", "reference"].includes(item.kind))
  const sources = room.resources.filter((item) => ["tool", "source", "dataset"].includes(item.kind))
  const catalogs = room.resources.filter((item) => item.kind === "design-catalog")
  const submitSearch = (event: FormEvent) => { event.preventDefault(); onSearchVisuals(query.trim()) }
  return (
    <section className="team-room" data-team-id={team.id}>
      <button className="team-room-back" onClick={onBack}><ArrowLeft size={15} />Team Intelligence</button>
      <div className="team-room-hero">
        <div><div className="team-room-kicker"><Boxes size={15} />TEAM ROOM · {team.id}</div><h1>{team.name}</h1><p>{team.purpose}</p><div className="team-room-capabilities">{team.capabilities.map((capability) => <Badge key={capability} variant="outline">{capability}</Badge>)}</div></div>
        <div className="team-room-summary"><div><strong>{room.roleSlots.length}</strong><span>역할 슬롯</span></div><div><strong>{knowledge.length}</strong><span>누적 지식</span></div><div><strong>{room.resources.length}</strong><span>연결 자료</span></div></div>
      </div>
      <div className="team-room-boundary"><ShieldCheck size={17} /><div><strong>화면은 파생 뷰입니다</strong><span>팀 목적은 Agent OS, 검증 지식은 signed ledger, 역할·자료 연결은 {room.sourcePath}에서 읽습니다. HTML에 정본을 복제하지 않습니다.</span></div></div>
      <div className="team-room-principles">{room.principles.map((principle, index) => <div key={principle}><span>{String(index + 1).padStart(2, "0")}</span>{principle}</div>)}</div>
      <nav className="team-room-tabs" aria-label="팀 룸 섹션">{tabLabels.map((tab) => <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => onTabChange(tab.id)}>{tab.label}</button>)}</nav>

      {activeTab === "members" && <div className="team-role-layout"><div className="team-room-section-heading"><div><UserRoundCog /><span>ROLE SLOTS</span><h2>구성원·지침</h2></div><Badge variant="outline">실제 팀원 배정 데이터가 아닙니다</Badge></div><div className="team-role-grid">{room.roleSlots.map((role) => <Card key={role.id} className="team-role-card"><CardHeader><div className="role-card-top"><Badge className="role-unassigned">미배정 역할 슬롯</Badge><Badge variant="outline">{providerLabel[role.providerPolicy] ?? role.providerPolicy}</Badge></div><CardTitle>{role.title}</CardTitle><CardDescription>{role.responsibility}</CardDescription></CardHeader><CardContent><strong>작업 지침</strong><ul>{role.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul><strong>지침 정본</strong><div className="instruction-refs">{role.instructionRefs.map((reference) => <button key={reference} onClick={() => onOpenDocument(reference)}><BookOpen size={12} />{reference}</button>)}</div></CardContent></Card>)}</div></div>}

      {activeTab === "knowledge" && <div><div className="team-room-section-heading"><div><FileCheck2 /><span>SIGNED LEDGER</span><h2>검증 지식</h2></div><Badge variant="outline">팀 ID로 필터됨</Badge></div>{knowledge.length === 0 ? <EmptyState icon="book">아직 이 팀에 승격된 지식이 없습니다. 문서 수를 성장으로 대신 표시하지 않습니다.</EmptyState> : <div className="team-room-knowledge">{knowledge.map((item) => <Card key={item.id}><CardContent><Badge className={item.evidenceValidated ? "source-live" : "source-offline"}>{item.evidenceValidated ? "근거 검증됨" : "검증 제외"}</Badge><h3>{item.title}</h3><p>{item.summary}</p><small>근거 {item.evidenceIds.length}개 · 프로젝트 {item.projectIds.length}개</small></CardContent></Card>)}</div>}</div>}

      {activeTab === "library" && <div><div className="team-room-section-heading"><div><BookOpen /><span>CANONICAL LINKS</span><h2>문서·방법론</h2></div><Badge variant="outline">본문 복사 없음</Badge></div><ResourceGrid resources={library} onOpenDocument={onOpenDocument} /></div>}
      {activeTab === "sources" && <div><div className="team-room-section-heading"><div><Wrench /><span>TOOLS & SOURCES</span><h2>도구·데이터 소스</h2></div><Badge variant="outline">상태·출처 표시</Badge></div><ResourceGrid resources={sources} onOpenDocument={onOpenDocument} /></div>}

      {activeTab === "visuals" && <div><div className="team-room-section-heading"><div><Sparkles /><span>REFERENCE CATALOG</span><h2>디자인·시각 레퍼런스</h2></div><Badge variant="outline">외부 미디어 · 정본 링크</Badge></div>{catalogs.length === 0 ? <EmptyState icon="image">이 팀에는 디자인 카탈로그가 연결되지 않았습니다.</EmptyState> : <><div className="visual-catalog-sources">{catalogs.map((catalog) => <button key={catalog.id} onClick={() => onOpenDocument(catalog.canonicalRef)}><strong>{catalog.title}</strong><span>{catalog.canonicalRef}</span></button>)}</div><form className="visual-search" onSubmit={submitSearch}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="예: calendar widget, dashboard, agent status" maxLength={128} /><Button type="submit" disabled={visualSearching}>{visualSearching ? <LoaderCircle className="animate-spin" /> : "카탈로그 검색"}</Button></form>{visuals.length === 0 ? <EmptyState icon="image">카탈로그 검색어를 입력하면 기존 AIbrain 디자인 정본에서 후보를 가져옵니다.</EmptyState> : <div className="visual-reference-grid">{visuals.map((item) => <article key={item.id} className="visual-reference-card"><div className="visual-reference-media"><VisualMedia item={item} /><div className="visual-source">{item.source}</div></div><div className="visual-reference-copy"><div><Badge variant="outline">{item.screenType ?? "화면 유형 미기록"}</Badge>{item.evidenceTier && <Badge className="resource-validated">{item.evidenceTier}</Badge>}</div><h3>{item.title}</h3><p>{item.product ?? "제품 미기록"}</p><div className="resource-tags">{[...item.categories, ...item.tags].slice(0, 6).map((tag) => <span key={tag}>{tag}</span>)}</div>{item.claimStrength && <small>{item.claimStrength}</small>}{item.sourceUrl && <code>{item.sourceUrl}</code>}</div></article>)}</div>}</>}</div>}
      {room.validationIssues.length > 0 && <div className="validation-issues"><strong>Team Room 연결 오류</strong>{room.validationIssues.map((issue) => <span key={issue}>{issue}</span>)}</div>}
    </section>
  )
}

export function TeamRoom({ team, knowledge, onBack }: { team: TeamSummary; knowledge: TeamKnowledge[]; onBack: () => void }) {
  const [room, setRoom] = useState<TeamRoomResponse | null>(null)
  const [tab, setTab] = useState<TeamRoomTab>("members")
  const [error, setError] = useState("")
  const [visuals, setVisuals] = useState<TeamVisualReference[]>([])
  const [visualSearching, setVisualSearching] = useState(false)
  const [openDocument, setOpenDocument] = useState<string | null>(null)
  useEffect(() => { setRoom(null); setError(""); api.teamRoom(team.id).then(setRoom).catch((reason) => setError(String(reason))) }, [team.id])
  const filteredKnowledge = useMemo(() => knowledge.filter((item) => item.teamId === team.id), [knowledge, team.id])
  async function searchVisuals(query: string) {
    setVisualSearching(true); setError("")
    try { setVisuals(await api.searchTeamVisuals(team.id, query)) }
    catch (reason) { setError(String(reason)) }
    finally { setVisualSearching(false) }
  }
  if (error && !room) return <div className="error-banner"><span>{error}</span><button onClick={onBack}>팀 목록으로</button></div>
  if (!room) return <div className="map-loading"><LoaderCircle className="animate-spin" />{team.name} 자료 연결을 읽는 중입니다</div>
  return <>{error && <div className="error-banner"><span>{error}</span></div>}<TeamRoomView team={team} room={room} knowledge={filteredKnowledge} visuals={visuals} activeTab={tab} onTabChange={setTab} onBack={onBack} onOpenDocument={setOpenDocument} onSearchVisuals={(query) => void searchVisuals(query)} visualSearching={visualSearching} /><DocumentDrawer path={openDocument} onClose={() => setOpenDocument(null)} /></>
}
