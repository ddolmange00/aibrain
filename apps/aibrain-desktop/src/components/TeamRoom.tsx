import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { ArrowLeft, BookOpen, Boxes, ClipboardCheck, FileCheck2, GraduationCap, Link2, LoaderCircle, ShieldCheck, UserRoundCog, Wrench } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DocumentDrawer } from "@/components/DocumentDrawer"
import { TeamArchive } from "@/components/TeamArchive"
import { api } from "@/lib/api"
import type { OperationsArchiveResponse, OperationsOverviewResponse, OperationsReadState, OperationsWorkDetailResponse, TeamIntelligenceSource, TeamKnowledge, TeamLesson, TeamRoomResponse, TeamSummary } from "@/lib/types"

export type TeamRoomTab = "archive" | "members" | "operations" | "lessons" | "knowledge"

const tabs: { id: TeamRoomTab; label: string }[] = [
  { id: "archive", label: "팀 전용 아카이브" },
  { id: "members", label: "구성원·지침" },
  { id: "operations", label: "완료 작업" },
  { id: "lessons", label: "교훈" },
  { id: "knowledge", label: "검증 지식" },
]

export const LESSONS_PATH = "main/teams/lessons.v1.jsonl"
const LESSONS_SCHEMA_VERSION = "aibrain-team-lessons/v1"

const providerLabel: Record<string, string> = {
  "cloud-required": "클라우드 필수", "local-preferred": "로컬 우선",
  "independent-cloud": "독립 클라우드", "independent-local": "독립 로컬",
  "independent-dynamic": "독립 동적 배치", dynamic: "난이도별 동적 배치",
}

function EmptyState({ children }: { children: string }) {
  return <div className="team-room-empty"><BookOpen /><p>{children}</p></div>
}

export function OperationsStateBanner({ state }: { state: OperationsReadState }) {
  return <div className={state.health === "healthy" ? "team-room-boundary" : "team-room-boundary team-room-untrusted"}><ShieldCheck /><div><strong>{state.sourceLabel} · {state.dataOrigin} · 신뢰 {state.trustStatus}</strong><span>{state.message}{state.generatedAt ? ` · 생성 ${state.generatedAt}` : ""}</span>{state.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div></div>
}

type ParsedLessons = { lessons: TeamLesson[]; invalidLines: number; headerIssue: string }

/** teamId를 주면 그 팀 기록만, 생략하면 전 팀 기록을 최신순으로 돌려준다. */
export function parseLessons(body: string, teamId?: string): ParsedLessons {
  const lines = body.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0)
  if (lines.length === 0) return { lessons: [], invalidLines: 0, headerIssue: `${LESSONS_PATH}이 비어 있습니다` }
  let headerIssue = ""
  try {
    const header = JSON.parse(lines[0]) as { schemaVersion?: unknown }
    if (header.schemaVersion !== LESSONS_SCHEMA_VERSION) headerIssue = `첫 행 schemaVersion이 ${LESSONS_SCHEMA_VERSION}이 아닙니다: ${String(header.schemaVersion)}`
  } catch (reason) {
    headerIssue = `첫 행 스키마 헤더를 읽지 못했습니다: ${String(reason)}`
  }
  let invalidLines = 0
  const lessons: TeamLesson[] = []
  for (const line of lines.slice(1)) {
    let record: Record<string, unknown>
    try {
      record = JSON.parse(line) as Record<string, unknown>
    } catch {
      invalidLines += 1
      continue
    }
    const required = ["id", "teamId", "roleSlotId", "workId", "project", "date", "lesson", "evidenceRef", "status"] as const
    if (required.some((field) => typeof record[field] !== "string")) { invalidLines += 1; continue }
    if (teamId !== undefined && record.teamId !== teamId) continue
    lessons.push(record as unknown as TeamLesson)
  }
  lessons.sort((left, right) => right.date.localeCompare(left.date))
  return { lessons, invalidLines, headerIssue }
}

