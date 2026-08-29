// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TeamRoom, TeamRoomView } from "./TeamRoom"
import { api } from "@/lib/api"
import type { TeamIntelligenceSource, TeamKnowledge, TeamRoomResponse, TeamSummary } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamRoom: vi.fn(), teamArchive: vi.fn(), browseTeamArchive: vi.fn(), readSource: vi.fn() } }))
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
