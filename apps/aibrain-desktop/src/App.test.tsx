// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { api } from "@/lib/api"
import type { DashboardStats, SearchResponse } from "@/lib/types"
import App, { routeFromHash } from "./App"

vi.mock("@/lib/api", () => ({ api: {
  dashboard: vi.fn().mockResolvedValue({ root: "C:/aibrain", totalDocuments: 0, totalChunks: 0, todayCount: 0, inboxCount: 0, queueCount: 0, domainCounts: [], recent: [], llmReady: false, embeddingReady: false, indexStale: false }),
  queue: vi.fn().mockResolvedValue([]),
  map: vi.fn().mockResolvedValue([]),
  readSource: vi.fn().mockResolvedValue("# Test source\nSaved instruction content."),
  search: vi.fn(),
  ask: vi.fn(),
  refreshAll: vi.fn(),
  enqueue: vi.fn(),
  inbox: vi.fn(),
} }))
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/") })

describe("Library and management routing", () => {
  it("keeps the knowledge overview as the primary view", async () => {
    render(<App />)
    expect(await screen.findByRole("heading", { name: "나의 서재" }, { timeout: 5000 })).toBeTruthy()
    expect(screen.getByRole("button", { name: "나의 서재" }).getAttribute("aria-current")).toBe("page")
    expect(screen.queryByRole("button", { name: "트레이딩 UI Forge" })).toBeNull()
    expect(screen.queryByRole("button", { name: "팀 인텔리전스" })).toBeNull()
    expect(screen.queryByRole("button", { name: "지식 지도" })).toBeNull()
  })

  it("redirects retired screens to their surviving owners", () => {
    expect(routeFromHash("#/map")).toEqual({ view: "home", redirectTo: "#/library" })
    expect(routeFromHash("#/teams/coding")).toEqual({ view: "manage", redirectTo: "#/manage" })
    expect(routeFromHash("#/teams")).toEqual({ view: "manage", redirectTo: "#/manage" })
    expect(routeFromHash("#/unknown")).toBeNull()
  })

  it("keeps management available from old team bookmarks", async () => {
    window.history.replaceState({}, "", "#/teams/coding")
    render(<App />)
    await waitFor(() => expect(window.location.hash).toBe("#/manage"))
    expect(await screen.findByRole("heading", { name: "내 AI의 작업 도구." })).toBeTruthy()
  })

  it("keeps degraded retrieval, trust provenance and index coverage visible", async () => {
    const dashboard = {
      root: "C:/aibrain", totalDocuments: 10, totalChunks: 10, trustedChunks: 7, excludedChunks: 3,
      todayCount: 0, inboxCount: 0, queueCount: 0, domainCounts: [], recent: [],
      llmReady: false, embeddingReady: false, indexedAt: "2026-08-31T00:00:00.000Z",
      indexStale: true, indexIssueCount: 2, corpusFingerprint: "a".repeat(64),
      retrievalMode: "lexical-only", degradedReason: "스캔 오류가 2건 있습니다",
      embeddingIdentity: null, ollamaReachable: false, ollamaVersion: null,
    } satisfies DashboardStats
    const response = {
      results: [{
        id: 1, path: "domains/code/verified.md", title: "Verified", heading: "Evidence",
        snippet: "trusted evidence", score: 1, domain: "code", kind: "지식",
        trustClass: "verified", lifecycleStatus: "active",
      }],
      retrievalMode: "hybrid-partial", degradedReason: "정확한 임베딩 적용 범위가 1/2입니다",
      embeddingIdentity: { provider: "ollama-http", model: "embed:latest", modelDigest: "b".repeat(64), dimension: 2, pipelineRevision: "v3" },
    } satisfies SearchResponse
    vi.mocked(api.dashboard).mockResolvedValueOnce(dashboard)
    vi.mocked(api.search).mockResolvedValueOnce(response)
    render(<App />)
    expect(await screen.findByText("스캔 오류가 2건 있습니다")).toBeTruthy()
    expect(screen.getByText("신뢰")).toBeTruthy()
    expect(screen.getByText("제외")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /자료 탐색/ }))
    fireEvent.change(screen.getByRole("textbox", { name: "aibrain 지식 검색" }), { target: { value: "evidence" } })
    fireEvent.click(screen.getByRole("button", { name: "검색" }))
    expect(await screen.findByText("부분 혼합 검색")).toBeTruthy()
    expect(screen.getByText("정확한 임베딩 적용 범위가 1/2입니다")).toBeTruthy()
    expect(screen.getByText("verified")).toBeTruthy()
    expect(screen.getByText("active")).toBeTruthy()
  })
})
