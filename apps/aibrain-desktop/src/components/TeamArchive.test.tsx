// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TeamArchive } from "./TeamArchive"
import { api } from "@/lib/api"
import type { TeamArchiveItem, TeamArchivePage, TeamArchiveResponse } from "@/lib/types"

vi.mock("@/lib/api", () => ({ api: { teamArchive: vi.fn(), browseTeamArchive: vi.fn(), teamArchiveItem: vi.fn() } }))
vi.mock("@tauri-apps/api/core", () => ({ convertFileSrc: vi.fn((path: string) => `asset://localhost/${path}`) }))
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.clearAllMocks(); window.history.replaceState({}, "", "/") })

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

describe("TeamArchive", () => {
  it("opens the default UIUX category without requiring a search", async () => {
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByText("Trading dashboard")).toBeTruthy()
    expect(api.browseTeamArchive).toHaveBeenCalledWith("uiux-production", "dashboard", 24, undefined)
    expect(screen.queryByRole("button", { name: /카탈로그 검색/ })).toBeNull()
    expect(screen.getByRole("button", { name: /달력/ })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /Trading dashboard/ }))
    expect(await screen.findByRole("complementary", { name: /Trading dashboard 상세/ })).toBeTruthy()
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard/d1")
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
    expect(screen.queryByRole("complementary", { name: /늦은 대시보드 상세/ })).toBeNull()
  })

  it("closes a directly loaded item into its category instead of leaving the app", async () => {
    window.history.replaceState({}, "", "#/teams/uiux-production/archive/dashboard/d1")
    vi.mocked(api.teamArchive).mockResolvedValue(archive())
    vi.mocked(api.browseTeamArchive).mockResolvedValue(page("dashboard", [item("d1", "Trading dashboard")]))
    vi.mocked(api.teamArchiveItem).mockResolvedValue(item("d1", "Trading dashboard"))
    render(<TeamArchive teamId="uiux-production" onOpenDocument={() => undefined} />)
    expect(await screen.findByRole("complementary", { name: /Trading dashboard 상세/ })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "상세 닫기" }))
    expect(window.location.hash).toBe("#/teams/uiux-production/archive/dashboard")
    expect(screen.queryByRole("complementary", { name: /Trading dashboard 상세/ })).toBeNull()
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
    await waitFor(() => expect(screen.queryByRole("complementary", { name: /Trading dashboard 상세/ })).toBeNull())
    expect(document.activeElement).toBe(card)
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
    expect(await screen.findByRole("complementary", { name: /Trading dashboard 상세/ })).toBeTruthy()
    act(() => { window.history.back() })
    await waitFor(() => expect(window.location.hash).toBe("#/teams/uiux-production"))
    expect(screen.queryByRole("complementary", { name: /Trading dashboard 상세/ })).toBeNull()
  })
})
