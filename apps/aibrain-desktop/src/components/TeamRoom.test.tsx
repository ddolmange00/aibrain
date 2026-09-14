// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { LESSONS_PATH, TeamRoom, TeamRoomView, type TeamRoomTab } from "./TeamRoom"
import { api } from "@/lib/api"
import type { OperationsArchiveResponse, OperationsOverviewResponse, OperationsReadState, OperationsWorkItem, TeamIntelligenceSource, TeamKnowledge, TeamRoomResponse, TeamSummary } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamRoom: vi.fn(), teamArchive: vi.fn(), browseTeamArchive: vi.fn(), readSource: vi.fn(), operationsOverview: vi.fn(), operationsArchiveItems: vi.fn(), workDetail: vi.fn() } }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const team: TeamSummary = {
  id: "uiux-production", name: "UIUX 제작팀", purpose: "최고의 화면과 위젯을 구현한다",
  capabilities: ["visual-design"], knowledgeCount: 0, candidateCount: 0, verifiedCount: 0,
  appliedCount: 0, revalidationDueCount: 0, rejectedCount: 0, crossProjectAdoptionCount: 0,
  recurrencePreventedCount: 0, lastVerifiedAt: null, latestLearning: null, coverage: { validated: 0, total: 1 },
}
const room: TeamRoomResponse = {
  schemaVersion: "aibrain-team-room/v1", teamId: "uiux-production", sourcePath: "main/teams",
  principles: ["정본을 복제하지 않는다"],
  roleSlots: [{ id: "design-lead", title: "디자인 리드", responsibility: "방향 설정", assignmentStatus: "unassigned", providerPolicy: "cloud", instructions: ["근거를 선택한다"], instructionRefs: ["main/agents/designer.md"] }],
  resources: [], validationIssues: [],
}
const source: TeamIntelligenceSource = { kind: "agent-os-export", label: "signed but untrusted", snapshotPath: "ledger.json", trustStatus: "signed-untrusted", exportId: "e1", exportSequence: 1, keyId: "dev", instanceId: "agent-os-dev", epoch: 1, includedThroughEventSequence: 0, policyVersion: "v1" }
const unverified: TeamKnowledge = { id: "k1", teamId: team.id, title: "검증 전 메모", summary: "참고용", status: "candidate", capabilityIds: [], projectIds: [], evidenceIds: [], producerActor: "coder", reviewerActor: null, reviewerIndependent: false, verifiedAt: null, revalidateAfter: null, observedOutcome: null, recurrencePrevented: false, evidenceValidated: false, revalidationDue: false, validationIssues: ["신뢰 체인 미연결"] }

function deferred<T>() { let resolve!: (value: T) => void; const promise = new Promise<T>((ok) => { resolve = ok }); return { promise, resolve } }
function roomFor(teamId: string, title: string): TeamRoomResponse { return { ...room, teamId, roleSlots: [{ ...room.roleSlots[0], id: `${teamId}-role`, title }] } }

