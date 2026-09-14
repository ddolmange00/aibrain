// @vitest-environment jsdom
import { useState } from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { api } from "@/lib/api"
import { DocumentDrawer } from "./DocumentDrawer"

vi.mock("@/lib/api", () => ({ api: { readSource: vi.fn() } }))

function Harness() {
  const [path, setPath] = useState<string | null>(null)
  return <><button type="button" onClick={() => setPath("guide/TEAM_OS.md")}>문서 열기</button><DocumentDrawer path={path} onClose={() => setPath(null)} /></>
}

describe("DocumentDrawer", () => {
  beforeEach(() => { vi.mocked(api.readSource).mockResolvedValue("# Team OS\n\n검증된 문서") })
  afterEach(() => { cleanup(); document.getElementById("root")?.remove(); vi.clearAllMocks() })

  it("isolates the app, traps focus and restores the trigger after Escape", async () => {
    const root = document.createElement("div")
    root.id = "root"
    document.body.appendChild(root)
    render(<Harness />, { container: root })
    const trigger = screen.getByRole("button", { name: "문서 열기" })
    trigger.focus()
    fireEvent.click(trigger)

    expect(await screen.findByRole("dialog", { name: "문서 원문" })).toBeTruthy()
    const close = screen.getByRole("button", { name: "문서 닫기" })
    await waitFor(() => expect(document.activeElement).toBe(close))
    expect(root.hasAttribute("inert")).toBe(true)
    expect(root.getAttribute("aria-hidden")).toBe("true")

    fireEvent.keyDown(document, { key: "Tab" })
    expect(document.activeElement).toBe(close)
    fireEvent.keyDown(document, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(root.hasAttribute("inert")).toBe(false)
    expect(root.getAttribute("aria-hidden")).toBeNull()
  })
})
