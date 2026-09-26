import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"

const CATEGORY_RULES = [
  ["motion", ["CT-MOTION-"]],
  ["navigation", ["CT-NAV-"]],
  ["components", ["CT-INPUT-", "CT-OVERLAY-", "CT-FEEDBACK-"]],
  ["data", ["CT-DATA-", "CT-STATUS-PROGRESS"]],
  ["screens", ["CT-TOOL-", "CT-AI-", "CT-TRUST-", "CT-AUTH-", "CT-ONBOARDING-", "CT-COMMERCE-"]],
  ["brand", ["CT-VISUAL-"]],
  ["foundations", ["CT-MATERIAL-"]],
  ["quality", ["CT-RESPONSIVE-", "CT-FALLBACK-"]],
]

const EVIDENCE_ORDER = new Map([
  ["visual-reviewed", 5],
  ["source-code", 4],
  ["primary-page+media-linked", 3],
  ["primary-page", 2],
  ["local-capture", 2],
  ["search-index", 1],
  ["repository-metadata", 0],
])

const VISUAL_GROUPS = [
  { id: "all", label: "전체 비주얼", description: "이미지와 영상을 한 번에 탐색합니다." },
  { id: "motion", label: "모션·인터랙션", description: "전환, 제스처, 온보딩과 마이크로 인터랙션" },
  { id: "screens", label: "앱 화면", description: "대시보드, 플로우와 제품 화면 구성" },
  { id: "experiments", label: "실험·전환", description: "A/B 테스트, 페이월과 전환 패턴" },
  { id: "trust", label: "권한·신뢰", description: "데이터 접근, 동의와 투명성 패턴" },
  { id: "assets", label: "이미지·에셋", description: "브랜드, 그래픽과 시각 자산" },
]

const TRUSTED_MEDIA_HOSTS = new Set([
  "video.gumlet.io",
  "video.twimg.com",
  "cdn.designspells.com",
  "framerusercontent.com",
  "catalogue.projectsbyif.com",
  "cdn.sanity.io",
  "pbs.twimg.com",
  "media.inspora.design",
])

function safeHttps(value) {
  if (!value) return null
  try {
    const url = new URL(String(value))
    return url.protocol === "https:" && TRUSTED_MEDIA_HOSTS.has(url.hostname) ? url.href : null
  } catch {
    return null
  }
}

function mediaFor(item) {
  const mediaUrl = safeHttps(item.media_url)
  if (!mediaUrl) return null
  const url = new URL(mediaUrl)
  const path = url.pathname.toLocaleLowerCase("en-US")
  const isVideo = url.hostname === "video.gumlet.io"
    || url.hostname === "video.twimg.com"
    || /\.(mp4|webm|mov)$/.test(path)
    || (url.hostname === "cdn.designspells.com" && path.includes("/videos/"))
  return {
    url: mediaUrl,
    kind: isVideo ? "video" : "image",
    posterUrl: isVideo ? safeHttps(item.first_frame_url) : null,
  }
}

function visualGroupFor(item) {
  if (["designspells", "inspora", "60fps"].includes(item.source)) return "motion"
  if (item.source === "uxsnaps") return "screens"
  if (item.source === "abtest") return "experiments"
  if (item.source === "projects-by-if") return "trust"
  if (item.source === "x-design") return "assets"
  return null
}

function matchesMedia(item, filter) {
  if (filter === "all") return true
  if (filter === "none") return !item._media
  if (filter === "visual") return Boolean(item._media)
  return item._media?.kind === filter
}

function categoryFor(contractRefs = [], item = {}) {
  for (const [category, prefixes] of CATEGORY_RULES) {
    if (contractRefs.some((contract) => prefixes.some((prefix) => contract.startsWith(prefix)))) return category
  }
  const mediaText = [...(item.categories ?? []), ...(item.tags ?? [])].join(" ").toLocaleLowerCase("en-US")
  if (/\b(image|photo|video|media|gallery|illustration)\b/.test(mediaText)) return "media"
  return "foundations"
}

function tokens(value) {
  return String(value ?? "")
    .toLocaleLowerCase("en-US")
    .split(/[^\p{L}\p{N}-]+/u)
    .filter((token) => token.length > 1)
}

function plainText(item) {
  return [
    item.id,
    item.source,
    item.title,
    item.description,
    item.anatomy,
    item.app,
    item.product,
    ...(item.categories ?? []),
    ...(item.tags ?? []),
    ...(item.contract_refs ?? []),
  ].filter(Boolean).join(" ").toLocaleLowerCase("en-US")
}

