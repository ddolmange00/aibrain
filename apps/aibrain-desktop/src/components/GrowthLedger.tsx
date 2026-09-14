import { useEffect, useMemo, useRef, useState } from "react"
import { ClipboardCheck, GraduationCap, MessageSquareWarning, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { LESSONS_PATH, OperationsStateBanner, parseLessons } from "@/components/TeamRoom"
import { OpsFailure, OpsHeading, OpsLoading, OpsNote, formatMoment } from "@/components/OperatingManual"
import { api } from "@/lib/api"
import type { OperationsOverviewResponse, TeamLesson } from "@/lib/types"

export const FEEDBACK_PATH = "main/teams/feedback.v1.jsonl"
const FEEDBACK_SCHEMA_VERSION = "aibrain-team-feedback/v1"

export type FeedbackEntry = {
  id: string
  date: string
  project: string
  what: string
  rule: string
  severity: string
  quote: string
  evidence: string
}

export type ParsedFeedback = { entries: FeedbackEntry[]; invalidLines: number; headerIssue: string }

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

/**
 * 질책 피드백 원장(JSONL). 첫 행은 스키마 헤더, 나머지는 한 줄 한 건.
 * project·what·rule만 필수다. 원장에 실제로 섞여 있는 옛 형태(`at`/`from`/`evidence`, severity 누락)를
 * 형식 불일치로 버리지 않고 읽되, 비어 있는 칸은 화면에서 "미기록"으로 드러낸다.
 */
export function parseFeedback(body: string): ParsedFeedback {
  const lines = body.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0)
  if (lines.length === 0) return { entries: [], invalidLines: 0, headerIssue: `${FEEDBACK_PATH}이 비어 있습니다` }
  let headerIssue = ""
  try {
    const header = JSON.parse(lines[0]) as { schemaVersion?: unknown }
    if (header.schemaVersion !== FEEDBACK_SCHEMA_VERSION) {
      headerIssue = `첫 행 schemaVersion이 ${FEEDBACK_SCHEMA_VERSION}이 아닙니다: ${String(header.schemaVersion)}`
    }
  } catch (reason) {
    headerIssue = `첫 행 스키마 헤더를 읽지 못했습니다: ${String(reason)}`
  }
  let invalidLines = 0
  const entries: FeedbackEntry[] = []
  lines.slice(1).forEach((line, index) => {
    let record: Record<string, unknown>
    try { record = JSON.parse(line) as Record<string, unknown> }
    catch { invalidLines += 1; return }
    const project = text(record.project)
    const what = text(record.what)
    const rule = text(record.rule)
    if (!project || !what || !rule) { invalidLines += 1; return }
    const stamp = text(record.at)
    const date = text(record.date) || stamp.slice(0, 10)
    entries.push({
      id: text(record.id) || `${project}-${date || "no-date"}-${index}`,
      date,
      project,
      what,
      rule,
      severity: text(record.severity),
      quote: text(record.source) || text(record.from),
      evidence: text(record.evidence),
    })
  })
  entries.sort((left, right) => right.date.localeCompare(left.date))
  return { entries, invalidLines, headerIssue }
}

export type GrowthEvent = {
  key: string
  kind: "lesson" | "feedback" | "work"
  sortKey: string
  dateLabel: string
  headline: string
  body: string
  rule: string
  quote: string
  tags: string[]
  reference: string
  severity: string
}

function openablePath(reference: string) {
  return reference.length > 0 && !/\s/.test(reference) && reference.includes("/")
}

