import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { existsSync, mkdtempSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { canonicalPolicyDigest, ingestProjectsByIf, recoverArchivePublication, sanitizeStaticSvg } from "./ingest-team-archive-assets.mjs"

function png(width, height) {
  const bytes = Buffer.alloc(24)
  Buffer.from("89504e470d0a1a0a0000000d49484452", "hex").copy(bytes)
  bytes.writeUInt32BE(width, 16)
  bytes.writeUInt32BE(height, 20)
  return bytes
}

const styled = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg">
  <style>.cls-1,.cls-2{fill:#fff}.cls-2{stroke:#000f7d;stroke-width:10px}.clip{clip-path:url(#safe)}</style>
  <defs><clipPath id="safe"><path d="M0 0"/></clipPath></defs>
  <path class="cls-1 cls-2 clip" d="M0 0"/>
</svg>`)
const sanitized = sanitizeStaticSvg(styled).toString("utf8")
assert.doesNotMatch(sanitized, /<style\b|\sclass\s*=/i)
assert.match(sanitized, /fill="#fff"/)
assert.match(sanitized, /stroke="#000f7d"/)
assert.match(sanitized, /stroke-width="10px"/)
assert.match(sanitized, /clip-path="url\(#safe\)"/)

for (const unsafe of [
  '<svg xmlns="http://www.w3.org/2000/svg"><animate attributeName="x" to="1"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><set attributeName="href" to="https://example.com/a"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg" xml:base="&#x68;ttps://example.com/"><path/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:evil="https://example.com/ns"><evil:x/></svg>',
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><image xlink:href="data:image/png;base64,${png(1, 1).toString("base64")}"/><path evil:attr="1"/></svg>`,
  '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/a.png"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><image href="&#x68;ttps://example.com/a.png"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><path fill="&#x75;rl(&#x68;ttps://example.com/a.svg)"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><path filter="&#117;rl(&#106;avascript:alert(1))"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><image xlink:href="&#x6a;avascript:alert(1)"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><style>.x{fill:u\\72l(\\68ttps://example.com/a)}</style><path class="x"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg"><path style="fill:red"/></svg>',
]) assert.throws(() => sanitizeStaticSvg(Buffer.from(unsafe)), /SVG|namespace|style|external|active|CSS/i)

