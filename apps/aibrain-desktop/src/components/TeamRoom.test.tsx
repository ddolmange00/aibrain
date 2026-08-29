// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TeamRoom, TeamRoomView } from "./TeamRoom"
import { api } from "@/lib/api"
import type { TeamIntelligenceSource, TeamKnowledge, TeamRoomResponse, TeamSummary, TeamVisualSearchResponse } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamRoom: vi.fn(), searchTeamVisuals: vi.fn(), readSource: vi.fn() } }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const team: TeamSummary = {
  id: "uiux-production", name: "UIUX 제작팀", purpose: "최고의 화면과 위젯을 구현한다",
  capabilities: ["visual-design"], knowledgeCount: 0, candidateCount: 0, verifiedCount: 0,
  appliedCount: 0, revalidationDueCount: 0, rejectedCount: 0,
  crossProjectAdoptionCount: 0, recurrencePreventedCount: 0, lastVerifiedAt: null,
  latestLearning: null, coverage: { validated: 0, total: 1 },
}

const room: TeamRoomResponse = {
  schemaVersion: "aibrain-team-room/v1", teamId: "uiux-production",
  sourcePath: "main/teams", principles: ["정본을 복제하지 않는다"],
  roleSlots: [{ id: "design-lead", title: "디자인 리드", responsibility: "방향 설정", assignmentStatus: "unassigned", providerPolicy: "cloud", instructions: ["근거를 선택한다"], instructionRefs: ["main/agents/designer.md"] }],
  resources: [{ id: "catalog", teamIds: ["uiux-production"], kind: "design-catalog", title: "UI 카탈로그", summary: "검증 예시", status: "validated", canonicalRef: "domains/create/web/catalog/manifest.json", tags: ["ui"] }],
  validationIssues: [],
}

const source: TeamIntelligenceSource = {
  kind: "agent-os-export", label: "signed but untrusted", snapshotPath: "ledger.json",
  trustStatus: "signed-untrusted", exportId: "e1", exportSequence: 1, keyId: "dev",
  instanceId: "agent-os-dev", epoch: 1, includedThroughEventSequence: 0, policyVersion: "v1",
}

const unverified: TeamKnowledge = {
  id: "k1", teamId: team.id, title: "검증 전 메모", summary: "참고용", status: "candidate",
  capabilityIds: [], projectIds: [], evidenceIds: [], producerActor: "coder", reviewerActor: null,
  reviewerIndependent: false, verifiedAt: null, revalidateAfter: null, observedOutcome: null,
  recurrencePrevented: false, evidenceValidated: false, revalidationDue: false, validationIssues: ["신뢰 체인 미연결"],
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((ok, fail) => { resolve = ok; reject = fail })
  return { promise, resolve, reject }
}

function roomFor(teamId: string, title: string): TeamRoomResponse {
  return { ...room, teamId, roleSlots: [{ ...room.roleSlots[0], id: `${teamId}-role`, title }] }
}

function visual(id: string, title: string) {
  return { id, source: "mock", title, sourceUrl: null, mediaUrl: null, mediaKind: "none" as const, categories: [], tags: [], contractRefs: [], evidenceTier: null, claimStrength: null, screenType: null, product: null }
}