describe("TeamRoomView", () => {
  it("keeps role slots honest and exposes the team-specific archive", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[]} activeTab="members" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} trustStatus={source.trustStatus} />)
    expect(html).toContain("구성원·지침"); expect(html).toContain("디자인 리드"); expect(html).toContain("미배정 역할 슬롯")
    expect(html).toContain("팀 전용 아카이브"); expect(html).not.toContain("디자인·시각 레퍼런스")
  })

  it("keeps untrusted records out of verified knowledge", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[unverified]} activeTab="knowledge" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} trustStatus={source.trustStatus} />)
    expect(html).toContain("현재 신뢰 체인을 통과한 검증 지식이 없습니다")
    expect(html).toContain("미검증 참고 기록"); expect(html).toContain("성장 수치 제외")
  })

  it("ignores a late Team A response after switching to Team B", async () => {
    const a = deferred<TeamRoomResponse>(); const b = deferred<TeamRoomResponse>()
    vi.mocked(api.teamRoom).mockImplementation((teamId) => teamId === "coding" ? a.promise : b.promise)
    vi.mocked(api.teamArchive).mockImplementation(async (teamId) => ({ schemaVersion: "aibrain-team-archive/v1", sourcePath: "profiles", revision: "r1", profile: { teamId, title: `${teamId} archive`, description: "archive", defaultNode: "all", nodes: [{ id: "all", parentId: null, label: "전체", description: "전체", itemCount: 0, localReadyCount: 0, metadataOnlyCount: 0 }] } }))
    vi.mocked(api.browseTeamArchive).mockImplementation(async (teamId, nodeId) => ({ teamId, nodeId, revision: "r1", items: [], nextCursor: null, localAssetCount: 0, totalCount: 0 }))
    const coding = { ...team, id: "coding", name: "코딩팀" }; const research = { ...team, id: "research", name: "리서치팀" }
    const view = render(<TeamRoom team={coding} knowledge={[]} source={source} onBack={() => undefined} />)
    view.rerender(<TeamRoom team={research} knowledge={[]} source={source} onBack={() => undefined} />)
    await act(async () => { b.resolve(roomFor("research", "리서치 역할")); await b.promise })
    expect(await screen.findByText("리서치팀")).toBeTruthy()
    screen.getByRole("tab", { name: "구성원·지침" }).click()
    expect(await screen.findByText("리서치 역할")).toBeTruthy()
    await act(async () => { a.resolve(roomFor("coding", "늦은 코딩 역할")); await a.promise })
    expect(screen.queryByText("늦은 코딩 역할")).toBeNull()
  })
})

const readState: OperationsReadState = {
  health: "healthy", dataOrigin: "live", trustStatus: "trusted-baseline", message: "Agent OS 원장과 아카이브 참조를 검증했습니다",
  sourceLabel: "로컬 Agent OS", generatedAt: "2026-09-14T00:00:00Z", includedThroughEventSequence: 12, registryRevision: "r-9", warnings: [],
}
const evidence = { bundleId: "B-1", revision: 2, manifestDigest: "d1", artifactCount: 1, artifacts: [{ artifactId: "A-1", kind: "test-log", uri: "artifact://a-1", mediaType: "text/plain", size: 12, sha256: "a".repeat(64), capturedAt: "2026-09-13T02:00:00Z", environment: "local" }] }
function workItem(workId: string, title: string, teamId: string | null, requiredTeamIds: string[] = []): OperationsWorkItem {
  return { workId, projectId: "aibrain", title, status: "completed", riskLevel: "low", scope: "repo", teamId, requiredTeamIds, eventCount: 6, startedAt: "2026-09-13T01:00:00Z", updatedAt: "2026-09-13T03:00:00Z", completedAt: "2026-09-13T03:00:00Z", evidence }
}
const overview: OperationsOverviewResponse = {
  schemaVersion: "aibrain-agent-os-operations/v1", state: readState, isEmpty: false, teams: [], reviewQueue: [], providerData: null, providers: [], archiveItemCount: 1,
  workItems: [workItem("W-1", "팀 룸 배선 구현", "uiux-production"), workItem("W-2", "남의 팀 작업", "coding")],
}
const archiveResponse: OperationsArchiveResponse = {
  schemaVersion: "aibrain-agent-os-archive-items/v1", state: readState, teamId: "uiux-production", nodeId: null,
  items: [{ id: "AR-1", workId: "W-1", projectId: "aibrain", bundleId: "B-1", revision: 2, artifactId: "A-1", title: "팀 룸 스크린샷", kind: "screenshot", mediaType: "image/png", size: 2048, sha256: "b".repeat(64), uri: "artifact://ar-1", capturedAt: "2026-09-13T03:10:00Z", environment: "local", evidenceEventId: "E-1", manifestDigest: "d1", verificationCommand: "npx vitest run", archiveTarget: { teamId: "uiux-production", nodeId: "screens" } }],
}
const lessonsBody = [
  JSON.stringify({ schemaVersion: "aibrain-team-lessons/v1" }),
  JSON.stringify({ id: "L-1", teamId: "uiux-production", roleSlotId: "design-lead", workId: "W-1", project: "aibrain", date: "2026-09-13", lesson: "탭만 만들고 데이터를 배선하지 않으면 화면이 거짓말을 한다", evidenceRef: "main/teams/README.md", status: "adopted" }),
  JSON.stringify({ id: "L-2", teamId: "coding", roleSlotId: "coder", workId: "W-2", project: "aibrain", date: "2026-09-12", lesson: "다른 팀 교훈", evidenceRef: "main/README.md", status: "adopted" }),
  "{broken",
].join("\n")

