import path from "node:path"
import { fileURLToPath } from "node:url"
import { createCatalogStore } from "../lib/catalog-store.mjs"
import { renderSpecimen } from "../public/renderers.js"

process.stdout.on("error", (error) => {
  if (error.code === "EPIPE") process.exit(0)
  throw error
})

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const repoRoot = path.resolve(appRoot, "..", "..")
const id = process.argv[2]?.trim()
const html = process.argv.includes("--html")

if (!id) {
  console.error("사용법: npm run get -- <approved-id|catalog-id> [--html]")
  process.exitCode = 2
} else {
  const store = await createCatalogStore({ repoRoot, appRoot })
  const example = store.examples.find((item) => item.id === id)
  const catalogItem = store.getItem(id)
  if (!example && !catalogItem) {
    console.error(`ID를 찾지 못했습니다: ${id}`)
    process.exitCode = 1
  } else if (html) {
    if (!example) {
      console.error(`독립 HTML 구현이 없는 카탈로그 항목입니다: ${id}`)
      process.exitCode = 1
    } else {
      process.stdout.write(renderSpecimen(example))
    }
  } else {
    process.stdout.write(`${JSON.stringify(example ?? catalogItem, null, 2)}\n`)
  }
}
