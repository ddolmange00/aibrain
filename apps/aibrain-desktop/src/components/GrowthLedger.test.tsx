// @vitest-environment jsdom
import { cleanup } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { FEEDBACK_PATH, GrowthLedgerView, buildGrowthEvents, parseFeedback } from "./GrowthLedger"
import type { OperationsOverviewResponse, TeamLesson } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { readSource: vi.fn(), operationsOverview: vi.fn() } }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const FEEDBACK_BODY = [
  '{"schemaVersion": "aibrain-team-feedback/v1"}',
  '{"id": "fb-01", "date": "2026-09-14", "project": "aibrain", "what": "쉬운 요청에 조사를 길게 붙였다", "rule": "답이 있는 요청은 바로 만든다", "severity": "high"}',
  '{"id": "fb-02", "date": "2026-09-12", "project": "aibrain", "what": "이름으로 프로세스를 일괄 종료했다", "rule": "내가 띄운 PID만 종료한다", "severity": "critical"}',
].join("\n")

const lessons: TeamLesson[] = [{
  id: "coding-01", teamId: "coding", roleSlotId: "implementation-worker", workId: "W-1",
  project: "aibrain", date: "2026-09-13", lesson: "생산자→소비자 경로를 api 호출 유무로 먼저 확인한다",
  evidenceRef: "apps/aibrain-desktop/src/components/TeamRoom.tsx", status: "approved",
}]

const overview = {
  schemaVersion: "aibrain-agent-os-operations/v1",
  state: { health: "healthy", dataOrigin: "agent-os", trustStatus: "trusted", message: "정상", sourceLabel: "Agent OS", generatedAt: "2026-09-14T00:00:00Z", includedThroughEventSequence: 4, registryRevision: "r1", warnings: [] },
  isEmpty: false,
  teams: [],
  workItems: [
    { workId: "W-9", projectId: "aibrain", title: "Team OS 룸 배선", status: "completed", riskLevel: "normal", scope: "app", teamId: "coding", requiredTeamIds: [], eventCount: 3, startedAt: "2026-09-11T00:00:00Z", updatedAt: "2026-09-11T09:00:00Z", completedAt: "2026-09-11T09:00:00Z", evidence: null },
    { workId: "W-10", projectId: "aibrain", title: "진행 중 작업", status: "active", riskLevel: "normal", scope: "app", teamId: "coding", requiredTeamIds: [], eventCount: 1, startedAt: "2026-09-14T00:00:00Z", updatedAt: "2026-09-14T00:00:00Z", completedAt: null, evidence: null },
  ],
  reviewQueue: [],
  providerData: null,
  providers: [],
  archiveItemCount: 0,
} as unknown as OperationsOverviewResponse