export function buildGrowthEvents(
  lessons: TeamLesson[],
  feedback: FeedbackEntry[],
  overview: OperationsOverviewResponse | null,
): GrowthEvent[] {
  const events: GrowthEvent[] = []
  for (const lesson of lessons) {
    events.push({
      key: `lesson-${lesson.id}`,
      kind: "lesson",
      sortKey: lesson.date,
      dateLabel: lesson.date,
      headline: `${lesson.teamId} · ${lesson.roleSlotId}`,
      body: lesson.lesson,
      rule: "",
      quote: "",
      tags: [lesson.project, lesson.workId, lesson.status],
      reference: lesson.evidenceRef,
      severity: "",
    })
  }
  for (const entry of feedback) {
    events.push({
      key: `feedback-${entry.id}`,
      kind: "feedback",
      sortKey: entry.date,
      dateLabel: entry.date || "날짜 미기록",
      headline: entry.project,
      body: entry.what,
      rule: entry.rule,
      quote: entry.quote,
      tags: [entry.id],
      reference: entry.evidence,
      severity: entry.severity,
    })
  }
  for (const item of overview?.workItems ?? []) {
    if (!item.completedAt) continue
    events.push({
      key: `work-${item.workId}`,
      kind: "work",
      sortKey: item.completedAt,
      dateLabel: item.completedAt.slice(0, 10),
      headline: item.teamId ?? "팀 미지정",
      body: item.title,
      rule: "",
      quote: "",
      tags: [item.projectId ?? "프로젝트 미지정", `위험 ${item.riskLevel}`, `완료 ${formatMoment(item.completedAt)}`, `근거 ${item.evidence?.artifactCount ?? 0}건`],
      reference: item.workId,
      severity: "",
    })
  }
  return events.sort((left, right) => right.sortKey.localeCompare(left.sortKey))
}

type Filter = "all" | GrowthEvent["kind"]

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "feedback", label: "질책 피드백" },
  { id: "lesson", label: "교훈" },
  { id: "work", label: "완료 작업" },
]

const KIND_LABEL: Record<GrowthEvent["kind"], string> = { lesson: "교훈", feedback: "질책", work: "완료 작업" }

export function GrowthLedgerView({ events, counts, overview, issues, onOpen }: {
  events: GrowthEvent[]
  counts: { lesson: number; feedback: number; work: number }
  overview: OperationsOverviewResponse | null
  issues: string[]
  onOpen: (path: string) => void
}) {
  const [filter, setFilter] = useState<Filter>("all")
  const visible = filter === "all" ? events : events.filter((event) => event.kind === filter)
  return (
    <div className="ops-panel">
      <OpsHeading
        icon={<TrendingUp aria-hidden="true" />}
        kicker="GROWTH LEDGER"
        title="성장 축 — 쌓이는 것만 표시"
        badge={<Badge variant="outline">{LESSONS_PATH} · {FEEDBACK_PATH} · Agent OS</Badge>}
      />
      <OpsNote title="이 화면은 문서 수·토큰 수를 성장으로 바꿔 세지 않습니다">
        기록된 교훈·질책·완료 작업만 시간순으로 쌓입니다. 항목이 없으면 그 원장이 비어 있다는 뜻입니다.
      </OpsNote>
      {issues.map((issue) => <OpsFailure key={issue} title="원장 읽기 결함" detail={issue} />)}
      <div className="team-overview-grid">
        <Card><CardContent><MessageSquareWarning aria-hidden="true" /><div><span>질책 피드백</span><strong>{counts.feedback}</strong><small>{FEEDBACK_PATH}</small></div></CardContent></Card>
        <Card><CardContent><GraduationCap aria-hidden="true" /><div><span>기록된 교훈</span><strong>{counts.lesson}</strong><small>{LESSONS_PATH}</small></div></CardContent></Card>
        <Card><CardContent><ClipboardCheck aria-hidden="true" /><div><span>완료 작업</span><strong>{counts.work}</strong><small>completedAt이 기록된 건만</small></div></CardContent></Card>
      </div>
      {overview && <OperationsStateBanner state={overview.state} />}
      <div className="inbox-chips" role="group" aria-label="성장 기록 종류">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={filter === item.id ? "active" : ""}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label} {item.id === "all" ? events.length : counts[item.id]}
          </button>
        ))}
      </div>
      {visible.length === 0
        ? <div className="team-room-empty"><TrendingUp aria-hidden="true" /><p>이 종류로 기록된 항목이 없습니다. 원장 파일에 행이 추가되면 여기에 최신순으로 쌓입니다.</p></div>
        : <ol className="ops-timeline">
          {visible.map((event) => (
            <li key={event.key} className={`ops-event ops-event-${event.kind}`}>
              <div className="ops-event-rail">
                <span className="ops-event-dot" aria-hidden="true" />
                <span className="ops-event-date">{event.dateLabel}</span>
              </div>
              <div className="ops-event-body">
                <div className="ops-event-meta">
                  <Badge className={event.kind === "feedback" ? "source-manual" : event.kind === "lesson" ? "source-live" : "source-offline"}>{KIND_LABEL[event.kind]}</Badge>
                  {event.kind === "feedback" && (event.severity
                    ? <Badge variant={event.severity === "critical" || event.severity === "high" ? "destructive" : "outline"}>심각도 {event.severity}</Badge>
                    : <Badge className="source-offline">심각도 미기록</Badge>)}
                  <strong>{event.headline}</strong>
                  {event.tags.filter(Boolean).map((tag) => <span key={tag}>{tag}</span>)}
                </div>
                <p>{event.body}</p>
                {event.quote && <p className="ops-event-quote"><span>대표님 원문</span>{event.quote}</p>}
                {event.rule && <p className="ops-event-rule"><span>고정 규칙</span>{event.rule}</p>}
                {event.reference && (openablePath(event.reference)
                  ? <button type="button" className="canonical-ref ops-open" onClick={() => onOpen(event.reference)}><span>{event.reference}</span></button>
                  : <code className="ops-event-ref">{event.reference}</code>)}
              </div>
            </li>
          ))}
        </ol>}
    </div>
  )
}

