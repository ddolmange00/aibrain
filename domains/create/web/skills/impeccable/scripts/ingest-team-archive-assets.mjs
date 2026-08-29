import { createHash } from "node:crypto"
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, "../../../../../..")
const CATALOG = join(REPO_ROOT, "domains/create/web/skills/impeccable/reference/encyclopedia/catalog/items/projects-by-if.jsonl")
const POLICY = join(REPO_ROOT, "main/teams/archives/media-policy.v1.json")
const SOURCE_SNAPSHOT = "2026-08-25"
const MAX_SVG_BYTES = 1024 * 1024
const MAX_RIGHTS_PAGE_BYTES = 1024 * 1024
const MAX_SANITIZED_ASSETS_BYTES = 4 * 1024 * 1024
const MAX_EMBEDDED_RASTER_BYTES = 512 * 1024
const MAX_EMBEDDED_RASTER_DIMENSION = 4096
const MAX_EMBEDDED_RASTER_PIXELS = 16 * 1024 * 1024

function rasterDimensions(bytes, kind) {
  if (kind === "png") {
    if (bytes.length < 24 || !bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) || bytes.toString("ascii", 12, 16) !== "IHDR") {
      throw new Error("embedded PNG magic mismatch")
    }
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  }
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("embedded JPEG magic mismatch")
  let offset = 2
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) { offset += 1; continue }
    const marker = bytes[offset + 1]
    offset += 2
    if (marker === 0xd9 || marker === 0xda) break
    if (offset + 2 > bytes.length) break
    const length = bytes.readUInt16BE(offset)
    if (length < 2 || offset + length > bytes.length) break
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker) && length >= 7) {
      return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)]
    }
    offset += length
  }
  throw new Error("embedded JPEG dimensions missing")
}

function assertSafeEmbeddedRaster(target) {
  const embedded = /^data:image\/(png|jpeg);base64,([a-z0-9+/=\r\n]+)$/i.exec(target)
  if (!embedded) throw new Error("external SVG resource rejected")
  const bytes = Buffer.from(embedded[2].replace(/\s/g, ""), "base64")
  if (bytes.length === 0 || bytes.length > MAX_EMBEDDED_RASTER_BYTES) throw new Error("embedded raster size violation")
  const [width, height] = rasterDimensions(bytes, embedded[1].toLowerCase())
  if (!width || !height || width > MAX_EMBEDDED_RASTER_DIMENSION || height > MAX_EMBEDDED_RASTER_DIMENSION || width * height > MAX_EMBEDDED_RASTER_PIXELS) {
    throw new Error("embedded raster dimension or pixel limit violation")
  }
}

function decodeXmlAttributeValue(value) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }
  const decoded = value.replace(/&(#x[0-9a-f]+|#[0-9]+|amp|lt|gt|quot|apos);/gi, (reference, body) => {
    if (body[0] !== "#") return named[body.toLowerCase()]
    const codePoint = body[1].toLowerCase() === "x" ? Number.parseInt(body.slice(2), 16) : Number.parseInt(body.slice(1), 10)
    if (!Number.isInteger(codePoint) || codePoint <= 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
      throw new Error("invalid XML character reference")
    }
    return String.fromCodePoint(codePoint)
  })
  if (/&(?:#|[a-z_])/i.test(decoded) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(decoded)) {
    throw new Error("unsupported XML entity or control character")
  }
  return decoded
}

