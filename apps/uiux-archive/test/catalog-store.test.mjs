import assert from "node:assert/strict"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { createCatalogStore } from "../lib/catalog-store.mjs"

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const repoRoot = path.resolve(appRoot, "..", "..")

test("loads every canonical catalog item", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  assert.equal(store.meta.itemCount, 10726)
  assert.equal(store.meta.contractCount, 28)
})

// 승인 컬렉션은 대표님 승인에 따라 늘어나므로 개수를 고정하지 않는다.
// 개수로는 자동 생성 여부를 알 수 없다 — 대신 각 항목이 실제 계약에 묶여 있고
// 구현 상태인지를 검사해, 근거 없는 항목이 섞여 드는 것을 막는다.
test("every approved design is implemented and bound to real contracts", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  const contractIds = new Set(store.contracts.map((contract) => contract.id))
  const seen = new Set()
  for (const example of store.examples) {
    assert.match(example.id, /^[a-z]+-\d{4}$/, `잘못된 디자인 ID: ${example.id}`)
    assert.equal(seen.has(example.id), false, `중복된 디자인 ID: ${example.id}`)
    seen.add(example.id)
    assert.equal(example.status, "implemented", `${example.id} 는 구현 상태여야 합니다`)
    assert.ok(example.renderer, `${example.id} 에 렌더러가 없습니다`)
    assert.ok(example.title, `${example.id} 에 제목이 없습니다`)
    assert.ok(Array.isArray(example.contractRefs) && example.contractRefs.length > 0,
      `${example.id} 가 어떤 구현 계약에도 묶여 있지 않습니다`)
    for (const ref of example.contractRefs) {
      assert.equal(contractIds.has(ref), true, `${example.id} 가 없는 계약을 참조합니다: ${ref}`)
    }
    assert.ok(Array.isArray(example.sourceRefs) && example.sourceRefs.length > 0,
      `${example.id} 에 차용 근거가 없습니다`)
  }
  assert.equal(store.meta.implementedCount, store.examples.length)
})

test("searches across title, contract, source, and derived category", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  const result = store.search({ query: "canvas", category: "screens", limit: 10 })
  assert.ok(result.total > 0)
  assert.ok(result.items.every((item) => item.category === "screens"))
  assert.ok(result.items.some((item) => item.contractRefs.includes("CT-TOOL-WORKSPACE")))
})

test("exposes the complete real-media inventory and separates media-less documents", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  assert.deepEqual(store.meta.mediaCounts, { visual: 735, image: 327, video: 408, none: 9991 })
  assert.equal(store.meta.visualGroups.find((group) => group.id === "motion")?.count, 416)
  assert.equal(store.meta.visualGroups.find((group) => group.id === "screens")?.count, 189)
  assert.equal(store.search({ media: "none", limit: 1 }).total, 9991)
})

test("returns actual video data for a visual search instead of a generated preview", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  const result = store.search({ query: "X Money", media: "visual", limit: 10 })
  const item = result.items.find((candidate) => candidate.id === "60fps:x-money-intro-sequence-animation")
  assert.ok(item)
  assert.equal(item.mediaKind, "video")
  assert.match(item.mediaUrl, /^https:\/\/video\.gumlet\.io\//)
  assert.equal(item.visualGroup, "motion")
})

test("visual group filters partition the media archive into user-facing browse categories", async () => {
  const store = await createCatalogStore({ repoRoot, appRoot })
  const groups = Object.fromEntries(store.meta.visualGroups.map((group) => [group.id, group.count]))
  assert.equal(groups.motion + groups.screens + groups.experiments + groups.trust + groups.assets, groups.all)
  const trust = store.search({ group: "trust", media: "visual", limit: 100 })
  assert.equal(trust.total, groups.trust)
  assert.ok(trust.items.every((item) => item.visualGroup === "trust" && item.mediaKind !== "none"))
})