function scoreItem(item, queryTokens) {
  if (queryTokens.length === 0) return 0
  const title = String(item.title ?? "").toLocaleLowerCase("en-US")
  const id = String(item.id ?? "").toLocaleLowerCase("en-US")
  const contracts = (item.contract_refs ?? []).join(" ").toLocaleLowerCase("en-US")
  let score = 0
  for (const token of queryTokens) {
    if (!item._search.includes(token)) return -1
    if (id.includes(token)) score += 12
    if (title.includes(token)) score += 8
    if (contracts.includes(token)) score += 5
    score += 1
  }
  return score
}

function concise(value, max = 260) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim()
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`
}

function validateSpecimens(file) {
  if (file.schemaVersion !== "aibrain-frontend-atlas/v1" || !Array.isArray(file.examples)) {
    throw new Error("지원하지 않는 Frontend Atlas specimen 스키마입니다")
  }
  const ids = new Set()
  for (const item of file.examples) {
    if (!/^[a-z]+-\d{4}$/.test(item.id) || ids.has(item.id)) throw new Error(`잘못되었거나 중복된 디자인 ID: ${item.id}`)
    ids.add(item.id)
    if (item.status !== "implemented" || !item.renderer || !item.spec || !Array.isArray(item.contractRefs)) {
      throw new Error(`구현 표본 정보가 불완전합니다: ${item.id}`)
    }
  }
  return file
}

export async function createCatalogStore({ repoRoot, appRoot }) {
  const catalogRoot = path.join(repoRoot, "domains", "create", "web", "skills", "impeccable", "reference", "encyclopedia", "catalog")
  const manifestPath = path.join(catalogRoot, "manifest.json")
  const contractsPath = path.join(catalogRoot, "contracts.json")
  const specimensPath = path.join(appRoot, "data", "specimens.v1.json")
  const [manifestRaw, contractsRaw, specimensRaw] = await Promise.all([
    readFile(manifestPath, "utf8"),
    readFile(contractsPath, "utf8"),
    readFile(specimensPath, "utf8"),
  ])
  const manifest = JSON.parse(manifestRaw)
  const contractsFile = JSON.parse(contractsRaw)
  const specimensFile = validateSpecimens(JSON.parse(specimensRaw))

  const itemPaths = manifest.generation.item_files.map((relative) => path.join(catalogRoot, relative))
  const itemFiles = await Promise.all(itemPaths.map((itemPath) => readFile(itemPath, "utf8")))
  const items = itemFiles.flatMap((body) => body.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line)))
  if (items.length !== manifest.item_count) {
    throw new Error(`catalog manifest ${manifest.item_count}건과 실제 ${items.length}건이 일치하지 않습니다`)
  }

  const exampleByContract = new Map()
  for (const example of specimensFile.examples) {
    for (const contract of example.contractRefs) {
      const bucket = exampleByContract.get(contract) ?? []
      bucket.push(example.id)
      exampleByContract.set(contract, bucket)
    }
  }

  const normalized = items.map((item, order) => {
    const contractRefs = item.contract_refs ?? []
    const matchedExampleIds = [...new Set(contractRefs.flatMap((contract) => exampleByContract.get(contract) ?? []))].slice(0, 4)
    return {
      ...item,
      _order: order,
      _search: plainText(item),
      _category: categoryFor(contractRefs, item),
      _matchedExampleIds: matchedExampleIds,
      _media: mediaFor(item),
      _visualGroup: visualGroupFor(item),
    }
  })

  const categoryCounts = Object.fromEntries(["foundations", "brand", "components", "navigation", "data", "motion", "screens", "media", "quality"].map((id) => [id, 0]))
  const evidenceCounts = {}
  const mediaCounts = { visual: 0, image: 0, video: 0, none: 0 }
  const sourceMediaCounts = {}
  const visualGroupCounts = Object.fromEntries(VISUAL_GROUPS.map((group) => [group.id, 0]))
  for (const item of normalized) {
    categoryCounts[item._category] = (categoryCounts[item._category] ?? 0) + 1
    evidenceCounts[item.evidence_tier ?? "unverified"] = (evidenceCounts[item.evidence_tier ?? "unverified"] ?? 0) + 1
    if (item._media) {
      mediaCounts.visual += 1
      mediaCounts[item._media.kind] += 1
      sourceMediaCounts[item.source] = (sourceMediaCounts[item.source] ?? 0) + 1
      visualGroupCounts.all += 1
      if (item._visualGroup) visualGroupCounts[item._visualGroup] += 1
    } else mediaCounts.none += 1
  }

  const visualGroups = VISUAL_GROUPS.map((group) => {
    const candidates = normalized.filter((item) => item._media && (group.id === "all" || item._visualGroup === group.id))
    const preview = candidates.find((item) => item._media.posterUrl || item._media.kind === "image") ?? candidates[0]
    return {
      ...group,
      count: visualGroupCounts[group.id],
      thumbnailUrl: preview?._media?.posterUrl ?? preview?._media?.url ?? null,
      thumbnailKind: preview?._media?.posterUrl ? "image" : (preview?._media?.kind ?? "none"),
    }
  })

  const revision = createHash("sha256")
    .update(manifestRaw)
    .update(contractsRaw)
    .update(specimensRaw)
    .digest("hex")

  function present(item) {
    return {
      id: item.id,
      source: item.source,
      sourceId: item.source_id ?? null,
      title: item.title,
      summary: concise(item.description || item.anatomy || item.claim_strength || "상세 설명이 기록되지 않았습니다."),
      anatomy: concise(item.anatomy, 520),
      sourceUrl: item.url ?? null,
      mediaUrl: item._media?.url ?? null,
      mediaPosterUrl: item._media?.posterUrl ?? null,
      mediaKind: item._media?.kind ?? "none",
      visualGroup: item._visualGroup,
      date: item.date ?? null,
      categories: item.categories ?? [],
      tags: item.tags ?? [],
      evidenceTier: item.evidence_tier ?? "unverified",
      contractRefs: item.contract_refs ?? [],
      category: item._category,
      matchedExampleIds: item._matchedExampleIds,
    }
  }

  return {
    revision,
    examples: specimensFile.examples,
    contracts: contractsFile.contracts,
    meta: {
      checkedAt: manifest.checked_at,
      itemCount: items.length,
      sourceCount: manifest.source_count,
      contractCount: contractsFile.contracts.length,
      implementedCount: specimensFile.examples.length,
      visualReviewedCount: manifest.sources.reduce((total, source) => total + Number(source.visual_reviewed_count ?? 0), 0),
      mediaCounts,
      visualGroups,
      categoryCounts,
      evidenceCounts,
      sources: manifest.sources.map((source) => ({ id: source.id, name: source.name, role: source.role, count: source.cataloged_count, mediaCount: sourceMediaCounts[source.id] ?? 0, completeness: source.completeness, home: source.home })),
      revision,
      live: true,
    },
    search({ query = "", category = "all", group = "all", media = "all", source = "all", evidence = "all", offset = 0, limit = 36 } = {}) {
      const queryTokens = tokens(query)
      const safeOffset = Math.max(0, Number(offset) || 0)
      const safeLimit = Math.min(100, Math.max(1, Number(limit) || 36))
      const matches = []
      for (const item of normalized) {
        if (category !== "all" && item._category !== category) continue
        if (group !== "all" && item._visualGroup !== group) continue
        if (!matchesMedia(item, media)) continue
        if (source !== "all" && item.source !== source) continue
        if (evidence !== "all" && item.evidence_tier !== evidence) continue
        const score = scoreItem(item, queryTokens)
        if (score < 0) continue
        matches.push({ item, score })
      }
      matches.sort((a, b) => {
        if (queryTokens.length > 0 && b.score !== a.score) return b.score - a.score
        const evidenceDifference = (EVIDENCE_ORDER.get(b.item.evidence_tier) ?? 0) - (EVIDENCE_ORDER.get(a.item.evidence_tier) ?? 0)
        if (evidenceDifference !== 0) return evidenceDifference
        return a.item._order - b.item._order
      })
      return {
        query,
        category,
        group,
        media,
        source,
        evidence,
        total: matches.length,
        offset: safeOffset,
        limit: safeLimit,
        nextOffset: safeOffset + safeLimit < matches.length ? safeOffset + safeLimit : null,
        items: matches.slice(safeOffset, safeOffset + safeLimit).map(({ item }) => present(item)),
        revision,
      }
    },
    getItem(id) {
      const item = normalized.find((candidate) => candidate.id === id)
      return item ? present(item) : null
    },
  }
}

export { categoryFor, validateSpecimens }