function assertCanonicalAttributeIris(document) {
  for (const match of document.matchAll(/\s([a-z_][\w.:-]*)\s*=\s*(["'])([\s\S]*?)\2/gi)) {
    const name = match[1].toLowerCase()
    if (name === "xmlns" || name.startsWith("xmlns:")) continue
    const decoded = decodeXmlAttributeValue(match[3])
    const href = name === "href" || name === "xlink:href"
    if (href) {
      if (/^#[a-z_][a-z0-9_.:-]*$/i.test(decoded)) continue
      assertSafeEmbeddedRaster(decoded)
      continue
    }
    for (const iri of decoded.matchAll(/url\s*\(([^)]*)\)/gi)) {
      const target = iri[1].trim().replace(/^["']|["']$/g, "")
      if (!/^#[a-z_][a-z0-9_.:-]*$/i.test(target)) throw new Error("external SVG URL rejected")
    }
    if (/\b(?:javascript|data|file|https?):/i.test(decoded)) throw new Error("external SVG scheme rejected")
  }
}

function parseSafeStylesheet(stylesheet) {
  if (/\/\*/.test(stylesheet)) throw new Error("SVG CSS comments are not supported")
  const rules = new Map()
  const residue = stylesheet.replace(/([^{}]+)\{([^{}]*)\}/g, (_, rawSelectors, rawDeclarations) => {
    const selectors = rawSelectors.split(",").map((value) => value.trim())
    if (selectors.length === 0 || selectors.some((value) => !/^\.[a-z_][a-z0-9_-]*$/i.test(value))) throw new Error("SVG CSS selector outside policy")
    const declarations = {}
    for (const entry of rawDeclarations.split(";")) {
      if (!entry.trim()) continue
      const match = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(entry)
      if (!match) throw new Error("SVG CSS declaration outside policy")
      const [, property, value] = match
      const validators = {
        fill: /^(?:none|#[0-9a-f]{3,8})$/i,
        stroke: /^(?:none|#[0-9a-f]{3,8})$/i,
        isolation: /^isolate$/i,
        "clip-path": /^url\(#[a-z_][a-z0-9_.:-]*\)$/i,
        "stroke-linecap": /^(?:butt|round|square)$/i,
        "stroke-linejoin": /^(?:miter|round|bevel)$/i,
        "stroke-width": /^(?:0|[1-9][0-9]*(?:\.[0-9]+)?)(?:px)?$/i,
      }
      if (!validators[property]?.test(value)) throw new Error(`SVG CSS property/value outside policy: ${property}`)
      declarations[property] = value
    }
    for (const selector of selectors) rules.set(selector.slice(1), { ...(rules.get(selector.slice(1)) ?? {}), ...declarations })
    return ""
  })
  if (residue.trim()) throw new Error("SVG CSS syntax outside policy")
  return rules
}

function inlineSafeClassRules(document, rules) {
  return document.replace(/<([a-z][a-z0-9.-]*)(\s[^<>]*?)?(\/?)>/gi, (tag, name, rawAttributes = "", close) => {
    const classMatch = /\sclass\s*=\s*(["'])(.*?)\1/i.exec(rawAttributes)
    if (!classMatch) return tag
    const classes = classMatch[2].trim().split(/\s+/).filter(Boolean)
    if (classes.some((className) => !rules.has(className))) throw new Error("SVG class without approved CSS rule")
    let attributes = rawAttributes.replace(classMatch[0], "")
    const declarations = Object.assign({}, ...classes.map((className) => rules.get(className)))
    for (const [property, value] of Object.entries(declarations)) {
      const existing = new RegExp(`\\s${property}\\s*=\\s*(["']).*?\\1`, "i")
      attributes = attributes.replace(existing, "")
      attributes += ` ${property}="${value}"`
    }
    return `<${name}${attributes}${close}>`
  })
}

export function sanitizeStaticSvg(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length === 0 || bytes.length > MAX_SVG_BYTES) throw new Error("SVG size contract violation")
  const text = bytes.toString("utf8")
  let document = text.replace(/^\s*<\?xml version=["']1\.0["'] encoding=["']UTF-8["']\?>\s*/i, "")
  if (!/^<svg\b/i.test(document) || !/<\/svg>\s*$/i.test(document) || document.includes("\0") || /<\?/.test(document)) throw new Error("invalid SVG document")
  const forbidden = [
    /<!doctype/i, /<!entity/i, /<script\b/i, /<foreignObject\b/i, /<iframe\b/i,
    /<object\b/i, /<embed\b/i, /<audio\b/i, /<video\b/i, /<use\b/i,
    /<(?:animate|animateMotion|animateTransform|set|discard)\b/i,
    /\son[a-z][\w:-]*\s*=/i, /\b(?:src)\s*=/i, /\sstyle\s*=/i, /\bxml:base\s*=/i,
  ]
  if (forbidden.some((pattern) => pattern.test(document))) throw new Error("active or external SVG content rejected")
  if (!/\bxmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(document)) throw new Error("SVG namespace missing")
  for (const match of document.matchAll(/\bxmlns(?::([a-z_][\w.-]*))?\s*=\s*["']([^"']+)["']/gi)) {
    if (!match[1] && match[2] === "http://www.w3.org/2000/svg") continue
    if (match[1]?.toLowerCase() === "xlink" && match[2] === "http://www.w3.org/1999/xlink") continue
    throw new Error("SVG namespace outside policy")
  }
  if (/<[a-z_][\w.-]*:[a-z_][\w.:-]*\b/i.test(document)) throw new Error("SVG namespaced element outside policy")
  for (const match of document.matchAll(/\s([a-z_][\w.-]*):([a-z_][\w.:-]*)\s*=/gi)) {
    const pair = `${match[1].toLowerCase()}:${match[2].toLowerCase()}`
    if (pair !== "xmlns:xlink" && pair !== "xlink:href") throw new Error("SVG namespaced attribute outside policy")
  }
  assertCanonicalAttributeIris(document)
  for (const match of document.matchAll(/\b(?:href|xlink:href)\s*=\s*["']([^"']+)["']/gi)) {
    const target = decodeXmlAttributeValue(match[1])
    if (/^#[a-z_][a-z0-9_.:-]*$/i.test(target)) continue
    assertSafeEmbeddedRaster(target)
  }
  const stylesheets = [...document.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)]
  const rules = new Map()
  for (const stylesheet of stylesheets) {
    for (const [className, declarations] of parseSafeStylesheet(stylesheet[1])) rules.set(className, { ...(rules.get(className) ?? {}), ...declarations })
  }
  document = inlineSafeClassRules(document.replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style\s*>/gi, ""), rules)
  document = document.replace(/\sxlink:href\s*=/gi, " href=").replace(/\sxmlns:xlink\s*=\s*["']http:\/\/www\.w3\.org\/1999\/xlink["']/gi, "")
  if (/<style\b|\sclass\s*=|\bxml:base\s*=|<(?:animate|animateMotion|animateTransform|set|discard)\b|\sxmlns:/i.test(document)) throw new Error("sanitized SVG retained active structure")
  for (const match of document.matchAll(/url\s*\(([^)]*)\)/gi)) {
    const target = decodeXmlAttributeValue(match[1].trim().replace(/^["']|["']$/g, ""))
    if (!/^#[a-z_][a-z0-9_.:-]*$/i.test(target)) throw new Error("external SVG URL rejected")
  }
  const withoutNamespaces = document
    .replace(/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/gi, "")
    .replace(/data:image\/(?:png|jpeg);base64,[a-z0-9+/=\r\n]+/gi, "")
  if (/\b(?:javascript|data|file|https?):/i.test(withoutNamespaces)) throw new Error("external SVG scheme rejected")
  return Buffer.from(document, "utf8")
}

export function assertSafeStaticSvg(bytes) {
  sanitizeStaticSvg(bytes)
}

function sha256(bytes) { return createHash("sha256").update(bytes).digest("hex") }

function canonicalPolicyJson(value) {
  if (value === null) return "null"
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value)
  if (typeof value === "number") throw new Error("policy numbers are not supported by canonical-policy-json-v1")
  if (Array.isArray(value)) return `[${value.map(canonicalPolicyJson).join(",")}]`
  if (typeof value === "object") {
    const keys = Object.keys(value).sort((left, right) => Buffer.compare(Buffer.from(left), Buffer.from(right)))
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalPolicyJson(value[key])}`).join(",")}}`
  }
  throw new Error("unsupported policy JSON value")
}

export function canonicalPolicyDigest(bytesOrText) {
  let text = Buffer.isBuffer(bytesOrText) ? bytesOrText.toString("utf8") : String(bytesOrText)
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
  const canonical = Buffer.from(canonicalPolicyJson(JSON.parse(text)), "utf8")
  return sha256(canonical)
}

function readJsonl(path) {
  return readFileSync(path, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
}

function atomicWrite(path, bytes) {
  mkdirSync(dirname(path), { recursive: true })
  const temp = `${path}.${process.pid}.${Date.now()}.tmp`
  const handle = openSync(temp, "wx")
  try { writeFileSync(handle, bytes); fsyncSync(handle) } finally { closeSync(handle) }
  try { renameSync(temp, path) } finally { if (existsSync(temp)) rmSync(temp, { force: true }) }
}

function flushParentBestEffort(path) {
  let handle
  try { handle = openSync(dirname(path), "r"); fsyncSync(handle) } catch { /* Windows does not expose directory fsync consistently. */ }
  finally { if (handle !== undefined) closeSync(handle) }
}

export function recoverArchivePublication(outputDir) {
  mkdirSync(outputDir, { recursive: true })
  const pointer = join(outputDir, "current.v1.json")
  const previous = `${pointer}.previous`
  if (!existsSync(pointer) && existsSync(previous)) renameSync(previous, pointer)
  else if (existsSync(pointer) && existsSync(previous)) rmSync(previous, { force: true })
  for (const name of readdirSync(outputDir)) {
    if (name.startsWith("current.v1.json.next-")) rmSync(join(outputDir, name), { force: true })
  }
}

function atomicReplacePointer(outputDir, bytes) {
  recoverArchivePublication(outputDir)
  const path = join(outputDir, "current.v1.json")
  const previous = `${path}.previous`
  const temp = `${path}.next-${process.pid}-${Date.now()}`
  const handle = openSync(temp, "wx")
  try { writeFileSync(handle, bytes); fsyncSync(handle) } finally { closeSync(handle) }
  try {
    try {
      renameSync(temp, path)
    } catch (error) {
      if (!existsSync(path) || !["EEXIST", "EPERM", "EACCES"].includes(error?.code)) throw error
      renameSync(path, previous)
      try { renameSync(temp, path) }
      catch (commitError) {
        if (!existsSync(path) && existsSync(previous)) renameSync(previous, path)
        throw commitError
      }
      rmSync(previous, { force: true })
    }
    flushParentBestEffort(path)
  } finally {
    if (existsSync(temp)) rmSync(temp, { force: true })
  }
}

function parseArgs(argv) {
  const args = new Map()
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || !argv[i + 1]) throw new Error("usage: --output-dir PATH")
    args.set(argv[i].slice(2), argv[i + 1])
  }
  if (!args.get("output-dir")) throw new Error("output-dir is required")
  return { outputDir: resolve(args.get("output-dir")) }
}

function validateApprovedUrl(value, rule, { rightsPage = false } = {}) {
  const url = new URL(value)
  if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443") || !rule.hosts.includes(url.hostname)) {
    throw new Error(`URL outside approved origin: ${value}`)
  }
  if (!rightsPage && !rule.pathPrefixes.some((prefix) => url.pathname.startsWith(prefix))) throw new Error(`URL outside approved path: ${value}`)
  return url
}

async function fetchBounded(value, rule, { rightsPage = false, maxBytes = MAX_SVG_BYTES, fetchImpl = fetch } = {}) {
  const url = validateApprovedUrl(value, rule, { rightsPage })
  let lastError
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetchImpl(url.href, { redirect: "manual", signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "AIbrain-Team-Archive/1.0" } })
      if (response.status !== 200 || response.headers.has("location")) throw new Error(`unexpected HTTP response ${response.status}`)
      const finalUrl = response.url || url.href
      if (validateApprovedUrl(finalUrl, rule, { rightsPage }).href !== url.href) throw new Error("unexpected final URL")
      const declared = Number(response.headers.get("content-length") ?? 0)
      if (declared > maxBytes) throw new Error("declared response exceeds limit")
      const chunks = []; let total = 0
      for await (const chunk of response.body) {
        total += chunk.length
        if (total > maxBytes) throw new Error("streamed response exceeds limit")
        chunks.push(chunk)
      }
      return { bytes: Buffer.concat(chunks), contentType: response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "", finalUrl }
    } catch (error) {
      lastError = error
      if (attempt < 2) await new Promise((resolvePromise) => setTimeout(resolvePromise, 500 * (2 ** attempt)))
    }
  }
  throw lastError
}

export async function ingestProjectsByIf({
  outputDir,
  generatedAt = new Date().toISOString(),
  catalogPath = CATALOG,
  policyPath = POLICY,
  fetchImpl = fetch,
  expectedItemCount = 67,
  sleep = (milliseconds) => new Promise((resolvePromise) => setTimeout(resolvePromise, milliseconds)),
}) {
  const policyBytes = readFileSync(policyPath)
  const policy = JSON.parse(policyBytes.toString("utf8"))
  const rule = policy.sources.find((entry) => entry.sourceId === "projects-by-if")
  if (!rule || rule.action !== "download-allowed" || rule.license !== "CC-BY-4.0") throw new Error("rights policy is not approved")

  const rights = await fetchBounded(rule.rightsEvidenceUrl, rule, { rightsPage: true, maxBytes: MAX_RIGHTS_PAGE_BYTES, fetchImpl })
  const rightsHtml = rights.bytes.toString("utf8")
  if (rights.contentType !== "text/html" || !rightsHtml.includes(rule.licenseUrl) || !rightsHtml.includes("Creative Commons Attribution 4.0 International")) {
    throw new Error("live rights evidence mismatch")
  }

  const rightsDigest = sha256(rights.bytes)
  const rightsRelativePath = `evidence/sha256/${rightsDigest.slice(0, 2)}/${rightsDigest}.html`
  const rows = readJsonl(catalogPath)
  if (rows.length !== expectedItemCount
    || rows.some((row) => row.source !== "projects-by-if" || typeof row.id !== "string" || !row.id.trim() || typeof row.media_url !== "string" || !row.media_url.trim())
    || new Set(rows.map((row) => row.id)).size !== rows.length) {
    throw new Error("catalog source inventory changed")
  }
  const records = []
  const pendingAssets = new Map()
  let sanitizedAggregateBytes = 0
  for (const [index, row] of rows.entries()) {
    const url = validateApprovedUrl(row.media_url, rule)
    if (!url.pathname.endsWith(".svg")) throw new Error(`media kind outside policy: ${row.id}`)
    const response = await fetchBounded(url, rule, { fetchImpl })
    if (response.contentType !== "image/svg+xml") throw new Error(`${row.id}: MIME mismatch ${response.contentType}`)
    let sanitized
    try { sanitized = sanitizeStaticSvg(response.bytes) }
    catch (error) { throw new Error(`${row.id}: ${error instanceof Error ? error.message : String(error)}`) }
    const sourceDigest = sha256(response.bytes)
    const digest = sha256(sanitized)
    const relativePath = `media/sha256/${digest.slice(0, 2)}/${digest}.svg`
    sanitizedAggregateBytes += sanitized.length
    if (sanitizedAggregateBytes > MAX_SANITIZED_ASSETS_BYTES) throw new Error("sanitized asset aggregate limit exceeded")
    if (!pendingAssets.has(digest)) pendingAssets.set(digest, { relativePath, bytes: sanitized })
    records.push({ itemId: row.id, status: "stored", sourceSha256: sourceDigest, sha256: digest, relativePath, bytes: sanitized.length, mime: "image/svg+xml", sourcePath: url.pathname, sourceUrl: url.href, finalUrl: response.finalUrl, attribution: rule.attribution, sanitizerVersion: "static-svg-v2" })
    if (index + 1 < rows.length) await sleep(300)
  }
  records.sort((a, b) => a.itemId.localeCompare(b.itemId))
  if (records.length !== expectedItemCount || new Set(records.map((record) => record.itemId)).size !== expectedItemCount) {
    throw new Error("published record count/catalog identity mismatch")
  }
  const rightsTarget = join(outputDir, ...rightsRelativePath.split("/"))
  if (existsSync(rightsTarget)) {
    if (sha256(readFileSync(rightsTarget)) !== rightsDigest) throw new Error(`evidence CAS collision: ${rightsDigest}`)
  } else {
    atomicWrite(rightsTarget, rights.bytes)
  }
  for (const [digest, asset] of pendingAssets) {
    const target = join(outputDir, ...asset.relativePath.split("/"))
    mkdirSync(dirname(target), { recursive: true })
    if (existsSync(target)) {
      if (sha256(readFileSync(target)) !== digest) throw new Error(`CAS collision: ${digest}`)
    } else {
      atomicWrite(target, asset.bytes)
    }
  }
  const manifest = {
    schemaVersion: "aibrain-team-archive-assets/v2",
    sourceId: "projects-by-if",
    sourceSnapshot: SOURCE_SNAPSHOT,
    generatedAt,
    policyDigestAlgorithm: "canonical-policy-json-v1",
    policyDigest: canonicalPolicyDigest(policyBytes),
    license: { spdx: rule.license, url: rule.licenseUrl, attribution: rule.attribution, verifiedAt: rule.verifiedAt },
    rightsEvidence: { url: rule.rightsEvidenceUrl, finalUrl: rights.finalUrl, fetchedAt: generatedAt, sha256: rightsDigest, relativePath: rightsRelativePath, bytes: rights.bytes.length, mime: "text/html" },
    records,
  }
  const manifestBytes = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`)
  const manifestSha256 = sha256(manifestBytes)
  const generationId = manifestSha256
  const manifestPath = `generations/${generationId}/assets.v2.json`
  const manifestTarget = join(outputDir, ...manifestPath.split("/"))
  if (existsSync(manifestTarget)) {
    if (sha256(readFileSync(manifestTarget)) !== manifestSha256) throw new Error(`generation manifest collision: ${generationId}`)
  } else {
    atomicWrite(manifestTarget, manifestBytes)
  }
  const pointer = { schemaVersion: "aibrain-team-archive-pointer/v1", generationId, manifestPath, manifestSha256, publishedAt: generatedAt }
  atomicReplacePointer(outputDir, `${JSON.stringify(pointer, null, 2)}\n`)
  return { sourceSnapshot: SOURCE_SNAPSHOT, generationId, manifestSha256, itemCount: records.length, uniqueAssetCount: new Set(records.map((record) => record.sha256)).size, rightsEvidenceSha256: rightsDigest }
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? "")) {
  const result = await ingestProjectsByIf(parseArgs(process.argv.slice(2)))
  process.stdout.write(`${JSON.stringify(result)}\n`)
}
