import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { ArrowLeft, BookOpen, Boxes, FileCheck2, LoaderCircle, ShieldCheck, UserRoundCog } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DocumentDrawer } from "@/components/DocumentDrawer"
import { TeamArchive } from "@/components/TeamArchive"
import { api } from "@/lib/api"
import type { TeamIntelligenceSource, TeamKnowledge, TeamRoomResponse, TeamSummary } from "@/lib/types"

export type TeamRoomTab = "archive" | "members" | "knowledge"

const tabs: { id: TeamRoomTab; label: string }[] = [
  { id: "archive", label: "팀 전용 아카이브" },
  { id: "members", label: "구성원·지침" },
  { id: "knowledge", label: "검증 지식" },
]

const providerLabel: Record<string, string> = {
  "cloud-required": "클라우드 필수", "local-preferred": "로컬 우선",
  "independent-cloud": "독립 클라우드", "independent-local": "독립 로컬",
  "independent-dynamic": "독립 동적 배치", dynamic: "난이도별 동적 배치",
}

function EmptyState({ children }: { children: string }) {
  return <div className="team-room-empty"><BookOpen /><p>{children}</p></div>
}

export function TeamRoomView({ team, room, knowledge, activeTab, onTabChange, onBack, onOpenDocument, trustStatus }: {
  team: TeamSummary
  room: TeamRoomResponse
  knowledge: TeamKnowledge[]
  activeTab: TeamRoomTab
  onTabChange: (tab: TeamRoomTab) => void
  onBack: () => void
  onOpenDocument: (path: string) => void
  trustStatus: TeamIntelligenceSource["trustStatus"]
}) {
  const verified = knowledge.filter((item) => trustStatus === "trusted-baseline" && item.evidenceValidated && !item.revalidationDue)
  const reference = knowledge.filter((item) => !verified.includes(item))
  const moveTab = (event: KeyboardEvent<HTMLButtonElement>, current: TeamRoomTab) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const currentIndex = tabs.findIndex((item) => item.id === current)
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length
    const next = tabs[nextIndex].id; onTabChange(next); document.getElementById(`team-tab-${next}`)?.focus()
  }

  return <section className="team-room" data-team-id={team.id}>
    <button className="team-room-back" onClick={onBack}><ArrowLeft />Team Intelligence</button>
    <div className="team-room-hero">
      <div><div className="team-room-kicker"><Boxes />TEAM ROOM · {team.id}</div><h1>{team.name}</h1><p>{team.purpose}</p><div className="team-room-capabilities">{team.capabilities.map((capability) => <Badge key={capability} variant="outline">{capability}</Badge>)}</div></div>
      <div className="team-room-summary"><div><strong>{room.roleSlots.length}</strong><span>역할 슬롯</span></div><div><strong>{verified.length}</strong><span>검증 지식</span></div><div><strong>{room.resources.length}</strong><span>연결 자료</span></div></div>
    </div>
    <div className={trustStatus === "trusted-baseline" ? "team-room-boundary" : "team-room-boundary team-room-untrusted"}><ShieldCheck /><div><strong>{trustStatus === "trusted-baseline" ? "검증된 파생 뷰" : "참고용 파생 뷰 · 신뢰 승격 전"}</strong><span>팀 운영 지침·검증 지식·팀별 아카이브의 권위를 섞지 않습니다. 신뢰 상태 {trustStatus}.</span></div></div>
    <div className="team-room-principles">{room.principles.map((principle, index) => <div key={principle}><span>{String(index + 1).padStart(2, "0")}</span>{principle}</div>)}</div>
    <nav className="team-room-tabs" role="tablist" aria-label="팀 룸 섹션">{tabs.map((tab) => <button key={tab.id} id={`team-tab-${tab.id}`} role="tab" aria-selected={activeTab === tab.id} aria-controls={`team-panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} className={activeTab === tab.id ? "active" : ""} onClick={() => onTabChange(tab.id)} onKeyDown={(event) => moveTab(event, tab.id)}>{tab.label}</button>)}</nav>

    {activeTab === "archive" && <div role="tabpanel" id="team-panel-archive" aria-labelledby="team-tab-archive"><TeamArchive teamId={team.id} onOpenDocument={onOpenDocument} /></div>}
    {activeTab === "members" && <div role="tabpanel" id="team-panel-members" aria-labelledby="team-tab-members" className="team-role-layout"><div className="team-room-section-heading"><div><UserRoundCog /><span>ROLE SLOTS</span><h2>구성원·지침</h2></div><Badge variant="outline">실제 팀원 배정 데이터가 아닙니다</Badge></div><div className="team-role-grid">{room.roleSlots.map((role) => <Card key={role.id} className="team-role-card"><CardHeader><div className="role-card-top"><Badge className="role-unassigned">미배정 역할 슬롯</Badge><Badge variant="outline">{providerLabel[role.providerPolicy] ?? role.providerPolicy}</Badge></div><CardTitle>{role.title}</CardTitle><CardDescription>{role.responsibility}</CardDescription></CardHeader><CardContent><strong>작업 지침</strong><ul>{role.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul><strong>지침 정본</strong><div className="instruction-refs">{role.instructionRefs.map((referencePath) => <button key={referencePath} onClick={() => onOpenDocument(referencePath)}><BookOpen />{referencePath}</button>)}</div></CardContent></Card>)}</div></div>}
    {activeTab === "knowledge" && <div role="tabpanel" id="team-panel-knowledge" aria-labelledby="team-tab-knowledge"><div className="team-room-section-heading"><div><FileCheck2 /><span>TRUSTED KNOWLEDGE</span><h2>검증 지식</h2></div><Badge variant="outline">신뢰·근거·신선도 통과만</Badge></div>{verified.length === 0 ? <EmptyState>현재 신뢰 체인을 통과한 검증 지식이 없습니다. 문서 수를 성장으로 대신 표시하지 않습니다.</EmptyState> : <div className="team-room-knowledge">{verified.map((item) => <Card key={item.id}><CardContent><Badge className="source-live">근거 검증됨</Badge><h3>{item.title}</h3><p>{item.summary}</p><small>근거 {item.evidenceIds.length}개 · 프로젝트 {item.projectIds.length}개</small></CardContent></Card>)}</div>}{reference.length > 0 && <><div className="team-room-section-heading team-room-reference-heading"><div><BookOpen /><span>REFERENCE ONLY</span><h2>미검증 참고 기록</h2></div><Badge variant="destructive">성장 수치 제외</Badge></div><div className="team-room-knowledge">{reference.map((item) => <Card key={item.id}><CardContent><Badge className="source-offline">검증 제외</Badge><h3>{item.title}</h3><p>{item.summary}</p><small>{item.validationIssues.join(" · ") || `원장 신뢰 상태 ${trustStatus}`}</small></CardContent></Card>)}</div></>}</div>}
  </section>
}

export function TeamRoom({ team, knowledge, source, onBack }: { team: TeamSummary; knowledge: TeamKnowledge[]; source: TeamIntelligenceSource; onBack: () => void }) {
  const [room, setRoom] = useState<TeamRoomResponse | null>(null)
  const [tab, setTab] = useState<TeamRoomTab>("archive")
  const [error, setError] = useState("")
  const [openDocument, setOpenDocument] = useState<string | null>(null)
  const requestGeneration = useRef(0)
  useEffect(() => {
    const request = ++requestGeneration.current
    setRoom(null); setError(""); setTab("archive"); setOpenDocument(null)
    api.teamRoom(team.id).then((response) => { if (requestGeneration.current === request && response.teamId === team.id) setRoom(response) })
      .catch((reason) => { if (requestGeneration.current === request) setError(String(reason)) })
    return () => { requestGeneration.current += 1 }
  }, [team.id])
  const filteredKnowledge = useMemo(() => knowledge.filter((item) => item.teamId === team.id), [knowledge, team.id])
  if (error && !room) return <div className="error-banner"><span>{error}</span><button onClick={onBack}>팀 목록으로</button></div>
  if (!room) return <div className="map-loading"><LoaderCircle className="animate-spin" />{team.name} 자료 연결을 읽는 중입니다</div>
  return <>{error && <div className="error-banner"><span>{error}</span></div>}<TeamRoomView team={team} room={room} knowledge={filteredKnowledge} activeTab={tab} onTabChange={setTab} onBack={onBack} onOpenDocument={setOpenDocument} trustStatus={source.trustStatus} /><DocumentDrawer path={openDocument} onClose={() => setOpenDocument(null)} /></>
}