function TeamLessons({ teamId, onOpenDocument }: { teamId: string; onOpenDocument: (path: string) => void }) {
  const [body, setBody] = useState<string | null>(null)
  const [error, setError] = useState("")
  const generation = useRef(0)
  useEffect(() => {
    const request = ++generation.current
    setBody(null); setError("")
    api.readSource(LESSONS_PATH)
      .then((value) => { if (generation.current === request) setBody(value) })
      .catch((reason) => { if (generation.current === request) setError(String(reason)) })
    return () => { generation.current += 1 }
  }, [teamId])
  const parsed = useMemo(() => (body === null ? null : parseLessons(body, teamId)), [body, teamId])
  return <div role="tabpanel" id="team-panel-lessons" aria-labelledby="team-tab-lessons">
    <div className="team-room-section-heading"><div><GraduationCap /><span>TEAM LESSONS</span><h2>교훈</h2></div><Badge variant="outline">{LESSONS_PATH}</Badge></div>
    {error && <div className="error-banner"><span>교훈 원장을 읽지 못했습니다: {error}</span></div>}
    {parsed?.headerIssue && <div className="error-banner"><span>{parsed.headerIssue}</span></div>}
    {parsed && parsed.invalidLines > 0 && <div className="error-banner"><span>형식이 깨진 교훈 {parsed.invalidLines}행을 표시하지 못했습니다</span></div>}
    {body === null && !error ? <div className="map-loading"><LoaderCircle className="animate-spin" />교훈 원장을 읽는 중입니다</div>
      : !parsed || parsed.lessons.length === 0 ? <EmptyState>아직 기록된 교훈이 없습니다</EmptyState>
        : <div className="team-lesson-list">{parsed.lessons.map((lesson) => <Card key={lesson.id}><CardContent><div className="team-lesson-meta"><Badge variant="outline">{lesson.date}</Badge><Badge variant="outline">{lesson.roleSlotId}</Badge><Badge variant="outline">{lesson.status}</Badge><span>{lesson.project} · {lesson.workId}</span></div><p>{lesson.lesson}</p><button className="canonical-ref" onClick={() => onOpenDocument(lesson.evidenceRef)}><BookOpen /><span>{lesson.evidenceRef}</span><Link2 /></button></CardContent></Card>)}</div>}
  </div>
}

