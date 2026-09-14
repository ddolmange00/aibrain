import { useEffect, useMemo, useState, type KeyboardEvent } from "react"
import {
  AlertTriangle, ArrowUpRight, CheckCircle2, Clock3, DatabaseZap,
  FileCheck2, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, UsersRound,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DocumentDrawer } from "@/components/DocumentDrawer"
import { GrowthLedger } from "@/components/GrowthLedger"
import { InstructionsPanel, McpPanel, SkillDeckPanel } from "@/components/OperatingManual"
import { TeamRoom } from "@/components/TeamRoom"
import { TeamRoster } from "@/components/TeamRoster"
import { api } from "@/lib/api"
import type { TeamIntelligenceResponse, TeamKnowledge, TeamSummary } from "@/lib/types"

type Props = {
  data: TeamIntelligenceResponse
  refreshing: boolean
  onRefresh: () => void
  selectedTeamId?: string
  onOpenTeam?: (teamId: string) => void
  onCloseTeam?: () => void
}

type Tab = "teams" | "instructions" | "skills" | "mcp" | "growth" | "knowledge" | "review"

function formatMoment(value: string | null) {
  if (!value) return "기록 없음"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "잘못된 시간"
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(date)
}

function sourceTone(source: TeamIntelligenceResponse["source"]) {
  if (source.trustStatus === "trusted-baseline") return "source-live"
  if (source.trustStatus === "stale-receipt") return "source-stale"
  if (source.kind === "agent-os-export") return "source-offline"
  if (source.kind === "manual-baseline") return "source-manual"
  return "source-offline"
}

function statusLabel(status: string) {
  return ({ candidate: "후보", verified: "검증됨", applied: "적용됨", rejected: "기각", superseded: "대체됨" } as Record<string, string>)[status] ?? status
}

function buildLabel(commit: string) {
  if (commit === "unrecorded") return "출처 미기록"
  return `${commit.slice(0, 7)}${commit.includes("-dirty") ? "-dirty" : ""}`
}

function TeamCard({ team, onOpen }: { team: TeamSummary; onOpen: () => void }) {
  const coverage = team.coverage.total === 0 ? 0 : Math.round((team.coverage.validated / team.coverage.total) * 100)
  return (
    <button className="team-card-button" onClick={onOpen} aria-label={`${team.name} 팀 룸 열기`}><Card className="team-card">
      <CardHeader>
        <div className="team-card-title">
          <div className="team-icon"><UsersRound size={18} /></div>
          <div><CardTitle>{team.name}</CardTitle><CardDescription>{team.purpose}</CardDescription></div>
        </div>
        <Badge variant="outline">{team.knowledgeCount}개 기록</Badge>
      </CardHeader>
      <CardContent>
        <div className="coverage-heading"><span>검증 역량 커버리지</span><strong>{team.coverage.validated} / {team.coverage.total}</strong></div>
        <div className="coverage-track"><div style={{ width: `${coverage}%` }} /></div>
        <div className="team-metrics">
          <div><strong>{team.verifiedCount}</strong><span>검증</span></div>
          <div><strong>{team.appliedCount}</strong><span>적용</span></div>
          <div><strong>{team.crossProjectAdoptionCount}</strong><span>교차 채택</span></div>
          <div><strong>{team.recurrencePreventedCount}</strong><span>재발 방지</span></div>
        </div>
        <div className="latest-learning">
          <Sparkles size={15} />
          <div>
            <span>최근 검증 학습</span>
            <strong>{team.latestLearning?.title ?? "아직 검증된 지식이 없습니다"}</strong>
            <small>{formatMoment(team.lastVerifiedAt)}</small>
          </div>
        </div>
      </CardContent>
      <div className="team-card-open">팀 룸 열기 <ArrowUpRight size={14} /></div>
    </Card></button>
  )
}