describe("parseFeedback", () => {
  it("reads every feedback record newest first", () => {
    const parsed = parseFeedback(FEEDBACK_BODY)
    expect(parsed.headerIssue).toBe("")
    expect(parsed.invalidLines).toBe(0)
    expect(parsed.entries.map((entry) => entry.id)).toEqual(["fb-01", "fb-02"])
    expect(parsed.entries[1].severity).toBe("critical")
  })

  it("counts broken lines instead of hiding them", () => {
    const parsed = parseFeedback(`{"schemaVersion": "aibrain-team-feedback/v1"}\n{not json}\n{"id": "fb-03"}`)
    expect(parsed.invalidLines).toBe(2)
    expect(parsed.entries).toEqual([])
  })

  it("keeps older-shaped records and marks the missing fields instead of dropping them", () => {
    const parsed = parseFeedback([
      '{"schemaVersion": "aibrain-team-feedback/v1"}',
      '{"at": "2026-09-14T21:50:00+09:00", "project": "crypto", "from": "대표님", "what": "빈칸을 오판했다", "rule": "출처를 먼저 실측한다", "evidence": "pipeline/results/report.md"}',
      '{"id": "fb-x", "date": "2026-09-14", "project": "stockbot-v3", "what": "grep를 반복했다", "rule": "탐색은 1회로 묶는다", "source": "대표님: 더 빠르게 탐색해", "status": "recorded"}',
    ].join("\n"))
    expect(parsed.invalidLines).toBe(0)
    expect(parsed.entries).toHaveLength(2)
    const legacy = parsed.entries.find((entry) => entry.project === "crypto")
    expect(legacy?.date).toBe("2026-09-14")
    expect(legacy?.severity).toBe("")
    expect(legacy?.quote).toBe("대표님")
    expect(legacy?.evidence).toBe("pipeline/results/report.md")
    expect(parsed.entries.find((entry) => entry.project === "stockbot-v3")?.quote).toContain("더 빠르게 탐색해")
  })

  it("shows an unrecorded severity as unrecorded on the timeline", () => {
    const events = buildGrowthEvents([], parseFeedback([
      '{"schemaVersion": "aibrain-team-feedback/v1"}',
      '{"project": "crypto", "what": "빈칸을 오판했다", "rule": "출처를 먼저 실측한다"}',
    ].join("\n")).entries, null)
    const html = renderToStaticMarkup(
      <GrowthLedgerView events={events} counts={{ lesson: 0, feedback: 1, work: 0 }} overview={null} issues={[]} onOpen={() => undefined} />,
    )
    expect(html).toContain("심각도 미기록")
    expect(html).toContain("날짜 미기록")
  })

  it("names a schema mismatch in the first line", () => {
    const parsed = parseFeedback('{"schemaVersion": "other/v9"}')
    expect(parsed.headerIssue).toContain("aibrain-team-feedback/v1")
  })

  it("says the ledger is empty rather than returning a silent zero", () => {
    expect(parseFeedback("   \n\n").headerIssue).toContain(FEEDBACK_PATH)
  })
})

describe("buildGrowthEvents", () => {
  it("merges lessons, feedback and completed work into one newest-first timeline", () => {
    const events = buildGrowthEvents(lessons, parseFeedback(FEEDBACK_BODY).entries, overview)
    expect(events.map((event) => event.key)).toEqual(["feedback-fb-01", "lesson-coding-01", "feedback-fb-02", "work-W-9"])
  })

  it("excludes work that has no completion record", () => {
    const events = buildGrowthEvents([], [], overview)
    expect(events).toHaveLength(1)
    expect(events[0].key).toBe("work-W-9")
  })
})

describe("GrowthLedgerView", () => {
  const events = buildGrowthEvents(lessons, parseFeedback(FEEDBACK_BODY).entries, overview)

  it("shows the rule a feedback entry pinned and its severity", () => {
    const html = renderToStaticMarkup(
      <GrowthLedgerView
        events={events}
        counts={{ lesson: 1, feedback: 2, work: 1 }}
        overview={overview}
        issues={[]}
        onOpen={() => undefined}
      />,
    )
    expect(html).toContain("심각도 critical")
    expect(html).toContain("내가 띄운 PID만 종료한다")
    expect(html).toContain("고정 규칙")
    expect(html).toContain("Team OS 룸 배선")
    expect(html).toContain("문서 수·토큰 수를 성장으로 바꿔 세지 않습니다")
  })

  it("keeps a non-path evidence reference as plain text instead of a dead open button", () => {
    const mixed = buildGrowthEvents(
      [{ ...lessons[0], evidenceRef: "c3ba073 · apps/aibrain-desktop/src/components/TeamRoom.tsx" }],
      [], null,
    )
    const html = renderToStaticMarkup(
      <GrowthLedgerView events={mixed} counts={{ lesson: 1, feedback: 0, work: 0 }} overview={null} issues={[]} onOpen={() => undefined} />,
    )
    expect(html).toContain("ops-event-ref")
    expect(html).toContain("c3ba073")
  })

  it("reports ledger read defects on the panel", () => {
    const html = renderToStaticMarkup(
      <GrowthLedgerView events={[]} counts={{ lesson: 0, feedback: 0, work: 0 }} overview={null} issues={["main/teams/feedback.v1.jsonl을 읽지 못했습니다: 파일을 찾지 못했습니다"]} onOpen={() => undefined} />,
    )
    expect(html).toContain("원장 읽기 결함")
    expect(html).toContain("파일을 찾지 못했습니다")
    expect(html).toContain("이 종류로 기록된 항목이 없습니다")
  })
})
