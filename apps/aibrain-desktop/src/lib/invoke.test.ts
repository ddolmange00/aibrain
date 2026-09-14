// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { invoke } from "./invoke"

const tauriInvoke = vi.fn()
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...args: unknown[]) => tauriInvoke(...args) }))

function withoutTauri() {
  delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__
}

function withTauri() {
  ;(window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = { invoke: vi.fn() }
}

afterEach(() => {
  withoutTauri()
  tauriInvoke.mockReset()
  vi.unstubAllGlobals()
})

describe("invoke adapter", () => {
  it("posts to the local serve endpoint when the Tauri runtime is absent", async () => {
    withoutTauri()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => JSON.stringify({ totalDocuments: 7 }) })
    vi.stubGlobal("fetch", fetchMock)

    await expect(invoke<{ totalDocuments: number }>("dashboard")).resolves.toEqual({ totalDocuments: 7 })

    expect(tauriInvoke).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("/invoke/dashboard")
    expect(init.method).toBe("POST")
    expect(init.headers["Content-Type"]).toBe("application/json")
    expect(init.body).toBe("{}")
  })

  it("sends camelCase arguments unchanged", async () => {
    withoutTauri()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => "[]" })
    vi.stubGlobal("fetch", fetchMock)

    await invoke("browse_team_archive", { teamId: "coding", nodeId: "root", limit: 24, cursor: undefined })

    expect(fetchMock.mock.calls[0][0]).toBe("/invoke/browse_team_archive")
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ teamId: "coding", nodeId: "root", limit: 24 })
  })

  it("rejects with the command error string so callers see the same message as Tauri", async () => {
    withoutTauri()
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => JSON.stringify({ error: "등록할 링크 또는 파일 경로가 비어 있습니다" }) }))

    await expect(invoke("enqueue_source", { sourceKind: "url", value: " " })).rejects.toBe("등록할 링크 또는 파일 경로가 비어 있습니다")
  })

  it("uses the Tauri IPC when the runtime is present", async () => {
    withTauri()
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
    tauriInvoke.mockResolvedValue({ ok: true })

    await expect(invoke("dashboard", { limit: 3 })).resolves.toEqual({ ok: true })

    expect(fetchMock).not.toHaveBeenCalled()
    expect(tauriInvoke).toHaveBeenCalledWith("dashboard", { limit: 3 })
  })
})
