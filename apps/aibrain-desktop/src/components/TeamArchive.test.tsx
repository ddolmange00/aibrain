// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TeamArchive } from "./TeamArchive"
import { DocumentDrawer } from "./DocumentDrawer"
import { api } from "@/lib/api"
import type { TeamArchiveItem, TeamArchivePage, TeamArchiveResponse, TeamVisualReference } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamArchive: vi.fn(), browseTeamArchive: vi.fn(), teamArchiveItem: vi.fn(), searchTeamVisuals: vi.fn(), readSource: vi.fn(), launchFrontendAtlas: vi.fn() } }))
vi.mock("@tauri-apps/api/core", () => ({ convertFileSrc: vi.fn((path: string) => `asset://localhost/${path}`) }))
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: vi.fn() }))
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.clearAllMocks(); window.history.replaceState({}, "", "/") })

function ArchiveWithDocument() {
  const [path, setPath] = useState<string | null>(null)
  return <><TeamArchive teamId="coding" onOpenDocument={setPath} /><DocumentDrawer path={path} onClose={() => setPath(null)} /></>
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => { resolve = done })
  return { promise, resolve }
}

const nodes = [
  { id: "screens", parentId: null, label: "화면 유형", description: "화면", itemCount: 1, localReadyCount: 0, metadataOnlyCount: 1 },
  { id: "dashboard", parentId: "screens", label: "대시보드", description: "분석 화면", itemCount: 1, localReadyCount: 0, metadataOnlyCount: 1 },
  { id: "calendar", parentId: null, label: "달력", description: "달력", itemCount: 1, localReadyCount: 0, metadataOnlyCount: 1 },
  { id: "offline-ready", parentId: null, label: "로컬 이미지", description: "검증된 로컬 이미지", itemCount: 67, localReadyCount: 67, metadataOnlyCount: 0 },
]

function archive(teamId = "uiux-production"): TeamArchiveResponse {
  return {
    schemaVersion: "aibrain-team-archive/v1", sourcePath: "main/teams/archives/profiles.v1.json", revision: "r1",
    profile: { teamId, title: "UIUX 제작 아카이브", description: "분류 탐색", defaultNode: "dashboard", nodes },
  }
}

function item(id: string, title: string, reviewStatus: string = "candidate"): TeamArchiveItem {
  return {
    id, title, summary: "metadata", itemKind: "design-reference", source: "mock", status: "reference",
    canonicalRef: null, localMediaUrl: null, mediaKind: "none", rightsStatus: "rights-pending",
    downloadStatus: "metadata-only", classification: "heuristic-v1", reviewStatus, tags: ["dashboard"],
  }
}

function page(nodeId: string, items: TeamArchiveItem[]): TeamArchivePage {
  return { teamId: "uiux-production", nodeId, revision: "c1", nextCursor: null, localAssetCount: 0, totalCount: items.length, items }
}

function visual(id: string, title: string): TeamVisualReference {
  return {
    id, title, source: "design-spells", sourceUrl: `https://example.com/${id}`,
    mediaUrl: `https://cdn.designspells.com/${id}.mp4`, mediaKind: "video",
    categories: ["AI"], tags: ["dashboard"], contractRefs: ["CT-AI-WORK-STATUS"],
    evidenceTier: "primary-page", claimStrength: "reference only", screenType: "desktop", product: "Example",
  }
}

