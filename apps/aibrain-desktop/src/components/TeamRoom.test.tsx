import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TeamRoomView } from "./TeamRoom"
import type { TeamRoomResponse, TeamSummary } from "@/lib/types"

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

describe("TeamRoomView", () => {
  it("renders a team-specific room without pretending role slots are assigned members", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[]} visuals={[]} activeTab="members" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} onSearchVisuals={() => undefined} visualSearching={false} />)
    expect(html).toContain("UIUX 제작팀")
    expect(html).toContain("구성원·지침")
    expect(html).toContain("디자인 리드")
    expect(html).toContain("미배정 역할 슬롯")
    expect(html).toContain("실제 팀원 배정 데이터가 아닙니다")
  })

  it("shows the visual catalog as source-backed empty state", () => {
    const html = renderToStaticMarkup(<TeamRoomView team={team} room={room} knowledge={[]} visuals={[]} activeTab="visuals" onTabChange={() => undefined} onBack={() => undefined} onOpenDocument={() => undefined} onSearchVisuals={() => undefined} visualSearching={false} />)
    expect(html).toContain("디자인·시각 레퍼런스")
    expect(html).toContain("카탈로그 검색어를 입력")
    expect(html).toContain("domains/create/web/catalog/manifest.json")
  })
})