function KnowledgeRow({ item, onSelect }: { item: TeamKnowledge; onSelect: () => void }) {
  return (
    <button className="team-knowledge-row" onClick={onSelect}>
      <div className={item.evidenceValidated ? "knowledge-status valid" : "knowledge-status"}>
        {item.evidenceValidated ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}
      </div>
      <div className="team-knowledge-copy">
        <div><strong>{item.title}</strong><Badge variant="outline">{statusLabel(item.status)}</Badge>{item.revalidationDue && <Badge variant="destructive">재검증 필요</Badge>}</div>
        <p>{item.summary}</p>
        <span>{item.teamId} · 프로젝트 {item.projectIds.length}개 · 근거 {item.evidenceIds.length}개</span>
      </div>
      <ArrowUpRight size={15} />
    </button>
  )
}

export function TeamIntelligenceView({ data, refreshing, onRefresh, selectedTeamId = "", onOpenTeam, onCloseTeam }: Props) {
  const [tab, setTab] = useState<Tab>("teams")
  const [selected, setSelected] = useState<TeamKnowledge | null>(null)
  const [openDocument, setOpenDocument] = useState<string | null>(null)
  const totals = useMemo(() => data.teams.reduce((result, team) => ({
    verified: result.verified + team.verifiedCount,
    applied: result.applied + team.appliedCount,
    due: result.due + team.revalidationDueCount,
    recurrence: result.recurrence + team.recurrencePreventedCount,
  }), { verified: 0, applied: 0, due: 0, recurrence: 0 }), [data.teams])
  const validatedKnowledge = useMemo(
    () => data.knowledge.filter((item) => item.evidenceValidated && !item.revalidationDue).length,
    [data.knowledge],
  )
  const unverifiedBuild = data.build.commit === "unrecorded" || data.build.commit.includes("-dirty")
  const selectedTeam = data.teams.find((team) => team.id === selectedTeamId)
  const tabs: { id: Tab; label: string }[] = [
    { id: "teams", label: `팀 ${data.teams.length}` },
    { id: "instructions", label: "전역 지침" },
    { id: "skills", label: "스킬 데크" },
    { id: "mcp", label: "MCP" },
    { id: "growth", label: "성장" },
    { id: "knowledge", label: `검증 지식 ${validatedKnowledge} · 전체 기록 ${data.knowledge.length}` },
    { id: "review", label: `검토 대기 ${data.reviewQueue.length}` },
  ]
  const moveTab = (event: KeyboardEvent<HTMLButtonElement>, current: Tab) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const currentIndex = tabs.findIndex((item) => item.id === current)
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length
    const next = tabs[nextIndex].id
    setTab(next)
    document.getElementById(`ti-tab-${next}`)?.focus()
  }

  if (selectedTeam) {
    return <TeamRoom key={selectedTeam.id} team={selectedTeam} knowledge={data.knowledge} source={data.source} onBack={() => onCloseTeam?.()} />
  }

  if (data.source.kind === "unavailable") {
    return (
      <section className="team-intelligence">
        <div className="team-source-bar"><div><Badge className="source-offline">{data.source.label}</Badge><span>Team Intelligence v1</span></div><Button size="sm" variant="outline" onClick={onRefresh} disabled={refreshing}><RefreshCw className={refreshing ? "animate-spin" : ""} />팀 원장 다시 읽기</Button></div>
        <Card className="team-empty"><CardContent><DatabaseZap /><h2>아직 연결된 팀 원장이 없습니다</h2><p>Agent OS가 만들어질 때까지 Windows의 수동 기준선 파일을 읽도록 설계되어 있습니다. 문서 수나 토큰 수를 팀 성장으로 대신 표시하지 않습니다.</p><code>{data.source.snapshotPath}</code></CardContent></Card>
      </section>
    )
  }

  return (
    <section className="team-intelligence">
      <div className="team-source-bar">
        <div><Badge className={sourceTone(data.source)}>{data.source.trustStatus === "trusted-baseline" ? "Agent OS 검증됨" : data.source.label}</Badge><span>스냅샷 {formatMoment(data.generatedAt)} · 앱 v{data.build.appVersion} · {buildLabel(data.build.commit)}</span>{unverifiedBuild && <Badge variant="destructive">검증되지 않은 빌드</Badge>}</div>
        <Button size="sm" variant="outline" onClick={onRefresh} disabled={refreshing}><RefreshCw className={refreshing ? "animate-spin" : ""} />팀 원장 다시 읽기</Button>
      </div>
      {data.source.kind === "manual-baseline" && <div className="manual-banner"><ShieldCheck size={17} /><div><strong>수동 기준선</strong><span>팀 구조만 등록된 시작점입니다. 검증 근거가 들어오기 전까지 성장 수치는 0으로 유지됩니다.</span></div></div>}
      {data.source.trustStatus === "trusted-baseline" && <div className="manual-banner"><ShieldCheck size={17} /><div><strong>검증된 0-growth 기준선</strong><span>서명·핀·scope·replay 검증 통과 · sequence {data.source.exportSequence ?? "기록 없음"} · key {data.source.keyId ?? "기록 없음"} · instance {data.source.instanceId ?? "기록 없음"} / epoch {data.source.epoch ?? "기록 없음"}</span></div></div>}
      {data.source.trustStatus === "stale-receipt" && <div className="team-warning"><AlertTriangle size={17} /><div><strong>만료된 검증 receipt · 성장 지표 0</strong><span>최신 Agent OS 원장이 없거나 만료되어 마지막 검증 projection을 참고용으로만 표시합니다. 운영·성장 수치에는 반영하지 않습니다.</span></div></div>}
      {(data.source.trustStatus === "untrusted-export" || data.source.trustStatus === "signed-untrusted") && <div className="team-warning"><AlertTriangle size={17} /><div><strong>{data.source.trustStatus === "signed-untrusted" ? "서명 확인·서비스 신뢰 미승격" : "Agent OS 신뢰 체인 미연결"}</strong><span>서비스 격리 키와 검수 권한을 신뢰할 수 없어 모든 지식은 기록으로만 표시하고 성장 수치에서는 제외합니다.</span></div></div>}
      {data.warnings.length > 0 && <div className="team-warning"><AlertTriangle size={17} /><div><strong>원장 경고 {data.warnings.length}건</strong>{data.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div></div>}
      <div className="team-overview-grid">
        <Card><CardContent><FileCheck2 /><div><span>검증된 지식</span><strong>{totals.verified}</strong><small>서명된 신뢰 체인 통과</small></div></CardContent></Card>
        <Card><CardContent><CheckCircle2 /><div><span>프로젝트 적용</span><strong>{totals.applied}</strong><small>적용 증거 연결</small></div></CardContent></Card>
        <Card><CardContent><ShieldCheck /><div><span>관측된 재발 방지</span><strong>{totals.recurrence}</strong><small>결과 기록이 있는 건만</small></div></CardContent></Card>
        <Card><CardContent><Clock3 /><div><span>재검증 필요</span><strong>{totals.due}</strong><small>유효기간 경과</small></div></CardContent></Card>
      </div>
      <nav className="team-tabs" role="tablist" aria-label="운영 지식 섹션">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            id={`ti-tab-${item.id}`}
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`ti-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => moveTab(event, item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div role="tabpanel" id={`ti-panel-${tab}`} aria-labelledby={`ti-tab-${tab}`} className="ops-tabpanel">
        {tab === "teams" ? (
          <>
            <div className="team-grid">{data.teams.map((team) => <TeamCard team={team} key={team.id} onOpen={() => onOpenTeam?.(team.id)} />)}</div>
            <TeamRoster teams={data.teams} onOpenTeam={(teamId) => onOpenTeam?.(teamId)} onOpenDocument={setOpenDocument} />
          </>
        ) : tab === "instructions" ? <InstructionsPanel onOpen={setOpenDocument} />
          : tab === "skills" ? <SkillDeckPanel onOpen={setOpenDocument} />
            : tab === "mcp" ? <McpPanel onOpen={setOpenDocument} />
              : tab === "growth" ? <GrowthLedger onOpen={setOpenDocument} />
                : tab === "knowledge" ? <Card><CardContent className="team-list">{data.knowledge.length > 0 ? data.knowledge.map((item) => <KnowledgeRow key={item.id} item={item} onSelect={() => setSelected(item)} />) : <div className="team-list-empty"><FileCheck2 /><p>아직 등록된 지식 후보가 없습니다.</p></div>}</CardContent></Card>
                  : <Card><CardContent className="team-list">{data.reviewQueue.length > 0 ? data.reviewQueue.map((item) => <div className="review-row" key={item.id}><AlertTriangle size={16} /><div><strong>{item.knowledgeId}</strong><span>{item.reason}</span></div><Badge variant="outline">{item.priority}</Badge></div>) : <div className="team-list-empty"><ShieldCheck /><p>현재 검토 대기 항목이 없습니다.</p></div>}</CardContent></Card>}
      </div>
      {selected && <div className="team-detail-overlay" onClick={() => setSelected(null)}><aside className="team-detail" onClick={(event) => event.stopPropagation()}><header><div><span>KNOWLEDGE EVIDENCE</span><h2>{selected.title}</h2></div><Button variant="ghost" onClick={() => setSelected(null)}>닫기</Button></header><div className="team-detail-body"><Badge className={selected.evidenceValidated ? "source-live" : "source-offline"}>{selected.evidenceValidated ? "근거 검증됨" : "검증 제외"}</Badge><p>{selected.summary}</p><dl><div><dt>생산자</dt><dd>{selected.producerActor}</dd></div><div><dt>독립 검수자</dt><dd>{selected.reviewerActor ?? "없음"}</dd></div><div><dt>프로젝트</dt><dd>{selected.projectIds.join(", ") || "없음"}</dd></div><div><dt>근거 ID</dt><dd>{selected.evidenceIds.join(", ") || "없음"}</dd></div><div><dt>검증 시각</dt><dd>{formatMoment(selected.verifiedAt)}</dd></div><div><dt>관측 결과</dt><dd>{selected.observedOutcome ?? "기록 없음"}</dd></div></dl>{selected.validationIssues.length > 0 && <div className="validation-issues"><strong>집계 제외 사유</strong>{selected.validationIssues.map((issue) => <span key={issue}>{issue}</span>)}</div>}</div></aside></div>}
      <DocumentDrawer path={openDocument} onClose={() => setOpenDocument(null)} />
    </section>
  )
}

export function TeamIntelligence({ selectedTeamId = "", onOpenTeam, onCloseTeam }: { selectedTeamId?: string; onOpenTeam?: (teamId: string) => void; onCloseTeam?: () => void }) {
  const [data, setData] = useState<TeamIntelligenceResponse | null>(null)
  const [error, setError] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  async function load() {
    setRefreshing(true); setError("")
    try { setData(await api.teamIntelligence()) }
    catch (reason) { setError(String(reason)) }
    finally { setRefreshing(false) }
  }
  useEffect(() => { void load() }, [])
  return <TeamIntelligenceLoadState data={data} error={error} refreshing={refreshing} onRetry={() => void load()} selectedTeamId={selectedTeamId} onOpenTeam={onOpenTeam} onCloseTeam={onCloseTeam} />
}

export function TeamIntelligenceLoadState({ data, error, refreshing, onRetry, selectedTeamId, onOpenTeam, onCloseTeam }: {
  data: TeamIntelligenceResponse | null
  error: string
  refreshing: boolean
  onRetry: () => void
  selectedTeamId?: string
  onOpenTeam?: (teamId: string) => void
  onCloseTeam?: () => void
}) {
  if (!data && error) return <div className="error-banner"><span>{error}</span><button onClick={onRetry}>다시 시도</button></div>
  if (!data) return <div className="map-loading"><LoaderCircle className="animate-spin" />팀 지식 원장을 읽는 중입니다</div>
  return <>{error && <div className="error-banner"><span>{error} · 마지막 정상 화면을 유지합니다.</span><button onClick={onRetry}>다시 시도</button></div>}<TeamIntelligenceView data={data} refreshing={refreshing} onRefresh={onRetry} selectedTeamId={selectedTeamId} onOpenTeam={onOpenTeam} onCloseTeam={onCloseTeam} /></>
}
