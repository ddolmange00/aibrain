// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TeamRosterView, type RosterEntry } from "./TeamRoster"
import type { TeamRoomResponse, TeamSummary } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamRoom: vi.fn() } }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const team: TeamSummary = {
  id: "uiux-production", name: "UI·UX 제작팀", purpose: "화면을 제작한다", capabilities: ["ui"],
  knowledgeCount: 0, candidateCount: 0, verifiedCount: 0, appliedCount: 0, revalidationDueCount: 0,
  rejectedCount: 0, crossProjectAdoptionCount: 0, recurrencePreventedCount: 0,
  lastVerifiedAt: null, latestLearning: null, coverage: { validated: 0, total: 1 },
}

const room: TeamRoomResponse = {
  schemaVersion: "aibrain-team-room/v1",
  teamId: "uiux-production",
  sourcePath: "main/teams/role-links.v1.json",
  principles: ["기존 시각 언어를 이어받는다", "빈칸을 숨기지 않는다"],
  roleSlots: [{
    id: "interface-designer", title: "인터페이스 디자이너", responsibility: "화면 구조와 상태를 설계",
    assignmentStatus: "unassigned", providerPolicy: "cloud-required",
    instructions: ["impeccable 절차를 따른다"], instructionRefs: ["main/skills/present/SKILL.md"],
  }],
  resources: [{
    id: "uiux-impeccable", teamIds: ["uiux-production"], kind: "playbook", title: "화면 제작의 정석",
    summary: "UI 폴리시 절차", status: "validated", canonicalRef: "domains/create/web/skills/impeccable/SKILL.md",
    tags: ["ui"],
  }],
  validationIssues: [],
}

const entries: RosterEntry[] = [{ team, room, error: "" }]

describe("TeamRosterView", () => {
  it("compares teams by instructions, role slots and equipment", () => {
    const html = renderToStaticMarkup(
      <TeamRosterView entries={entries} onOpenTeam={() => undefined} onOpenDocument={() => undefined} />,
    )
    expect(html).toContain("조직 편성표 1팀")
    expect(html).toContain("UI·UX 제작팀")
    expect(html).toContain("2줄")
    expect(html).toContain("미배정 1")
    expect(html).toContain("검증 1")
    expect(html).toContain("역할 슬롯은 계약이고 배정이 아닙니다")
  })

  it("names the team whose roster could not be read", () => {
    const html = renderToStaticMarkup(
      <TeamRosterView entries={[{ team, room: null, error: "role-links.v1.json을 찾지 못했습니다" }]} onOpenTeam={() => undefined} onOpenDocument={() => undefined} />,
    )
    expect(html).toContain("UI·UX 제작팀 편성을 읽지 못했습니다")
    expect(html).toContain("role-links.v1.json을 찾지 못했습니다")
    expect(html).toContain("읽지 못함")
  })

  it("expands to the role responsibilities, instruction canon and equipment status", () => {
    const onOpenDocument = vi.fn()
    render(<TeamRosterView entries={entries} onOpenTeam={() => undefined} onOpenDocument={onOpenDocument} />)
    fireEvent.click(screen.getByRole("button", { expanded: false }))
    expect(screen.getByText("화면 구조와 상태를 설계")).toBeTruthy()
    expect(screen.getByText("미배정 슬롯")).toBeTruthy()
    expect(screen.getByText("클라우드 필수")).toBeTruthy()
    fireEvent.click(screen.getByText("main/skills/present/SKILL.md"))
    expect(onOpenDocument).toHaveBeenCalledWith("main/skills/present/SKILL.md")
    fireEvent.click(screen.getByText("domains/create/web/skills/impeccable/SKILL.md"))
    expect(onOpenDocument).toHaveBeenCalledWith("domains/create/web/skills/impeccable/SKILL.md")
  })
})