describe("TeamArchive", () => {
  it("opens the default UIUX category without requiring a search", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    expect(api.browseTeamArchive).toHaveBeenCalledWith("uiux-production", "dashboard", 24, undefined)
    expect(screen.getByRole("search", { name: "UIUX 전체 카탈로그 검색" })).toBeTruthy()
    expect(screen.getByRole("button", { name: /달력/ })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /Trading dashboard/ }))
    const detail = await screen.findByRole("dialog", { name: /Trading dashboard 상세/ })
    expect(detail.getAttribute("aria-modal")).toBe("true")
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard/d1")
  })

  it("searches the complete catalog by task while keeping remote media unloaded", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.searchTeamVisuals).mockResolvedValue({ items: [visual("agent-status", "Agent work status")], nextCursor: "next", catalogRevision: "catalog-r1" })
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()

    fireEvent.change(screen.getByLabelText("전체 카탈로그 검색"), { target: { value: "AI agent dashboard permission loading" } })
    fireEvent.click(screen.getByRole("button", { name: "검색" }))

    expect(await screen.findByText("Agent work status")).toBeTruthy()
    expect(api.searchTeamVisuals).toHaveBeenCalledWith("uiux-production", "AI agent dashboard permission loading", 20, undefined)
    expect(screen.getByText("CT-AI-WORK-STATUS")).toBeTruthy()
    expect(screen.getByText("원격 미디어 자동 로드 없음")).toBeTruthy()
    expect(document.querySelector('img[src^="http"],video[src^="http"]')).toBeNull()
    expect(screen.getByRole("button", { name: "다음 결과 불러오기" })).toBeTruthy()
  })

  it("submits the complete catalog search through the native search form", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.searchTeamVisuals).mockResolvedValue({ items: [visual("keyboard", "Keyboard search result")], nextCursor: null, catalogRevision: "catalog-r1" })
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    fireEvent.change(screen.getByLabelText("전체 카탈로그 검색"), { target: { value: "permission control" } })
    fireEvent.submit(screen.getByRole("search", { name: "UIUX 전체 카탈로그 검색" }))
    expect(await screen.findByText("Keyboard search result")).toBeTruthy()
  })

  it("keeps current results when loading the next catalog page fails", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.searchTeamVisuals)
      .mockResolvedValueOnce({ items: [visual("first-page", "첫 페이지 결과")], nextCursor: "page-2", catalogRevision: "catalog-r1" })
      .mockRejectedValueOnce(new Error("next page unavailable"))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    fireEvent.change(screen.getByLabelText("전체 카탈로그 검색"), { target: { value: "agent dashboard" } })
    fireEvent.click(screen.getByRole("button", { name: "검색" }))
    expect(await screen.findByText("첫 페이지 결과")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "다음 결과 불러오기" }))
    expect(await screen.findByText(/next page unavailable/)).toBeTruthy()
    expect(screen.getByText("첫 페이지 결과")).toBeTruthy()
  })

  it("removes a prior catalog result when a replacement search fails", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.searchTeamVisuals)
      .mockResolvedValueOnce({ items: [visual("first", "첫 검색 결과")], nextCursor: null, catalogRevision: "catalog-r1" })
      .mockRejectedValueOnce(new Error("catalog unavailable"))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    const input = screen.getByLabelText("전체 카탈로그 검색")
    fireEvent.change(input, { target: { value: "calendar widget" } }); fireEvent.click(screen.getByRole("button", { name: "검색" }))
    expect(await screen.findByText("첫 검색 결과")).toBeTruthy()
    fireEvent.change(input, { target: { value: "agent dashboard" } }); fireEvent.click(screen.getByRole("button", { name: "검색" }))
    expect(await screen.findByText(/catalog unavailable/)).toBeTruthy()
    expect(screen.queryByText("첫 검색 결과")).toBeNull()
  })

  it("returns to category browsing and clears catalog search when a category is chosen", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockImplementation(async (_teamId, nodeId) => page(nodeId, [item(`${nodeId}-1`, `${nodeId} card`)]))
    vi.mocked(api.searchTeamVisuals).mockResolvedValue({ items: [visual("search-result", "검색 결과")], nextCursor: null, catalogRevision: "catalog-r1" })
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("dashboard card")).toBeTruthy()
    const input = screen.getByLabelText("전체 카탈로그 검색")
    fireEvent.change(input, { target: { value: "calendar widget" } }); fireEvent.click(screen.getByRole("button", { name: "검색" }))
    expect(await screen.findByText("검색 결과")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /달력 아카이브 열기/ }))
    expect(await screen.findByText("calendar card")).toBeTruthy()
    expect((input as HTMLInputElement).value).toBe("")
    expect(screen.queryByText("검색 결과")).toBeNull()
  })

  it("does not present metadata-only records as broken images and links to the local gallery", async () => {
    const local = { ...item("local", "로컬 표본", "reviewed"), localMediaUrl: "C:/local/media.svg", mediaKind: "image", downloadStatus: "local-asset-stored" }
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockImplementation(async (_teamId, nodeId) => {
      if (nodeId === "offline-ready") return { ...page(nodeId, [local]), localAssetCount: 1 }
      return page(nodeId, [item("d1", "Trading dashboard")])
    })
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)

    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    expect(document.querySelector(".archive-card-placeholder")).toBeNull()
    expect(screen.getByText("미디어 미보관 · 메타데이터만 제공")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "검증된 로컬 이미지 67개 보기" }))
    const image = await screen.findByRole("img", { name: /로컬 표본 로컬 아카이브/ })
    expect(image.getAttribute("src")).toBe("asset://localhost/C:/local/media.svg")
    expect(api.browseTeamArchive).toHaveBeenLastCalledWith("uiux-production", "offline-ready", 24, undefined)
  })

  it("does not mislabel a local document as metadata-only when it has no media URL", async () => {
    const localDocument = {
      ...item("coding-contract", "코딩 계약", "reviewed"),
      itemKind: "contract",
      canonicalRef: "main/teams/coding-contract.md",
      mediaKind: "document",
      rightsStatus: "internal",
      downloadStatus: "local-document",
      classification: "explicit-membership",
    }
    vi.mocked(api.teamArchive).mockResolvedValue({
      ...archive("coding"),
      profile: { teamId: "coding", title: "코딩 아카이브", description: "코딩 지식", defaultNode: "architecture", nodes: [
        { id: "architecture", parentId: null, label: "아키텍처", description: "계약", itemCount: 1, localReadyCount: 1, metadataOnlyCount: 0 },
      ] },
    })
    vi.mocked(api.browseTeamArchive).mockResolvedValue({ ...page("architecture", [localDocument]), teamId: "coding", localAssetCount: 1 })
    render(<TeamArchive teamId="coding" onOpenDocument={() => undefined} />)

    expect(await screen.findByText("코딩 계약")).toBeTruthy()
    expect(screen.queryByText("미디어 미보관 · 메타데이터만 제공")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "코딩 계약 상세 보기" }))
    expect(await screen.findByRole("button", { name: /로컬 정본 열기/ })).toBeTruthy()
    expect(screen.queryByText(/표시할 로컬 미디어는 없습니다/)).toBeNull()
  })

  it("keeps a nested document drawer above and isolates the underlying archive dialog", async () => {
    const localDocument = {
      ...item("coding-contract", "코딩 계약", "reviewed"),
      itemKind: "contract", canonicalRef: "main/teams/coding-contract.md", mediaKind: "document",
      rightsStatus: "internal", downloadStatus: "local-document", classification: "explicit-membership",
    }
    vi.mocked(api.teamArchive).mockResolvedValue({
      ...archive("coding"),
      profile: { teamId: "coding", title: "코딩 아카이브", description: "코딩 지식", defaultNode: "architecture", nodes: [
        { id: "architecture", parentId: null, label: "아키텍처", description: "계약", itemCount: 1, localReadyCount: 1, metadataOnlyCount: 0 },
      ] },
    })
    vi.mocked(api.browseTeamArchive).mockResolvedValue({ ...page("architecture", [localDocument]), teamId: "coding", localAssetCount: 1 })
    vi.mocked(api.readSource).mockResolvedValue("# 코딩 계약")
    render(<ArchiveWithDocument />)

    expect(await screen.findByText("코딩 계약")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "코딩 계약 상세 보기" }))
    const archiveDialog = await screen.findByRole("dialog", { name: /코딩 계약 상세/ })
    const archiveLayer = archiveDialog.closest<HTMLElement>("[data-modal-layer]")!
    const openDocument = screen.getByRole("button", { name: /로컬 정본 열기/ })
    openDocument.focus()
    fireEvent.click(openDocument)

    const documentDialog = await screen.findByRole("dialog", { name: /문서 원문/ })
    const documentLayer = documentDialog.closest<HTMLElement>("[data-modal-layer]")!
    expect(archiveLayer.getAttribute("inert")).toBe("")
    expect(archiveLayer.getAttribute("aria-hidden")).toBe("true")
    expect(Number(documentLayer.style.zIndex)).toBeGreaterThan(Number(archiveLayer.style.zIndex))
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "문서 닫기" }))

    fireEvent.click(screen.getByRole("button", { name: "문서 닫기" }))
    await waitFor(() => expect(archiveLayer.hasAttribute("inert")).toBe(false))
    await waitFor(() => expect(document.activeElement).toBe(openDocument))
  })

  it("renders the visual validation taxonomy without design inspiration shelves", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue({
      schemaVersion: "aibrain-team-archive/v1", sourcePath: "profiles", revision: "r2",
      profile: { teamId: "visual-validation", title: "시각 검증 아카이브", description: "프로젝트 증거", defaultNode: "project-evidence", nodes: [
        { id: "project-evidence", parentId: null, label: "Project Evidence", description: "screenshots", itemCount: 0, localReadyCount: 0, metadataOnlyCount: 0 },
      ] },
    })
    vi.mocked(api.browseTeamArchive).mockResolvedValue({ teamId: "visual-validation", nodeId: "project-evidence", revision: "r2", nextCursor: null, localAssetCount: 0, totalCount: 0, items: [] })
    render(<TeamArchive teamId="visual-validation" onOpenDocument={() => undefined} />)
    expect((await screen.findAllByText("Project Evidence")).length).toBeGreaterThan(0)
    expect(screen.queryByText("디자인·시각 레퍼런스")).toBeNull()
    expect(screen.queryByText("대시보드")).toBeNull()
  })

  it("does not show a late deep-link detail after the user changes category", async () => {
    const lateDetail = deferred<TeamArchiveItem>()
    window.history.replaceState({}, "", "#/teams/uiux-production/archive/dashboard/old-dashboard")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockImplementation(async (_teamId, nodeId) => page(nodeId, [item(`${nodeId}-1`, `${nodeId} card`)]))
    vi.mocked(api.teamArchiveItem).mockReturnValue(lateDetail.promise)
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("dashboard card")).toBeTruthy()
    expect(api.teamArchiveItem).toHaveBeenCalledWith("uiux-production", "dashboard", "old-dashboard")
    fireEvent.click(screen.getByRole("button", { name: /달력 아카이브 열기/ }))
    expect(await screen.findByText("calendar card")).toBeTruthy()
    await act(async () => { lateDetail.resolve(item("old-dashboard", "늦은 대시보드 상세")); await lateDetail.promise })
    expect(screen.queryByRole("dialog", { name: /늦은 대시보드 상세/ })).toBeNull()
  })

  it("closes a directly loaded item into its category instead of leaving the app", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production/archive/dashboard/d1")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.teamArchiveItem).mockResolvedValue(item("d1", "Trading dashboard"))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByRole("dialog", { name: /Trading dashboard 상세/ })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "상세 닫기" }))
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard")
    expect(screen.queryByRole("dialog", { name: /Trading dashboard 상세/ })).toBeNull()
  })

  it("replaces a well-formed unknown node with the default category route", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production/archive/unknown-node")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard")
  })

  it("labels catalog-reviewed samples without claiming an identified human review", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [
      item("candidate", "자동 후보", "candidate"), item("reviewed", "검토 표본", "catalog-reviewed"),
    ]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("자동 후보")).toBeTruthy()
    expect(screen.getByText("자동 분류 후보")).toBeTruthy()
    expect(screen.getByText("카탈로그 검토 표본")).toBeTruthy()
    expect(screen.getByText("검토자·검토 시각 미기록")).toBeTruthy()
    expect(screen.queryByText("사람 검토됨")).toBeNull()
  })

  it("moves focus into the detail, closes on Escape, and restores the card focus", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    const card = await screen.findByRole("button", { name: /Trading dashboard/ })
    card.focus(); fireEvent.click(card)
    const close = await screen.findByRole("button", { name: "상세 닫기" })
    await waitFor(() => expect(document.activeElement).toBe(close))
    fireEvent.keyDown(document, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog", { name: /Trading dashboard 상세/ })).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(card))
  })

  it("uses local asset URLs without a remote fallback", async () => {
    const local = { ...item("local", "로컬 표본", "reviewed"), localMediaUrl: "C:/local/media.svg", mediaKind: "image", downloadStatus: "local-asset-stored" }
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [local]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    const image = await screen.findByRole("img", { name: /로컬 표본 로컬 아카이브/ })
    expect(image.getAttribute("src")).toBe("asset://localhost/C:/local/media.svg")
    expect(document.querySelector('img[src^="http"]')).toBeNull()
  })

  it("keeps media controls outside the card detail button", async () => {
    const localVideo = { ...item("video", "모션 표본", "reviewed"), localMediaUrl: "C:/local/motion.mp4", mediaKind: "video", downloadStatus: "local-asset-stored" }
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [localVideo]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    const video = await screen.findByText("모션 표본")
    const media = video.closest("article")?.querySelector("video")
    expect(media).toBeTruthy()
    expect(media?.closest('button, [role="button"]')).toBeNull()
  })

  it("canonicalizes the team root with replaceState instead of adding history", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production")
    const replaceState = vi.spyOn(window.history, "replaceState")
    const pushState = vi.spyOn(window.history, "pushState")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard")
    expect(replaceState).toHaveBeenCalledWith({ aibrainArchive: true }, "", "#/teams/uiux-production/archive/dashboard")
    expect(pushState).not.toHaveBeenCalled()
  })

  it("syncs a same-team category changed through the address hash", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production/archive/dashboard")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockImplementation(async (_teamId, nodeId) => page(nodeId, [item(`${nodeId}-1`, `${nodeId} card`)]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("dashboard card")).toBeTruthy()
    act(() => { window.location.hash = "#/teams/uiux-production/archive/calendar" })
    expect(await screen.findByText("calendar card")).toBeTruthy()
    expect(api.browseTeamArchive).toHaveBeenLastCalledWith("uiux-production", "calendar", 24, undefined)
  })

  it("closes archive detail when browser history returns to the team root", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production")
    window.history.pushState({}, "", "#/teams/uiux-production/archive/dashboard/d1")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.teamArchiveItem).mockResolvedValue(item("d1", "Trading dashboard"))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByRole("dialog", { name: /Trading dashboard 상세/ })).toBeTruthy()
    act(() => { window.history.back() })
    await waitFor(() => expect(window.location.hash).toBe("#/teams/uiux-production"))
    expect(screen.queryByRole("dialog", { name: /Trading dashboard 상세/ })).toBeNull()
  })
})
