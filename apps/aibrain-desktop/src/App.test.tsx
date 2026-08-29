// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import App, { routeFromHash } from "./App"

vi.mock("@/lib/api", () => ({ api: {
  dashboard: vi.fn().mockResolvedValue({ root: "C:/aibrain", totalDocuments: 0, totalChunks: 0, todayCount: 0, inboxCount: 0, queueCount: 0, domainCounts: [], recent: [], llmReady: false, embeddingReady: false, indexStale: false }),
  queue: vi.fn().mockResolvedValue([]),
} }))
vi.mock("@/components/TeamIntelligence", () => ({ TeamIntelligence: ({ selectedTeamId, onOpenTeam, onCloseTeam }: { selectedTeamId: string; onOpenTeam: (id: string) => void; onCloseTeam: () => void }) => <div data-testid="team-route"><span>{selectedTeamId || "team-list"}</span><button onClick={() => onOpenTeam("coding")}>open coding</button><button onClick={onCloseTeam}>close team</button></div> }))
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/") })

describe("Team Room app routing", () => {
  it("restores the teams view and team id from a deep link", () => {
    expect(routeFromHash("#/teams/coding")).toEqual({ view: "teams", teamId: "coding" })
    expect(routeFromHash("#/teams")).toEqual({ view: "teams", teamId: "" })
    expect(routeFromHash("#/teams/uiux-production/archive/calendar/projects-by-if%3Acalendar"))
      .toEqual({ view: "teams", teamId: "uiux-production", archiveNodeId: "calendar", archiveItemId: "projects-by-if:calendar" })
  })

  it("rejects malformed team routes", () => {
    expect(routeFromHash("#team/coding")).toBeNull()
    expect(routeFromHash("#/teams/../coding")).toBeNull()
    expect(routeFromHash("#/teams/uiux-production/archive/../../secrets")).toBeNull()
    expect(routeFromHash("#/teams/uiux-production/archive/calendar/%E0%A4%A")).toBeNull()
  })

  it("restores a deep link in the mounted app", async () => {
    window.history.replaceState({}, "", "#/teams/coding")
    render(<App />)
    expect(await screen.findByText("coding")).toBeTruthy()
    expect(screen.getByTestId("team-route")).toBeTruthy()
  })

  it("pushes a team route and returns with browser history", async () => {
    window.history.replaceState({}, "", "#/teams")
    render(<App />)
    expect(await screen.findByText("team-list")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "open coding" }))
    expect(window.location.hash).toBe("#/teams/coding")
    expect(screen.getByText("coding")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "close team" }))
    await waitFor(() => expect(window.location.hash).toBe("#/teams"))
    expect(screen.getByText("team-list")).toBeTruthy()
  })
})