function renderRoom(activeTab: TeamRoomTab, roomOverride: TeamRoomResponse = room) {
  return render(<TeamRoomView team={team} room={roomOverride} knowledge={[]} activeTab={activeTab} onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} trustStatus={source.trustStatus} />)
}

describe("팀 룸 자원·완료 작업·교훈", () => {
  it("장비·스킬 자원의 목적과 정본 경로를 보여준다", () => {
    const opened: string[] = []
    const withResources: TeamRoomResponse = { ...room, resources: [{ id: "uiux-impeccable", teamIds: ["uiux-production"], kind: "method", title: "impeccable", summary: "화면을 고급스럽게 다듬는 절차", status: "baseline", canonicalRef: "domains/create/web/skills/impeccable/SKILL.md", tags: ["ui", "polish"] }] }
    render(<TeamRoomView team={team} room={withResources} knowledge={[]} activeTab="members" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={(path) => opened.push(path)} trustStatus={source.trustStatus} />)
    expect(screen.getByText("장비·스킬")).toBeTruthy()
    expect(screen.getByText("impeccable")).toBeTruthy()
    expect(screen.getByText("화면을 고급스럽게 다듬는 절차")).toBeTruthy()
    screen.getByText("domains/create/web/skills/impeccable/SKILL.md").click()
    expect(opened).toEqual(["domains/create/web/skills/impeccable/SKILL.md"])
  })

  it("완료 작업 탭에 그 팀의 Agent OS 작업과 봉인 근거만 그린다", async () => {
    vi.mocked(api.operationsOverview).mockResolvedValue(overview)
    vi.mocked(api.operationsArchiveItems).mockResolvedValue(archiveResponse)
    renderRoom("operations")
    expect(await screen.findByText("팀 룸 배선 구현")).toBeTruthy()
    expect(screen.queryByText("남의 팀 작업")).toBeNull()
    expect(screen.getByText(/완료 2026-09-13T03:00:00Z/)).toBeTruthy()
    expect(screen.getByText(/근거 artifact 1개/)).toBeTruthy()
    expect(screen.getByText("팀 룸 스크린샷")).toBeTruthy()
    expect(vi.mocked(api.operationsArchiveItems).mock.calls[0][0]).toBe("uiux-production")
  })

  it("Agent OS 원장을 읽지 못하면 오류를 그대로 보여준다", async () => {
    vi.mocked(api.operationsOverview).mockRejectedValue("연결이 거부되었습니다 (127.0.0.1:8787)")
    vi.mocked(api.operationsArchiveItems).mockResolvedValue(archiveResponse)
    renderRoom("operations")
    expect(await screen.findByText(/연결이 거부되었습니다 \(127\.0\.0\.1:8787\)/)).toBeTruthy()
    expect(screen.queryByText("팀 룸 배선 구현")).toBeNull()
  })

  it("교훈 탭은 팀 교훈만 최신순으로 그리고 깨진 행 수를 밝힌다", async () => {
    vi.mocked(api.readSource).mockResolvedValue(lessonsBody)
    renderRoom("lessons")
    expect(await screen.findByText("탭만 만들고 데이터를 배선하지 않으면 화면이 거짓말을 한다")).toBeTruthy()
    expect(screen.queryByText("다른 팀 교훈")).toBeNull()
    expect(screen.getByText("형식이 깨진 교훈 1행을 표시하지 못했습니다")).toBeTruthy()
    expect(vi.mocked(api.readSource).mock.calls[0][0]).toBe(LESSONS_PATH)
  })

  it("교훈 원장이 없으면 빈 상태와 원인을 함께 밝힌다", async () => {
    vi.mocked(api.readSource).mockRejectedValue("파일을 찾지 못했습니다")
    renderRoom("lessons")
    expect(await screen.findByText("아직 기록된 교훈이 없습니다")).toBeTruthy()
    expect(screen.getByText(/교훈 원장을 읽지 못했습니다: 파일을 찾지 못했습니다/)).toBeTruthy()
  })
})
