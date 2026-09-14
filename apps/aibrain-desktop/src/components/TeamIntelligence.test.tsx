import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TeamIntelligenceLoadState, TeamIntelligenceView } from "./TeamIntelligence"
import type { TeamIntelligenceResponse } from "@/lib/types"

const baseline: TeamIntelligenceResponse = {
  schemaVersion: "aibrain-team-intelligence/v1",
  generatedAt: "2026-08-28T13:00:00Z",
  build: { appVersion: "0.1.1", commit: "278cdbe48b343388" },
  source: { kind: "manual-baseline", label: "수동 기준선", snapshotPath: "C:\\baseline.json", trustStatus: "baseline-only", exportId: null, exportSequence: null, keyId: null, instanceId: null, epoch: null, includedThroughEventSequence: null, policyVersion: null },
  teams: [{
    id: "coding",
    name: "코딩팀",
    purpose: "설계를 검증 가능한 코드로 구현",
    capabilities: ["implementation"],
    knowledgeCount: 0,
    candidateCount: 0,
    verifiedCount: 0,
    appliedCount: 0,
    revalidationDueCount: 0,
    rejectedCount: 0,
    crossProjectAdoptionCount: 0,
    recurrencePreventedCount: 0,
    lastVerifiedAt: null,
    latestLearning: null,
    coverage: { validated: 0, total: 1 },
  }],
  knowledge: [],
  evidence: [],
  reviewQueue: [],
  warnings: [],
}

describe("TeamIntelligenceView", () => {
  it("labels a manual zero baseline without inventing growth", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={baseline} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("수동 기준선")
    expect(html).toContain("코딩팀")
    expect(html).toContain("검증된 지식")
    expect(html).toContain("0 / 1")
    expect(html).toContain("v0.1.1")
    expect(html).toContain("코딩팀 팀 룸 열기")
    expect(html).toContain("팀 룸 열기")
    expect(html).not.toContain("샘플 데이터")
  })

  it("exposes instructions, skills, MCP and growth as first-class tabs", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={baseline} refreshing={false} onRefresh={() => undefined} />,
    )
    for (const label of ["팀 1", "전역 지침", "스킬 데크", "MCP", "성장"]) expect(html).toContain(label)
    expect(html).toContain('role="tab"')
    expect(html).toContain('id="ti-panel-teams"')
    expect(html).toContain('aria-controls="ti-panel-instructions"')
  })

  it("explains that Agent OS is not connected when the snapshot is missing", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={{ ...baseline, generatedAt: null, source: { ...baseline.source, kind: "unavailable", label: "Agent OS 연결 대기", trustStatus: "unavailable" }, teams: [] }} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("Agent OS 연결 대기")
    expect(html).toContain("아직 연결된 팀 원장이 없습니다")
  })

  it("renders malformed dates without crashing", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={{ ...baseline, generatedAt: "bad-date" }} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("잘못된 시간")
  })

  it("labels builds without git provenance as unverified", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={{ ...baseline, build: { ...baseline.build, commit: "unrecorded" } }} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("출처 미기록")
    expect(html).toContain("검증되지 않은 빌드")
    expect(html).not.toContain("unrecor")
  })

  it("shows an actionable error instead of an infinite loader on first-load failure", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceLoadState data={null} error="원장을 읽을 수 없음" refreshing={false} onRetry={() => undefined} />,
    )
    expect(html).toContain("원장을 읽을 수 없음")
    expect(html).toContain("다시 시도")
    expect(html).not.toContain("읽는 중")
  })

  it("shows verified Agent OS baseline provenance without claiming growth", () => {
    const trusted = {
      ...baseline,
      source: {
        ...baseline.source,
        kind: "agent-os-export",
        label: "Agent OS",
        trustStatus: "trusted-baseline",
        exportSequence: 1,
        keyId: "key-a",
        instanceId: "instance-a",
        epoch: 1,
      },
    } as unknown as TeamIntelligenceResponse
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={trusted} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("Agent OS 검증됨")
    expect(html).toContain("sequence 1")
    expect(html).toContain("key-a")
    expect(html).toContain("검증된 0-growth 기준선")
  })

  it("shows an explicit invalid-chain error", () => {
    const html = renderToStaticMarkup(
      <TeamIntelligenceLoadState data={null} error="Agent OS 서명 체인 오류: replay rollback" refreshing={false} onRetry={() => undefined} />,
    )
    expect(html).toContain("Agent OS 서명 체인 오류")
    expect(html).toContain("replay rollback")
  })

  it("does not label a signed but unpinned export as verified", () => {
    const signedUntrusted = {
      ...baseline,
      source: {
        ...baseline.source,
        kind: "agent-os-export",
        label: "Agent OS",
        trustStatus: "signed-untrusted",
        exportSequence: 1,
        keyId: "key-a",
      },
    } as TeamIntelligenceResponse
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={signedUntrusted} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("서명 확인·서비스 신뢰 미승격")
    expect(html).not.toContain("Agent OS 검증됨")
  })

  it("marks cached receipts stale and makes the zero-metric rule explicit", () => {
    const stale = {
      ...baseline,
      source: {
        ...baseline.source,
        kind: "agent-os-export",
        label: "Agent OS (만료된 receipt)",
        trustStatus: "stale-receipt",
        exportSequence: 1,
      },
    } as TeamIntelligenceResponse
    const html = renderToStaticMarkup(
      <TeamIntelligenceView data={stale} refreshing={false} onRefresh={() => undefined} />,
    )
    expect(html).toContain("만료된 검증 receipt · 성장 지표 0")
    expect(html).toContain("운영·성장 수치에는 반영하지 않습니다")
    expect(html).not.toContain("Agent OS 검증됨")
  })
})
