// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  INSTRUCTION_TARGETS, InstructionsView, McpView, SKILL_DEPLOYMENT_REF, SkillDeckView,
  parseMcpCatalog, parseSizeCaps, parseSkillDocument,
  type InstructionRow, type SkillCard,
} from "./OperatingManual"

vi.mock("@/lib/api", () => ({ api: { map: vi.fn(), readSource: vi.fn() } }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const CAP_LINE = "3. 크기 상한: 이 파일 ≤ 15KB · `CODEX.md` ≤ 8KB · `main/agents/AGENTS.md` ≤ 8KB · 프로젝트 `CLAUDE.md` ≤ 10KB · 프로젝트 `AGENTS.md` ≤ 16KB(Codex는 전역+프로젝트 합계 32KiB까지만 읽는다) · 규칙·명령 파일 각 ≤ 6KB · 프로젝트 메모리 인덱스 `MEMORY.md` ≤ 30줄. 넘기려면 먼저 같은 양을 지운다."

const SKILL_BODY = [
  "---",
  "name: investigate",
  'description: "웹·논문·GitHub을 훑어 근거를 모을 때. 단일 문서 1회 확인엔 불필요."',
  "---",
  "",
  "# 자료조사의 정석 (investigate) — 루트는 라우터",
  "",
  "> **완료 정의**: 주장별 verdict + 출처 인용 종합을 냈을 때.",
  "",
  "## 1. 언제",
].join("\n")

const MCP_YAML = [
  "# ── MCP 서버 현황 ──",
  "mcp:",
  "  in_use:      # 무브가 실제로 wield",
  '    - {name: exa, via: mcporter, move: investigate, note: "시맨틱 검색+전문 fetch — 리서치 스택 1단"}',
  '    - {name: linkedin, via: "mcporter + uvx", move: investigate, note: "19도구 기동 검증; 로그인 필요"}',
  "  unused_candidates:  # 현 무브 매핑 없음",
  '    - {name: Canva, note: "present는 Figma로 충분 — 중복"}',
  "",
  "# ⚠️ aibrain 은 2머신 공용",
  "env:",
  "  win:",
  "    mcp: [exa, wigolo, linkedin]",
].join("\n")

describe("parseSizeCaps", () => {
  it("reads every instruction cap from the PRINCIPLES §7-3 line itself", () => {
    const parsed = parseSizeCaps(`서문\n${CAP_LINE}\n끝`)
    expect(parsed.issue).toBe("")
    expect(parsed.caps["이 파일"]).toBe(15 * 1024)
    expect(parsed.caps["CODEX.md"]).toBe(8 * 1024)
    expect(parsed.caps["main/agents/AGENTS.md"]).toBe(8 * 1024)
  })

  it("never lets a project-scoped cap leak into a global instruction cap", () => {
    const parsed = parseSizeCaps(`${CAP_LINE}`)
    expect(parsed.caps["CODEX.md"]).not.toBe(10 * 1024)
    expect(parsed.caps["main/agents/AGENTS.md"]).not.toBe(16 * 1024)
  })

  it("says the cap line is missing instead of inventing a number", () => {
    const parsed = parseSizeCaps("여기에는 상한 규칙이 없습니다")
    expect(parsed.caps).toEqual({})
    expect(parsed.issue).toContain("크기 상한")
  })
})

describe("parseSkillDocument", () => {
  it("reads the trigger, title and completion contract from SKILL.md", () => {
    const parsed = parseSkillDocument(SKILL_BODY)
    expect(parsed.name).toBe("investigate")
    expect(parsed.description).toContain("근거를 모을 때")
    expect(parsed.title).toContain("자료조사의 정석")
    expect(parsed.completion).toBe("주장별 verdict + 출처 인용 종합을 냈을 때.")
    expect(parsed.issues).toEqual([])
  })

  it("reports a missing completion contract as a defect", () => {
    const parsed = parseSkillDocument("---\nname: x\ndescription: y\n---\n\n# 제목\n본문")
    expect(parsed.completion).toBe("")
    expect(parsed.issues).toContain("'완료 정의' 줄이 없습니다")
  })
})

describe("parseMcpCatalog", () => {
  it("reads the mcp section grouped by status and stops at the next top-level key", () => {
    const catalog = parseMcpCatalog(MCP_YAML)
    expect(catalog.issue).toBe("")
    expect(catalog.unknownLines).toBe(0)
    expect(catalog.groups.map((group) => group.id)).toEqual(["in_use", "unused_candidates"])
    expect(catalog.groups[0].comment).toBe("무브가 실제로 wield")
    expect(catalog.groups[0].entries[1]).toEqual({
      name: "linkedin", via: "mcporter + uvx", move: "investigate",
      note: "19도구 기동 검증; 로그인 필요", status: "",
    })
    expect(catalog.groups[1].entries[0].move).toBe("")
  })

  it("says the section is missing rather than rendering an empty list", () => {
    const catalog = parseMcpCatalog("moves:\n  research: []\n")
    expect(catalog.groups).toEqual([])
    expect(catalog.issue).toContain("main/installed.yaml")
  })
})

function row(overrides: Partial<InstructionRow> = {}): InstructionRow {
  return {
    ...INSTRUCTION_TARGETS[0],
    title: "PRINCIPLES — 전 프로젝트 공통 작업 지침",
    modifiedAt: "2026-09-14T10:00:00+09:00",
    bytes: 15074,
    capBytes: 15 * 1024,
    error: "",
    ...overrides,
  }
}

describe("InstructionsView", () => {
  it("shows the measured byte size against the cap read from the doc", () => {
    const html = renderToStaticMarkup(
      <InstructionsView rows={[row()]} capIssue="" indexIssue="" onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("15,074B")
    expect(html).toContain("15,360B")
    expect(html).toContain("98%")
    expect(html).toContain("PRINCIPLES.md §7-3")
    expect(html).not.toContain("상한 초과")
  })

  it("flags an over-cap instruction file instead of rounding it away", () => {
    const html = renderToStaticMarkup(
      <InstructionsView rows={[row({ bytes: 16000 })]} capIssue="" indexIssue="" onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("상한 초과")
    expect(html).toContain("ops-size-over")
  })

  it("names the missing piece instead of leaving a blank cell", () => {
    const html = renderToStaticMarkup(
      <InstructionsView
        rows={[row({ modifiedAt: null, capBytes: null }), row({ ...INSTRUCTION_TARGETS[1], bytes: null, error: "main/instructions/CODEX.md — 파일을 찾지 못했습니다" })]}
        capIssue="§7-3에서 상한을 읽지 못한 정본: main/instructions/CODEX.md"
        indexIssue=""
        onOpen={() => undefined}
        onRetry={() => undefined}
      />,
    )
    expect(html).toContain("색인에서 확인 못함")
    expect(html).toContain("상한 미확인")
    expect(html).toContain("파일을 찾지 못했습니다")
    expect(html).toContain("상한 파싱 실패")
  })
})

const skill: SkillCard = {
  name: "investigate", path: "main/skills/investigate/SKILL.md",
  title: "자료조사의 정석", description: "웹·논문·GitHub을 훑어 근거를 모을 때",
  completion: "주장별 verdict + 출처 인용 종합", bytes: 5177, referenceCount: 4,
  modifiedAt: "2026-09-13T20:00:00+09:00", issues: [],
}

describe("SkillDeckView", () => {
  it("lists the trigger and refuses to claim unverified global deployment", () => {
    const html = renderToStaticMarkup(
      <SkillDeckView skills={[skill]} indexIssue="" readIssues={[]} onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("/investigate")
    expect(html).toContain("웹·논문·GitHub을 훑어 근거를 모을 때")
    expect(html).toContain("references 4")
    expect(html).toContain("5,177B")
    expect(html).toContain(SKILL_DEPLOYMENT_REF)
    expect(html).toContain("확인할 수 없고")
    expect(html).not.toContain("전역 배포됨")
  })

  it("reveals the completion contract and opens the canonical file on demand", () => {
    const onOpen = vi.fn()
    render(<SkillDeckView skills={[skill]} indexIssue="" readIssues={[]} onOpen={onOpen} onRetry={() => undefined} />)
    const toggle = screen.getByRole("button", { expanded: false })
    fireEvent.click(toggle)
    expect(screen.getByText("완료 정의")).toBeTruthy()
    expect(screen.getByText("주장별 verdict + 출처 인용 종합")).toBeTruthy()
    fireEvent.click(screen.getAllByTitle("main/skills/investigate/SKILL.md")[0])
    expect(onOpen).toHaveBeenCalledWith("main/skills/investigate/SKILL.md")
  })

  it("reports unreadable SKILL.md files as a failure, not as an empty deck", () => {
    const html = renderToStaticMarkup(
      <SkillDeckView skills={[]} indexIssue="" readIssues={["main/skills/write/SKILL.md — 파일을 찾지 못했습니다"]} onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("SKILL.md 1건을 읽지 못했습니다")
    expect(html).toContain("main/skills/write/SKILL.md")
  })
})

describe("McpView", () => {
  it("groups servers by status and marks an unmapped move", () => {
    const html = renderToStaticMarkup(
      <McpView catalog={parseMcpCatalog(MCP_YAML)} onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("MCP 서버 3개")
    expect(html).toContain("실사용")
    expect(html).toContain("연결 해제 후보")
    expect(html).toContain("무브 investigate")
    expect(html).toContain("경유 mcporter + uvx")
    expect(html).toContain("무브 매핑 없음")
    expect(html).toContain("present는 Figma로 충분")
  })

  it("surfaces lines it could not parse instead of dropping them silently", () => {
    const html = renderToStaticMarkup(
      <McpView catalog={{ groups: [{ id: "in_use", label: "실사용", comment: "", entries: [] }], issue: "", unknownLines: 2 }} onOpen={() => undefined} onRetry={() => undefined} />,
    )
    expect(html).toContain("해석하지 못한 줄 2개")
    expect(html).toContain("이 상태로 기록된 서버가 없습니다")
  })
})
