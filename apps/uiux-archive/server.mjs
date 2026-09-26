import { createReadStream, existsSync, watch } from "node:fs"
import { readFile, stat } from "node:fs/promises"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createCatalogStore } from "./lib/catalog-store.mjs"

const appRoot = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(appRoot, "..", "..")
const publicRoot = path.join(appRoot, "public")
const args = process.argv.slice(2)
const argument = (name, fallback) => {
  const index = args.indexOf(name)
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback
}
const host = argument("--host", "127.0.0.1")
const port = Number(argument("--port", "4174"))
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("port는 1024~65535 정수여야 합니다")

let renderSpecimen = (await import("./public/renderers.js")).renderSpecimen
let store = await createCatalogStore({ repoRoot, appRoot })
let reloadTimer
const clients = new Set()

function json(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  })
  response.end(JSON.stringify(body))
}

function broadcast(type, payload = {}) {
  const message = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`
  for (const client of clients) client.write(message)
}

async function reloadCatalog(reason) {
  clearTimeout(reloadTimer)
  reloadTimer = setTimeout(async () => {
    try {
      store = await createCatalogStore({ repoRoot, appRoot })
      broadcast("catalog", { reason, revision: store.revision })
      console.log(`[atlas] reloaded ${reason} ${store.revision.slice(0, 10)}`)
    } catch (error) {
      broadcast("error", { message: error instanceof Error ? error.message : String(error) })
      console.error("[atlas] reload failed", error)
    }
  }, 120)
}

async function reloadRenderers(filename) {
  try {
    const module = await import(`./public/renderers.js?revision=${Date.now()}`)
    renderSpecimen = module.renderSpecimen
    broadcast("reload", { file: filename })
    console.log(`[atlas] reloaded renderer ${filename}`)
  } catch (error) {
    broadcast("error", { message: error instanceof Error ? error.message : String(error) })
    console.error("[atlas] renderer reload failed", error)
  }
}

function watchDirectory(directory, kind) {
  if (!existsSync(directory)) return
  const watcher = watch(directory, { recursive: process.platform === "win32" || process.platform === "darwin" }, (_event, filename) => {
    if (!filename) return
    if (kind === "public" && String(filename).replaceAll("\\", "/").endsWith("renderers.js")) void reloadRenderers(String(filename))
    else if (kind === "public") broadcast("reload", { file: String(filename) })
    else void reloadCatalog(`${kind}:${filename}`)
  })
  watcher.on("error", (error) => console.error(`[atlas] watcher ${kind}`, error.message))
}

watchDirectory(path.join(appRoot, "public"), "public")
watchDirectory(path.join(appRoot, "data"), "specimens")
watchDirectory(path.join(repoRoot, "domains", "create", "web", "skills", "impeccable", "reference", "encyclopedia", "catalog"), "catalog")

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
}

async function serveStatic(pathname, response) {
  const requested = pathname === "/" ? "/index.html" : pathname
  const resolved = path.resolve(publicRoot, `.${requested}`)
  if (!resolved.startsWith(publicRoot)) return json(response, 403, { error: "허용되지 않는 경로입니다" })
  try {
    const metadata = await stat(resolved)
    if (!metadata.isFile()) throw new Error("not-file")
    response.writeHead(200, {
      "Content-Type": types[path.extname(resolved)] ?? "application/octet-stream",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self'; frame-src 'self' data:; object-src 'none'; base-uri 'none'",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    })
    createReadStream(resolved).pipe(response)
  } catch {
    json(response, 404, { error: "파일을 찾지 못했습니다" })
  }
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? `${host}:${port}`}`)
    if (url.pathname === "/health") return json(response, 200, { status: "ok", revision: store.revision, items: store.meta.itemCount })
    if (url.pathname === "/events") {
      response.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      })
      response.write(`event: ready\ndata: ${JSON.stringify({ revision: store.revision })}\n\n`)
      clients.add(response)
      request.on("close", () => clients.delete(response))
      return
    }
    if (url.pathname === "/api/meta") return json(response, 200, store.meta)
    if (url.pathname === "/api/examples") return json(response, 200, { schemaVersion: "aibrain-frontend-atlas/v1", revision: store.revision, examples: store.examples })
    if (url.pathname.startsWith("/api/example/")) {
      const id = decodeURIComponent(url.pathname.slice("/api/example/".length))
      const example = store.examples.find((item) => item.id === id)
      return example ? json(response, 200, example) : json(response, 404, { error: "구현 예시를 찾지 못했습니다" })
    }
    if (url.pathname.startsWith("/api/catalog/item/")) {
      const id = decodeURIComponent(url.pathname.slice("/api/catalog/item/".length))
      const item = store.getItem(id)
      return item ? json(response, 200, item) : json(response, 404, { error: "카탈로그 항목을 찾지 못했습니다" })
    }
    if (url.pathname === "/api/catalog") {
      return json(response, 200, store.search({
        query: url.searchParams.get("q") ?? "",
        category: url.searchParams.get("category") ?? "all",
        group: url.searchParams.get("group") ?? "all",
        media: url.searchParams.get("media") ?? "all",
        source: url.searchParams.get("source") ?? "all",
        evidence: url.searchParams.get("evidence") ?? "all",
        offset: url.searchParams.get("offset") ?? 0,
        limit: url.searchParams.get("limit") ?? 36,
      }))
    }
    if (url.pathname === "/api/contracts") return json(response, 200, { revision: store.revision, contracts: store.contracts })
    if (url.pathname.startsWith("/examples/") && url.pathname.endsWith(".html")) {
      const id = decodeURIComponent(url.pathname.slice("/examples/".length, -".html".length))
      const example = store.examples.find((item) => item.id === id)
      if (!example) return json(response, 404, { error: "구현 예시를 찾지 못했습니다" })
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
        "X-Content-Type-Options": "nosniff",
      })
      response.end(renderSpecimen(example))
      return
    }
    await serveStatic(url.pathname, response)
  } catch (error) {
    json(response, 500, { error: error instanceof Error ? error.message : String(error) })
  }
})

server.listen(port, host, () => {
  console.log(`[atlas] http://${host}:${port}`)
  console.log(`[atlas] ${store.meta.itemCount.toLocaleString()} sources · ${store.meta.implementedCount} live HTML examples · revision ${store.revision.slice(0, 10)}`)
})

process.on("SIGINT", () => server.close(() => process.exit(0)))