export function GrowthLedger({ onOpen }: { onOpen: (path: string) => void }) {
  const [lessons, setLessons] = useState<TeamLesson[] | null>(null)
  const [feedback, setFeedback] = useState<FeedbackEntry[] | null>(null)
  const [overview, setOverview] = useState<OperationsOverviewResponse | null>(null)
  const [issues, setIssues] = useState<string[]>([])
  const generation = useRef(0)

  useEffect(() => {
    const request = ++generation.current
    const problems: string[] = []
    const lessonTask = api.readSource(LESSONS_PATH)
      .then((body) => {
        const parsed = parseLessons(body)
        if (parsed.headerIssue) problems.push(`${LESSONS_PATH}: ${parsed.headerIssue}`)
        if (parsed.invalidLines > 0) problems.push(`${LESSONS_PATH}: 형식이 깨진 ${parsed.invalidLines}행을 표시하지 못했습니다`)
        return parsed.lessons
      })
      .catch((reason) => { problems.push(`${LESSONS_PATH}을 읽지 못했습니다: ${String(reason)}`); return [] as TeamLesson[] })
    const feedbackTask = api.readSource(FEEDBACK_PATH)
      .then((body) => {
        const parsed = parseFeedback(body)
        if (parsed.headerIssue) problems.push(`${FEEDBACK_PATH}: ${parsed.headerIssue}`)
        if (parsed.invalidLines > 0) problems.push(`${FEEDBACK_PATH}: 형식이 깨진 ${parsed.invalidLines}행을 표시하지 못했습니다`)
        return parsed.entries
      })
      .catch((reason) => { problems.push(`${FEEDBACK_PATH}을 읽지 못했습니다: ${String(reason)}`); return [] as FeedbackEntry[] })
    const overviewTask = api.operationsOverview()
      .catch((reason) => { problems.push(`Agent OS 원장을 읽지 못했습니다: ${String(reason)}`); return null })
    Promise.all([lessonTask, feedbackTask, overviewTask]).then(([loadedLessons, loadedFeedback, loadedOverview]) => {
      if (generation.current !== request) return
      setLessons(loadedLessons); setFeedback(loadedFeedback); setOverview(loadedOverview); setIssues(problems)
    })
    return () => { generation.current += 1 }
  }, [])

  const events = useMemo(
    () => (lessons && feedback ? buildGrowthEvents(lessons, feedback, overview) : []),
    [lessons, feedback, overview],
  )
  if (!lessons || !feedback) return <OpsLoading>성장 원장을 읽는 중입니다</OpsLoading>
  return (
    <GrowthLedgerView
      events={events}
      counts={{
        lesson: events.filter((event) => event.kind === "lesson").length,
        feedback: events.filter((event) => event.kind === "feedback").length,
        work: events.filter((event) => event.kind === "work").length,
      }}
      overview={overview}
      issues={issues}
      onOpen={onOpen}
    />
  )
}