describe("TeamRoomView", () => {
  it("renders a team-specific room without pretending role slots are assigned members", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[]} visuals={[]} activeTab="members" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} onSearchVisuals={() => undefined} visualSearching={false} trustStatus={source.trustStatus} hasMoreVisuals={false} onLoadMoreVisuals={() => undefined} />)
    expect(html).toContain("UIUX 제작팀")
    expect(html).toContain("구성원·지침")
    expect(html).toContain("디자인 리드")
    expect(html).toContain("미배정 역할 슬롯")
    expect(html).toContain("실제 팀원 배정 데이터가 아닙니다")
  })

  it("shows the visual catalog as source-backed empty state", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[]} visuals={[]} activeTab="visuals" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} onSearchVisuals={() => undefined} visualSearching={false} trustStatus={source.trustStatus} hasMoreVisuals={false} onLoadMoreVisuals={() => undefined} />)
    expect(html).toContain("디자인·시각 레퍼런스")
    expect(html).toContain("카탈로그 검색어를 입력")
    expect(html).toContain("domains/create/web/catalog/manifest.json")
  })

  it("keeps signed-untrusted records out of verified knowledge", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[unverified]} visuals={[]} activeTab="knowledge" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} onSearchVisuals={() => undefined} visualSearching={false} trustStatus={source.trustStatus} hasMoreVisuals={false} onLoadMoreVisuals={() => undefined} />)
    expect(html).toContain("현재 신뢰 체인을 통과한 검증 지식이 없습니다")
    expect(html).toContain("미검증 참고 기록")
    expect(html).toContain("성장 수치 제외")
  })

  it("ignores a late Team A response after switching to Team B", async () => {
    const a = deferred<TeamRoomResponse>()
    const b = deferred<TeamRoomResponse>()
    vi.mocked(api.teamRoom).mockImplementation((teamId) => teamId === "coding" ? a.promise : b.promise)
    const coding = { ...team, id: "coding", name: "코딩팀" }
    const research = { ...team, id: "research", name: "리서치팀" }
    const view = render(<TeamRoom team={coding} knowledge={[]} source={source} onBack={() => undefined} />)
    view.rerender(<TeamRoom team={research} knowledge={[]} source={source} onBack={() => undefined} />)
    await act(async () => { b.resolve(roomFor("research", "리서치 역할")); await b.promise })
    expect(await screen.findByText("리서치 역할")).toBeTruthy()
    await act(async () => { a.resolve(roomFor("coding", "늦은 코딩 역할")); await a.promise })
    expect(screen.queryByText("늦은 코딩 역할")).toBeNull()
    expect(screen.getByText("리서치 역할")).toBeTruthy()
  })

  it("drops an old visual search when the team changes", async () => {
    const search = deferred<TeamVisualSearchResponse>()
    vi.mocked(api.teamRoom)
      .mockResolvedValueOnce(roomFor("uiux-production", "UI 역할"))
      .mockResolvedValueOnce(roomFor("research", "리서치 역할"))
    vi.mocked(api.searchTeamVisuals).mockReturnValueOnce(search.promise)
    const view = render(<TeamRoom team={team} knowledge={[]} source={source} onBack={() => undefined} />)
    expect(await screen.findByText("UI 역할")).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "디자인·시각 레퍼런스" }))
    fireEvent.change(screen.getByPlaceholderText(/calendar widget/), { target: { value: "calendar" } })
    fireEvent.click(screen.getByRole("button", { name: "카탈로그 검색" }))
    expect(api.searchTeamVisuals).toHaveBeenCalledWith("uiux-production", "calendar", 24, undefined)
    const research = { ...team, id: "research", name: "리서치팀" }
    view.rerender(<TeamRoom team={research} knowledge={[]} source={source} onBack={() => undefined} />)
    expect(await screen.findByText("리서치 역할")).toBeTruthy()
    await act(async () => { search.resolve({ items: [visual("old-visual", "이전 팀 결과")], nextCursor: null, catalogRevision: "r1" }); await search.promise })
    expect(screen.queryByText("이전 팀 결과")).toBeNull()
  })

  it("clears a successful visual result immediately when the team changes", async () => {
    vi.mocked(api.teamRoom)
      .mockResolvedValueOnce(roomFor("uiux-production", "UI 역할"))
      .mockResolvedValueOnce(roomFor("research", "리서치 역할"))
    vi.mocked(api.searchTeamVisuals).mockResolvedValueOnce({ items: [visual("ui-result", "UI 팀 결과")], nextCursor: "next", catalogRevision: "r1" })
    const view = render(<TeamRoom team={team} knowledge={[]} source={source} onBack={() => undefined} />)
    expect(await screen.findByText("UI 역할")).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "디자인·시각 레퍼런스" }))
    fireEvent.change(screen.getByPlaceholderText(/calendar widget/), { target: { value: "calendar" } })
    fireEvent.click(screen.getByRole("button", { name: "카탈로그 검색" }))
    expect(await screen.findByText("UI 팀 결과")).toBeTruthy()
    const research = { ...team, id: "research", name: "리서치팀" }
    view.rerender(<TeamRoom team={research} knowledge={[]} source={source} onBack={() => undefined} />)
    expect(screen.queryByText("UI 팀 결과")).toBeNull()
    expect(await screen.findByText("리서치 역할")).toBeTruthy()
  })

  it("removes the prior success result when a replacement search fails", async () => {
    vi.mocked(api.teamRoom).mockResolvedValue(roomFor("uiux-production", "UI 역할"))
    vi.mocked(api.searchTeamVisuals)
      .mockResolvedValueOnce({ items: [visual("first", "첫 검색 결과")], nextCursor: null, catalogRevision: "r1" })
      .mockRejectedValueOnce(new Error("catalog unavailable"))
    render(<TeamRoom team={team} knowledge={[]} source={source} onBack={() => undefined} />)
    expect(await screen.findByText("UI 역할")).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "디자인·시각 레퍼런스" }))
    const input = screen.getByPlaceholderText(/calendar widget/)
    fireEvent.change(input, { target: { value: "calendar" } })
    fireEvent.click(screen.getByRole("button", { name: "카탈로그 검색" }))
    expect(await screen.findByText("첫 검색 결과")).toBeTruthy()
    fireEvent.change(input, { target: { value: "dashboard" } })
    fireEvent.click(screen.getByRole("button", { name: "카탈로그 검색" }))
    expect(await screen.findByText(/catalog unavailable/)).toBeTruthy()
    expect(screen.queryByText("첫 검색 결과")).toBeNull()
  })
})