function TeamOperations({ teamId }: { teamId: string }) {
  const [overview, setOverview] = useState<OperationsOverviewResponse | null>(null)
  const [archive, setArchive] = useState<OperationsArchiveResponse | null>(null)
  const [error, setError] = useState("")
  const [openWorkId, setOpenWorkId] = useState<string | null>(null)
  const [detail, setDetail] = useState<OperationsWorkDetailResponse | null>(null)
  const [detailError, setDetailError] = useState("")
  const generation = useRef(0)
  useEffect(() => {
    const request = ++generation.current
    setOverview(null); setArchive(null); setError(""); setOpenWorkId(null)
    Promise.all([api.operationsOverview(), api.operationsArchiveItems(teamId)])
      .then(([overviewResponse, archiveResponse]) => { if (generation.current === request) { setOverview(overviewResponse); setArchive(archiveResponse) } })
      .catch((reason) => { if (generation.current === request) setError(String(reason)) })
    return () => { generation.current += 1 }
  }, [teamId])
  useEffect(() => {
    setDetail(null); setDetailError("")
    if (!openWorkId) return
    let active = true
    api.workDetail(openWorkId)
      .then((response) => { if (active) setDetail(response) })
      .catch((reason) => { if (active) setDetailError(String(reason)) })
    return () => { active = false }
  }, [openWorkId])
  const workItems = useMemo(() => (overview?.workItems ?? [])
    .filter((item) => item.teamId === teamId || item.requiredTeamIds.includes(teamId))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)), [overview, teamId])

  return <div role="tabpanel" id="team-panel-operations" aria-labelledby="team-tab-operations">
    <div className="team-room-section-heading"><div><ClipboardCheck /><span>COMPLETED WORK</span><h2>완료 작업</h2></div><Badge variant="outline">Agent OS 원장 · 근거 봉인본</Badge></div>
    {error ? <EmptyState>{`Agent OS 원장을 읽지 못했습니다: ${error}`}</EmptyState>
      : !overview || !archive ? <div className="map-loading"><LoaderCircle className="animate-spin" />Agent OS 원장을 읽는 중입니다</div>
        : <>
          <OperationsStateBanner state={overview.state} />
          {workItems.length === 0 ? <EmptyState>이 팀으로 기록된 Agent OS 작업이 없습니다</EmptyState>
            : <div className="team-work-list">{workItems.map((item) => <Card key={item.workId}><CardContent>
              <div className="team-work-meta"><Badge variant="outline">{item.status}</Badge><Badge variant="outline">위험 {item.riskLevel}</Badge><Badge variant="outline">범위 {item.scope}</Badge><span>{item.projectId ?? "프로젝트 미지정"} · {item.workId}</span></div>
              <h3>{item.title}</h3>
              <small>완료 {item.completedAt ?? "미완료"} · 갱신 {item.updatedAt} · 근거 artifact {item.evidence?.artifactCount ?? 0}개</small>
              <button className="canonical-ref" onClick={() => setOpenWorkId(openWorkId === item.workId ? null : item.workId)}><FileCheck2 /><span>{openWorkId === item.workId ? "근거 접기" : "근거 펼치기"}</span><Link2 /></button>
              {openWorkId === item.workId && <div className="team-evidence-list">
                {detailError ? <span className="team-evidence-error">근거를 읽지 못했습니다: {detailError}</span>
                  : !detail ? <span>근거를 읽는 중입니다</span>
                    : !detail.item?.evidence ? <span>봉인된 근거 번들이 없습니다</span>
                      : detail.item.evidence.artifacts.map((artifact) => <span key={artifact.artifactId}>{artifact.kind} · {artifact.artifactId} · {artifact.capturedAt} · {artifact.uri}</span>)}
              </div>}
            </CardContent></Card>)}</div>}
          <div className="team-room-section-heading team-room-reference-heading"><div><Boxes /><span>SEALED ARTIFACTS</span><h2>팀 아카이브 근거</h2></div><Badge variant="outline">{archive.items.length}건</Badge></div>
          {archive.items.length === 0 ? <EmptyState>이 팀으로 봉인된 Agent OS 근거 아카이브가 없습니다</EmptyState>
            : <div className="team-work-list">{archive.items.map((item) => <Card key={item.id}><CardContent>
              <div className="team-work-meta"><Badge variant="outline">{item.kind}</Badge><Badge variant="outline">{item.archiveTarget.nodeId}</Badge><span>{item.workId}</span></div>
              <h3>{item.title}</h3>
              <small>수집 {item.capturedAt} · {item.mediaType} · {item.size}바이트 · {item.uri}</small>
              <small>검증 명령 {item.verificationCommand}</small>
            </CardContent></Card>)}</div>}
        </>}
  </div>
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
    {activeTab === "members" && <div role="tabpanel" id="team-panel-members" aria-labelledby="team-tab-members" className="team-role-layout"><div className="team-room-section-heading"><div><UserRoundCog /><span>ROLE SLOTS</span><h2>구성원·지침</h2></div><Badge variant="outline">실제 팀원 배정 데이터가 아닙니다</Badge></div><div className="team-role-grid">{room.roleSlots.map((role) => <Card key={role.id} className="team-role-card"><CardHeader><div className="role-card-top"><Badge className="role-unassigned">미배정 역할 슬롯</Badge><Badge variant="outline">{providerLabel[role.providerPolicy] ?? role.providerPolicy}</Badge></div><CardTitle>{role.title}</CardTitle><CardDescription>{role.responsibility}</CardDescription></CardHeader><CardContent><strong>작업 지침</strong><ul>{role.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul><strong>지침 정본</strong><div className="instruction-refs">{role.instructionRefs.map((referencePath) => <button key={referencePath} onClick={() => onOpenDocument(referencePath)}><BookOpen />{referencePath}</button>)}</div></CardContent></Card>)}</div>
      <div className="team-room-section-heading team-room-reference-heading"><div><Wrench /><span>EQUIPPED RESOURCES</span><h2>장비·스킬</h2></div><Badge variant="outline">{room.resources.length}건 연결</Badge></div>
      {room.resources.length === 0 ? <EmptyState>이 팀에 연결된 스킬·자료 정본이 없습니다</EmptyState> : <div className="team-resource-grid">{room.resources.map((resource) => <Card key={resource.id} className="team-resource-card"><CardHeader><div><Badge variant="outline">{resource.kind}</Badge><Badge className={`resource-${resource.status}`}>{resource.status}</Badge></div><CardTitle>{resource.title}</CardTitle><CardDescription>{resource.summary}</CardDescription></CardHeader><CardContent>{resource.tags.length > 0 && <div className="resource-tags">{resource.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}<button className="canonical-ref" onClick={() => onOpenDocument(resource.canonicalRef)}><BookOpen /><span>{resource.canonicalRef}</span><Link2 /></button></CardContent></Card>)}</div>}
    </div>}
    {activeTab === "operations" && <TeamOperations teamId={team.id} />}
    {activeTab === "lessons" && <TeamLessons teamId={team.id} onOpenDocument={onOpenDocument} />}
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
