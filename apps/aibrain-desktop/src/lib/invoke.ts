// Tauri 창에서는 기존 IPC 를, 브라우저(`aibrain.bat` → `--serve`)에서는 같은 커맨드를
// HTTP 로 부른다. 호출 규약(커맨드 이름·camelCase 인자·에러 문자열로 reject)은 동일하다.
export type InvokeArgs = Record<string, unknown>

function hasTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window
}

function errorMessage(command: string, status: number, payload: unknown): string {
  if (typeof payload === "object" && payload !== null) {
    const reported = (payload as { error?: unknown }).error
    if (typeof reported === "string" && reported.length > 0) return reported
  }
  return `${command} 호출이 실패했습니다 (HTTP ${status})`
}

export async function invoke<T>(command: string, args: InvokeArgs = {}): Promise<T> {
  if (hasTauriRuntime()) {
    const core = await import("@tauri-apps/api/core")
    return core.invoke<T>(command, args)
  }

  const response = await fetch(`/invoke/${command}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args),
  })
  const raw = await response.text()
  let payload: unknown
  try {
    payload = raw.length > 0 ? JSON.parse(raw) : null
  } catch {
    throw `${command} 응답을 JSON 으로 읽지 못했습니다 (HTTP ${response.status})`
  }
  if (!response.ok) throw errorMessage(command, response.status, payload)
  return payload as T
}