const embedded = png(338, 468)
const withEmbedded = `<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/png;base64,${embedded.toString("base64")}"/></svg>`
assert.doesNotThrow(() => sanitizeStaticSvg(Buffer.from(withEmbedded)))
const badMagic = Buffer.alloc(24).toString("base64")
assert.throws(() => sanitizeStaticSvg(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/png;base64,${badMagic}"/></svg>`)), /magic/i)
const huge = png(100_000, 100_000).toString("base64")
assert.throws(() => sanitizeStaticSvg(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/png;base64,${huge}"/></svg>`)), /dimension|pixel/i)

assert.throws(() => sanitizeStaticSvg(Buffer.alloc(1024 * 1024 + 1, 32)), /size/i)

const fixtureRoot = mkdtempSync(join(tmpdir(), "aibrain-archive-rights-"))
const outputDir = join(fixtureRoot, "output")
const catalogPath = join(fixtureRoot, "projects-by-if.jsonl")
const policyPath = join(fixtureRoot, "media-policy.v1.json")
const sourceUrl = "https://catalogue.projectsbyif.com/images/example.svg"
const rightsUrl = "https://catalogue.projectsbyif.com/"
const licenseUrl = "https://creativecommons.org/licenses/by/4.0/"
const fixtureSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><style>.x{fill:#fff}</style><path class="x" d="M0 0"/></svg>')
const rightsHtml = Buffer.from(`<html><body><a href="${licenseUrl}">Creative Commons Attribution 4.0 International</a></body></html>`)
writeFileSync(catalogPath, `${JSON.stringify({ id: "projects-by-if:example", source: "projects-by-if", media_url: sourceUrl })}\n`)
writeFileSync(policyPath, JSON.stringify({
  schemaVersion: "aibrain-team-archive-media-policy/v1",
  defaultAction: "rights-pending",
  sources: [{ sourceId: "projects-by-if", action: "download-allowed", hosts: ["catalogue.projectsbyif.com"], pathPrefixes: ["/images/"], mediaKinds: ["svg"], license: "CC-BY-4.0", licenseUrl, rightsEvidenceUrl: rightsUrl, attribution: "Projects by IF, CC BY 4.0", verifiedAt: "2026-08-29" }],
}))
const semanticPolicy = JSON.parse(readFileSync(policyPath, "utf8"))
const reformattedPolicy = Buffer.from(`\ufeff\r\n${JSON.stringify({
  sources: semanticPolicy.sources,
  defaultAction: semanticPolicy.defaultAction,
  schemaVersion: semanticPolicy.schemaVersion,
}, null, 4)}\r\n`)
assert.equal(canonicalPolicyDigest(readFileSync(policyPath)), canonicalPolicyDigest(reformattedPolicy))
const arrayOrderA = Buffer.from('{"sources":[{"sourceId":"a"},{"sourceId":"b"}],"enabled":true}')
const arrayOrderB = Buffer.from('{"enabled":true,"sources":[{"sourceId":"b"},{"sourceId":"a"}]}')
assert.notEqual(canonicalPolicyDigest(arrayOrderA), canonicalPolicyDigest(arrayOrderB))
assert.notEqual(canonicalPolicyDigest('{"action":"hold"}'), canonicalPolicyDigest('{"action":"allow"}'))
assert.throws(() => canonicalPolicyDigest('{"ttl":1}'), /numbers are not supported/)
const repositoryPolicy = new URL("../../../../../../main/teams/archives/media-policy.v1.json", import.meta.url)
assert.equal(canonicalPolicyDigest(readFileSync(repositoryPolicy)), "d7a65413851c829b9172678098c7b5545276fd589dc2ff008a2d993b82951177")
const fetchImpl = async (url) => {
  if (String(url) === rightsUrl) return new Response(rightsHtml, { status: 200, headers: { "content-type": "text/html", "content-length": String(rightsHtml.length) } })
  if (String(url) === sourceUrl) return new Response(fixtureSvg, { status: 200, headers: { "content-type": "image/svg+xml", "content-length": String(fixtureSvg.length) } })
  throw new Error(`unexpected fixture URL: ${url}`)
}
const generatedAt = "2026-08-29T06:00:00.000Z"
await ingestProjectsByIf({ outputDir, generatedAt, catalogPath, policyPath, fetchImpl, expectedItemCount: 1, sleep: async () => {} })
const pointer = JSON.parse(readFileSync(join(outputDir, "current.v1.json"), "utf8"))
assert.equal(pointer.schemaVersion, "aibrain-team-archive-pointer/v1")
assert.match(pointer.generationId, /^[0-9a-f]{64}$/)
assert.equal(pointer.manifestPath, `generations/${pointer.generationId}/assets.v2.json`)
const manifestBytes = readFileSync(join(outputDir, pointer.manifestPath))
assert.equal(createHash("sha256").update(manifestBytes).digest("hex"), pointer.manifestSha256)
const manifest = JSON.parse(manifestBytes)
assert.equal(manifest.schemaVersion, "aibrain-team-archive-assets/v2")
assert.equal(manifest.policyDigestAlgorithm, "canonical-policy-json-v1")
assert.equal(manifest.policyDigest, canonicalPolicyDigest(readFileSync(policyPath)))
assert.deepEqual(manifest.rightsEvidence, {
  url: rightsUrl,
  finalUrl: rightsUrl,
  fetchedAt: generatedAt,
  sha256: createHash("sha256").update(rightsHtml).digest("hex"),
  relativePath: `evidence/sha256/${createHash("sha256").update(rightsHtml).digest("hex").slice(0, 2)}/${createHash("sha256").update(rightsHtml).digest("hex")}.html`,
  bytes: rightsHtml.length,
  mime: "text/html",
})
assert.deepEqual(readFileSync(join(outputDir, manifest.rightsEvidence.relativePath)), rightsHtml)
assert.equal(manifest.license.spdx, "CC-BY-4.0")
assert.equal(manifest.license.url, licenseUrl)
assert.equal(manifest.license.verifiedAt, "2026-08-29")
assert.equal(manifest.records[0].sourceSha256, createHash("sha256").update(fixtureSvg).digest("hex"))
assert.equal(manifest.records[0].sanitizerVersion, "static-svg-v2")
assert.notEqual(manifest.records[0].sourceSha256, manifest.records[0].sha256)

const repeated = await ingestProjectsByIf({ outputDir, generatedAt, catalogPath, policyPath, fetchImpl, expectedItemCount: 1, sleep: async () => {} })
assert.equal(repeated.generationId, pointer.generationId)
assert.equal(JSON.parse(readFileSync(join(outputDir, "current.v1.json"))).generationId, pointer.generationId)

const pointerPath = join(outputDir, "current.v1.json")
const previousPath = `${pointerPath}.previous`
renameSync(pointerPath, previousPath)
writeFileSync(`${pointerPath}.next-stale`, "not-json")
recoverArchivePublication(outputDir)
assert.equal(JSON.parse(readFileSync(pointerPath)).generationId, pointer.generationId)
assert.equal(existsSync(previousPath), false)
assert.equal(readdirSync(outputDir).some((name) => name.startsWith("current.v1.json.next-")), false)

const stablePointer = readFileSync(pointerPath)
const oversizedRights = Buffer.concat([rightsHtml, Buffer.alloc(1024 * 1024, 32)])
const oversizedRightsFetch = async (url) => {
  if (String(url) === rightsUrl) return new Response(oversizedRights, { status: 200, headers: { "content-type": "text/html", "content-length": String(oversizedRights.length) } })
  return fetchImpl(url)
}
await assert.rejects(
  ingestProjectsByIf({ outputDir, generatedAt: "2026-08-29T06:01:00.000Z", catalogPath, policyPath, fetchImpl: oversizedRightsFetch, expectedItemCount: 1, sleep: async () => {} }),
  /limit|exceeds/i,
)
assert.deepEqual(readFileSync(pointerPath), stablePointer)

const invalidCatalogPath = join(fixtureRoot, "projects-by-if-invalid.jsonl")
writeFileSync(invalidCatalogPath, `${JSON.stringify({ id: "", source: "projects-by-if", media_url: sourceUrl })}\n`)
await assert.rejects(
  ingestProjectsByIf({ outputDir, generatedAt: "2026-08-29T06:03:00.000Z", catalogPath: invalidCatalogPath, policyPath, fetchImpl, expectedItemCount: 1, sleep: async () => {} }),
  /catalog|inventory|identity/i,
)
assert.deepEqual(readFileSync(pointerPath), stablePointer)

const aggregateCatalogPath = join(fixtureRoot, "projects-by-if-aggregate.jsonl")
const aggregateRows = Array.from({ length: 5 }, (_, index) => ({ id: `projects-by-if:large-${index}`, source: "projects-by-if", media_url: `https://catalogue.projectsbyif.com/images/large-${index}.svg` }))
writeFileSync(aggregateCatalogPath, `${aggregateRows.map((row) => JSON.stringify(row)).join("\n")}\n`)
const largeSvgByUrl = new Map(aggregateRows.map((row, index) => [row.media_url, Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><path id="p${index}" d="${"M0 0 ".repeat(175_000)}"/></svg>`)]))
const aggregateFetch = async (url) => {
  if (String(url) === rightsUrl) return new Response(rightsHtml, { status: 200, headers: { "content-type": "text/html", "content-length": String(rightsHtml.length) } })
  const body = largeSvgByUrl.get(String(url))
  if (body) return new Response(body, { status: 200, headers: { "content-type": "image/svg+xml", "content-length": String(body.length) } })
  throw new Error(`unexpected aggregate fixture URL: ${url}`)
}
await assert.rejects(
  ingestProjectsByIf({ outputDir, generatedAt: "2026-08-29T06:02:00.000Z", catalogPath: aggregateCatalogPath, policyPath, fetchImpl: aggregateFetch, expectedItemCount: 5, sleep: async () => {} }),
  /aggregate|limit/i,
)
assert.deepEqual(readFileSync(pointerPath), stablePointer)

process.stdout.write("team archive asset security tests: 49 passed\n")
