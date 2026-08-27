#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(scriptDir, "..");
const catalogDir = path.join(skillDir, "reference", "encyclopedia", "catalog");
const itemsDir = path.join(catalogDir, "items");

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const rawRoot = path.resolve(
  arg(
    "raw-root",
    path.join(process.env.TEMP ?? process.env.TMP ?? ".", "aibrain-design-catalog"),
  ),
);
const aibrainRoot = path.resolve(arg("aibrain-root", process.cwd()));

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
}

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return readText(filePath)
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function writeJsonl(filePath, rows) {
  fs.writeFileSync(
    filePath,
    `${rows.map((row) => JSON.stringify(row)).join("\n")}\n`,
    "utf8",
  );
}

function uniqueStrings(values) {
  return [
    ...new Set(
      values
        .flat(Infinity)
        .filter((value) => value !== null && value !== undefined)
        .map((value) => String(value).trim())
        .filter(Boolean),
    ),
  ];
}

function slug(value) {
  return String(value ?? "item")
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

const sourceAliases = new Map([
  ["60fps.design", "60fps"],
  ["60fps", "60fps"],
  ["designspells.com", "designspells"],
  ["design spells", "designspells"],
  ["projects by if pattern catalogue", "projects-by-if"],
  ["projects by if", "projects-by-if"],
  ["abtest.design", "abtest"],
  ["uxsnaps", "uxsnaps"],
  ["ui playbook", "ui-playbook"],
  ["inspora", "inspora"],
  ["open analytics design language", "oa-design"],
  ["oa-design", "oa-design"],
  ["jakubkrehel/skills", "jakub-skills"],
  ["jakub-skills", "jakub-skills"],
  ["ui-ux-pro-max", "ui-ux-pro-max"],
  ["ui-ux-pro-max-skill", "ui-ux-pro-max"],
  ["x", "x-design"],
  ["x-design", "x-design"],
]);

function canonicalSource(value) {
  const lower = String(value ?? "").trim().toLocaleLowerCase("en-US");
  if (sourceAliases.has(lower)) return sourceAliases.get(lower);
  if (lower.includes("60fps")) return "60fps";
  if (lower.includes("designspells") || lower.includes("design spells")) {
    return "designspells";
  }
  if (lower.includes("projects") && lower.includes("if")) return "projects-by-if";
  if (lower.includes("abtest")) return "abtest";
  if (lower.includes("uxsnaps")) return "uxsnaps";
  if (lower.includes("playbook")) return "ui-playbook";
  if (lower.includes("inspora")) return "inspora";
  if (lower.includes("open analytics") || lower.includes("oa-design")) {
    return "oa-design";
  }
  if (lower.includes("jakub")) return "jakub-skills";
  if (lower.includes("ui-ux-pro")) return "ui-ux-pro-max";
  throw new Error(`Unknown source alias: ${value}`);
}

const classifiers = [
  ["CT-AI-WORK-STATUS", /\b(agent|thinking|generat(?:e|ing|ion|ive)|ai loader|assistant|tool use|working|processing)\b/i],
  ["CT-AI-TRUST-CONTROL", /\b(ai|model|provenance|uncertain|takeover|human correction|capabilit|competence|automation)\b/i],
  ["CT-TRUST-CONSENT-PERMISSION", /\b(consent|permission|privacy|sharing|delegate|scope|revoke|watermark|data access|opt[- ]?in|opt[- ]?out)\b/i],
  ["CT-AUTH-VERIFY-RECOVER", /\b(auth|sign[ -]?in|login|passkey|password|one[- ]?time|otp|biometric|verify|verification|recovery|identity|secret answer)\b/i],
  ["CT-COMMERCE-TRIAL-PAYWALL", /\b(paywall|trial|pricing|price|checkout|subscription|upgrade|purchase|cart|billing|commerce|plan)\b/i],
  ["CT-INPUT-UPLOAD-DIRECT", /\b(upload|dropbox|drop zone|file upload|importing|attachment|paste)\b/i],
  ["CT-INPUT-PICKER-RANGE", /\b(calendar|date|time|timer|slider|picker|range|counter|effort|amount|scrub)\b/i],
  ["CT-INPUT-FIELD-FORM", /\b(input|form|signup|sign up|field|validation|search box|textarea|checkbox|radio|switch|toggle)\b/i],
  ["CT-STATUS-PROGRESS", /\b(progress|loading|loader|reconnect|sync|processing|skeleton|shimmer|pulse|setup check)\b/i],
  ["CT-FEEDBACK-RESULT", /\b(success|complete|completion|receipt|reward|unlock|confirmation|confirmed|achievement|result)\b/i],
  ["CT-STATUS-EMPTY-ERROR", /\b(empty|error|offline|404|no results|failed|failure|unusual activity)\b/i],
  ["CT-OVERLAY-DIALOG", /\b(dialog|modal|popup|notice|alert|confirm|multi[- ]?step dialog)\b/i],
  ["CT-OVERLAY-SHEET-POPOVER", /\b(bottom sheet|sheet|popover|tooltip|menu|dropdown|floating pill|dynamic island)\b/i],
  ["CT-NAV-SELECTION", /\b(tab|segmented|view switch|navigation bar|nav bar|carousel|pager)\b/i],
  ["CT-NAV-DISCLOSURE", /\b(sidebar|drawer|accordion|disclosure|nested|expand|collapse|profile menu)\b/i],
  ["CT-DATA-DASHBOARD", /\b(dashboard|admin|monitor|analytics|metric|kpi|table|inventory|support queue|gantt)\b/i],
  ["CT-DATA-EXPLORER", /\b(graph|chart|map|visualization|timeline|weeks|gauge|distribution|data viz|data visual)\b/i],
  ["CT-TOOL-WORKSPACE", /\b(canvas|editor|workspace|direct manipulation|design tool|board|stage|object selected)\b/i],
  ["CT-ONBOARDING-SEQUENCE", /\b(onboarding|intro|splash|get started|setup|tutorial|coach mark|walkthrough)\b/i],
  ["CT-MOTION-GESTURE", /\b(drag|swipe|flick|pinch|hold|long press|pull|toss|scrub|gesture|gyroscope|pan)\b/i],
  ["CT-MOTION-SCROLL-REVEAL", /\b(scroll|parallax|reveal|sticky|pinned|scroll-trigger)\b/i],
  ["CT-MOTION-SHARED-GEOMETRY", /\b(morph|shared element|transition|flip|grow|shrink|view morph|stack)\b/i],
  ["CT-MOTION-DELIGHT", /\b(delight|fun|easter egg|confetti|firework|mascot|gamification|occasion|reward|celebrat)\b/i],
  ["CT-MATERIAL-TACTILE", /\b(skeuomorphic|liquid glass|glass|metal|gooey|beam|material|3d|grain|texture|optical|shadow)\b/i],
  ["CT-VISUAL-BRAND-NARRATIVE", /\b(landing|editorial|brand|hero|typography|font|color|palette|gradient|story|showcase|illustration)\b/i],
  ["CT-RESPONSIVE-COMPOSITION", /\b(responsive|adaptive|mobile|desktop|tablet|rtl|international|zoom)\b/i],
  ["CT-CONTENT-COLLECTION", /\b(card|list|grid|gallery|feed|collection|catalog|table|content|avatar|badge)\b/i],
];

function signalText(values) {
  return values
    .flat(Infinity)
    .filter((value) => value !== null && value !== undefined)
    .map((value) => (typeof value === "object" ? "" : String(value)))
    .filter(Boolean)
    .join(" ");
}

function classify(row, source) {
  // Titles, stable IDs, explicit types and tags describe the specimen itself. Long
  // prose often discusses incidental concepts ("processing", "time", "confidence")
  // and therefore cannot create a contract on its own.
  const signalGroups = [
    {
      name: "core",
      weight: 12,
      text: signalText([
        row.title,
        row.name,
        row.source_id,
        row.slug,
        row.pattern,
        row.rule,
        row.screen_type,
        row.type,
        row.dataset,
        row.section,
        row.path,
        row.recipe_path,
        row.source_path,
        row.categories ?? [],
        row.tags ?? [],
      ]),
    },
    {
      name: "structured",
      weight: 6,
      text: signalText([row.anatomy, row.alt, row.app, row.product, row.products ?? []]),
    },
    {
      name: "detail",
      weight: source === "x-design" ? 6 : 2,
      text: signalText([
        row.description,
        row.summary,
        row.hypothesis,
        row.advantages ?? [],
        row.limitations ?? [],
      ]),
    },
  ];
  const scores = new Map();
  const basis = new Map();
  const add = (id, points, reason) => {
    scores.set(id, (scores.get(id) ?? 0) + points);
    basis.set(id, [...(basis.get(id) ?? []), reason]);
  };

  for (const [id, pattern] of classifiers) {
    for (const group of signalGroups) {
      if (pattern.test(group.text)) add(id, group.weight, group.name);
    }
  }

  // Source-level defaults express the source's declared scope, not incidental prose.
  if (source === "projects-by-if") {
    add("CT-TRUST-CONSENT-PERMISSION", 9, "source-scope");
  }

  let ranked = [...scores.entries()]
    .filter(([, score]) => score >= 6)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8);
  if (ranked.length === 0) {
    const fallbackBySource = {
      "oa-design": "CT-MATERIAL-TACTILE",
      "jakub-skills": "CT-RESPONSIVE-COMPOSITION",
      "ui-ux-pro-max": "CT-VISUAL-BRAND-NARRATIVE",
    };
    const fallback = fallbackBySource[source] ?? "CT-CONTENT-COLLECTION";
    ranked = [[fallback, 1]];
    basis.set(fallback, ["source-fallback"]);
  }
  return {
    references: ranked.map(([id]) => id),
    matches: ranked.map(([id, score]) => ({
      contract: id,
      score,
      basis: uniqueStrings(basis.get(id) ?? []),
    })),
  };
}

const specimenMap = new Map([
  ["https://www.inspora.design/posts/1-30", "SP-WIDGET-DATE-RANGE"],
  ["https://www.inspora.design/posts/9-6", "SP-NAV-SHARED-TABS"],
  ["https://www.inspora.design/posts/6-9", "SP-STATUS-AGENT-THINKING"],
  ["https://www.inspora.design/posts/1-13", "SP-SURFACE-FOLDER-NARRATIVE"],
  ["https://www.inspora.design/posts/8-9", "SP-DATA-LIFE-WEEKS"],
  ["https://www.inspora.design/posts/7-1", "SP-CONTROL-OPTICAL-BUTTON"],
  ["https://www.inspora.design/posts/9-4", "SP-GESTURE-TOSS-BIN"],
  ["https://www.inspora.design/posts/4-7", "SP-FEEDBACK-RECEIPT"],
  ["https://www.inspora.design/posts/8-4", "SP-LAYOUT-SHARED-VIEW"],
  ["https://www.inspora.design/posts/9-8", "SP-TOOL-HTML-CANVAS"],
]);

function evidenceTier(row, source) {
  if (specimenMap.has(row.url)) return "visual-reviewed";
  const evidence = String(row.evidence ?? row.evidence_tier ?? "").toLowerCase();
  if (evidence.includes("repo") || evidence.includes("source-code")) return "source-code";
  if (evidence.includes("media")) return "primary-page+media-linked";
  if (evidence.includes("page") && row.media_url) return "primary-page+media-linked";
  if (evidence.includes("page")) return "primary-page";
  if (evidence.includes("search") || evidence.includes("index")) return "search-index";
  if (source === "x-design") return "local-capture";
  return "repository-metadata";
}

function normalize(row, sourceHint, index) {
  const source = canonicalSource(sourceHint ?? row.source);
  const sourceId = String(
    row.source_id ?? row.slug ?? row.id ?? row.path ?? `${source}-${index + 1}`,
  );
  let url = row.url ?? row.source_url ?? row.original_url;
  if (typeof url !== "string" || !url.startsWith("https://")) {
    if (source === "oa-design") {
      url = `https://github.com/OpenLabs-so/oa-design/blob/main/${String(row.path ?? sourceId).replaceAll("\\", "/")}`;
    } else if (source === "jakub-skills") {
      url = `https://github.com/jakubkrehel/skills/blob/main/${String(row.path ?? sourceId).replaceAll("\\", "/")}`;
    } else if (source === "ui-ux-pro-max") {
      url = `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/${String(row.path ?? sourceId).replaceAll("\\", "/")}`;
    } else {
      throw new Error(`${source}:${sourceId} has no HTTPS URL`);
    }
  }
  const tags = uniqueStrings(row.tags ?? row.keywords ?? row.principles ?? []);
  const categories = uniqueStrings(
    row.categories ?? row.category ?? row.type ?? row.domain ?? [],
  );
  const title = String(
    row.title ?? row.name ?? row.pattern ?? row.rule ?? row.path ?? sourceId,
  ).trim();
  const classification = classify({ ...row, title, tags, categories }, source);
  const contractRefs = classification.references;
  const specimen = specimenMap.get(url);
  return {
    ...row,
    id: `${source}:${slug(sourceId) || index + 1}`,
    source,
    source_id: sourceId,
    title,
    url,
    date: row.date ?? row.created_at ?? row.updated_at ?? null,
    categories,
    tags,
    media_url: row.media_url ?? null,
    original_url: row.original_url ?? null,
    position: Number.isFinite(Number(row.position)) ? Number(row.position) : index + 1,
    evidence_tier: specimen ? "visual-reviewed" : evidenceTier(row, source),
    specimen_refs: specimen ? [specimen] : [],
    contract_refs: contractRefs,
    contract_match_basis: {
      method: "weighted-structured-signals/v2",
      matches: classification.matches,
    },
    implementation_recipe: {
      basis: row.anatomy || row.component_contract ? "inline-analysis+contracts" : "source-evidence+contracts",
      steps: [
        "Inspect the linked primary page/media or source-code row before implementation.",
        `Use ${contractRefs.join(", ")} for topology, states, motion, responsive, accessibility, and verification requirements.`,
        "Rebuild visual tokens and copy from the target product design system; do not copy source brand assets or surface styling.",
        "Implement real loading/error/empty/overflow paths and a reduced-motion alternative.",
        "Compare the rendered target against the source evidence for the borrowed role and document deviations.",
      ],
    },
  };
}

function parseXItem(filePath) {
  const text = readText(filePath);
  const metadataMatch = text.match(/<!-- aibrain-meta:([A-Za-z0-9+/=_-]+) -->/);
  const metadata = metadataMatch
    ? JSON.parse(Buffer.from(metadataMatch[1], "base64").toString("utf8"))
    : {};
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/m)?.[1] ?? "";
  const get = (key) =>
    frontmatter.match(new RegExp(`^${key}:\\s*[\"']?([^\"'\\r\\n]+)`, "m"))?.[1]?.trim();
  return {
    source: "x-design",
    source_id: get("source_id") ?? metadata.source_id ?? path.basename(filePath, ".md"),
    title: text.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? metadata.text?.slice(0, 120),
    url: get("source_url") ?? metadata.source_url,
    date: get("created_at") ?? metadata.created_at ?? null,
    categories: [get("category") ?? metadata.category ?? "create/web"],
    tags: uniqueStrings(metadata.tags ?? []),
    media_url: metadata.media?.[0] ?? null,
    media_urls: metadata.media ?? [],
    original_url: metadata.urls?.[0] ?? null,
    linked_urls: metadata.urls ?? [],
    author: get("author") ?? metadata.author ?? null,
    status: get("status") ?? metadata.status ?? null,
    description: metadata.text ?? "",
    evidence: "local-capture",
  };
}

function localXItems() {
  const docs = [path.join(skillDir, "reference", "encyclopedia", "sources.md")];
  const ids = new Set();
  for (const doc of docs) {
    const text = readText(doc);
    for (const match of text.matchAll(/https:\/\/x\.com\/[^/\s)]+\/status\/(\d+)/g)) {
      ids.add(match[1]);
    }
  }
  const xDir = path.join(aibrainRoot, "sources", "inbox", "items", "x");
  const rows = [];
  const missing = [];
  for (const id of [...ids].sort()) {
    const filePath = path.join(xDir, `${id}.md`);
    if (!fs.existsSync(filePath)) missing.push(id);
    else rows.push(parseXItem(filePath));
  }
  if (missing.length) throw new Error(`Missing promoted local X source items: ${missing.join(", ")}`);
  return rows;
}

const lanes = {
  "60fps": path.join(rawRoot, "gallery_taxonomy", "60fps-items.json"),
  designspells: path.join(rawRoot, "gallery_taxonomy", "designspells-items.json"),
  "projects-by-if": path.join(rawRoot, "local_design_audit", "projects-by-if.items.json"),
  abtest: path.join(rawRoot, "local_design_audit", "abtest-design.items.json"),
  uxsnaps: path.join(rawRoot, "local_design_audit", "uxsnaps.items.json"),
  "ui-playbook": path.join(rawRoot, "local_design_audit", "ui-playbook.items.json"),
};

const manifestFiles = {
  "60fps": path.join(rawRoot, "gallery_taxonomy", "60fps-manifest.json"),
  designspells: path.join(rawRoot, "gallery_taxonomy", "designspells-manifest.json"),
  "projects-by-if": path.join(rawRoot, "local_design_audit", "projects-by-if.manifest.json"),
  abtest: path.join(rawRoot, "local_design_audit", "abtest-design.manifest.json"),
  uxsnaps: path.join(rawRoot, "local_design_audit", "uxsnaps.manifest.json"),
  "ui-playbook": path.join(rawRoot, "local_design_audit", "ui-playbook.manifest.json"),
};

function loadRepoLane(fileName, source) {
  const filePath = path.join(rawRoot, "inspora_inventory", fileName);
  return readJsonl(filePath).map((row) => ({ ...row, source }));
}

function sourceManifest(id, raw, cataloged, overrides = {}) {
  const completenessRaw = JSON.stringify(raw.completeness ?? "").toLowerCase();
  const partial =
    id === "uxsnaps" ||
    id === "ui-playbook" ||
    id === "inspora" ||
    completenessRaw.includes("block") ||
    (raw.discovered_count ?? cataloged) !== cataloged;
  return {
    id,
    name: raw.source ?? id,
    home: overrides.home,
    role: overrides.role,
    checked_at: raw.checked_at ?? "2026-08-25",
    enumeration: raw.enumeration_url ?? raw.enumeration ?? overrides.enumeration,
    discovered_count: Number(raw.discovered_count ?? overrides.discovered_count ?? cataloged),
    cataloged_count: cataloged,
    visual_reviewed_count: overrides.visual_reviewed_count ?? 0,
    completeness: partial ? "partial" : "complete",
    count_proof: raw.count_proof ?? raw.completeness ?? overrides.count_proof ?? null,
    blockers: uniqueStrings(raw.blockers ?? overrides.blockers ?? []),
    resume_condition:
      partial
        ? raw.resume_condition ?? overrides.resume_condition ?? "Re-enumerate the authoritative source and diff stable IDs when its blocked public interface changes."
        : null,
    newest: {
      title: raw.newest_title ?? overrides.newest_title ?? null,
      url: raw.newest_url ?? overrides.newest_url ?? null,
      date: raw.newest_date ?? overrides.newest_date ?? null,
    },
    latest_strategy: raw.latest_update_path ?? overrides.latest_strategy,
  };
}

fs.mkdirSync(itemsDir, { recursive: true });

const allBySource = new Map();
const rawManifests = new Map();
for (const [source, filePath] of Object.entries(lanes)) {
  if (!fs.existsSync(filePath)) throw new Error(`Missing raw lane: ${filePath}`);
  allBySource.set(source, readJson(filePath));
  rawManifests.set(source, readJson(manifestFiles[source]));
}

const insporaRoot = path.join(rawRoot, "inspora_inventory");
const requiredRepoFiles = [
  "inspora_items.jsonl",
  "oa_components.jsonl",
  "jakub_docs.jsonl",
  "ui_ux_rows.jsonl",
  "ui_ux_json_records.jsonl",
  "manifest.json",
];
for (const fileName of requiredRepoFiles) {
  if (!fs.existsSync(path.join(insporaRoot, fileName))) {
    throw new Error(`Missing finalized research lane: ${path.join(insporaRoot, fileName)}`);
  }
}
allBySource.set("inspora", loadRepoLane("inspora_items.jsonl", "inspora"));
allBySource.set(
  "oa-design",
  [
    ...loadRepoLane("oa_components.jsonl", "oa-design"),
    ...loadRepoLane("oa_tokens.jsonl", "oa-design"),
    ...loadRepoLane("oa_motion.jsonl", "oa-design"),
  ],
);
allBySource.set("jakub-skills", loadRepoLane("jakub_docs.jsonl", "jakub-skills"));
allBySource.set(
  "ui-ux-pro-max",
  [
    ...loadRepoLane("ui_ux_rows.jsonl", "ui-ux-pro-max"),
    ...loadRepoLane("ui_ux_json_records.jsonl", "ui-ux-pro-max"),
  ],
);
allBySource.set("x-design", localXItems());

const repoManifest = readJson(path.join(insporaRoot, "manifest.json"));
for (const source of ["inspora", "oa-design", "jakub-skills", "ui-ux-pro-max"]) {
  const sourceEntry = Object.entries(repoManifest.sources ?? {}).find(
    ([key]) => canonicalSource(key) === source,
  )?.[1];
  rawManifests.set(
    source,
    { source, ...(sourceEntry ?? {}) },
  );
}

const normalizedBySource = new Map();
const allIds = new Set();
for (const [source, rows] of allBySource) {
  const normalized = rows.map((row, index) => normalize(row, source, index));
  for (const item of normalized) {
    if (allIds.has(item.id)) throw new Error(`Duplicate catalog ID: ${item.id}`);
    allIds.add(item.id);
  }
  normalizedBySource.set(source, normalized);
  writeJsonl(path.join(itemsDir, `${source}.jsonl`), normalized);
}

const sourceMeta = {
  "60fps": {
    home: "https://60fps.design/",
    role: "motion and interaction gallery",
    visual_reviewed_count: 4,
    newest_title: "X Money Intro Sequence Animation",
    latest_strategy: "Diff official sitemap and Framer search index; inspect the highest sequence/newest homepage items.",
  },
  designspells: {
    home: "https://designspells.com/",
    role: "delight and interaction detail gallery",
    visual_reviewed_count: 12,
    newest_title: "Skeuomorphic timer in Opal",
  },
  "projects-by-if": {
    home: "https://catalogue.projectsbyif.com/",
    role: "trust, consent, security, and AI pattern catalogue",
  },
  abtest: {
    home: "https://abtest.design/",
    role: "conversion hypothesis and reported experiment catalogue",
    newest_title: "How your free trial works",
  },
  uxsnaps: {
    home: "https://www.uxsnaps.com/",
    role: "annotated product-screen breakdowns",
    newest_title: "Daily Wellness Dashboard",
  },
  "ui-playbook": {
    home: "https://uiplaybook.dev/",
    role: "component behavior and accessibility documentation",
    newest_title: "Avatar",
  },
  inspora: {
    home: "https://www.inspora.design/",
    role: "social UI and motion inspiration feed",
    visual_reviewed_count: 10,
  },
  "oa-design": {
    home: "https://github.com/OpenLabs-so/oa-design",
    role: "implemented product design language",
  },
  "jakub-skills": {
    home: "https://github.com/jakubkrehel/skills",
    role: "evidence-first interface review guidance",
  },
  "ui-ux-pro-max": {
    home: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
    role: "searchable design, UX, motion, type, color, and stack datasets",
  },
  "x-design": {
    home: "https://x.com/",
    role: "locally captured design discovery and primary media links",
    enumeration: [
      "reference/encyclopedia/sources.md",
    ],
    latest_strategy: "Refresh the local X intake, then re-extract explicitly promoted design status IDs and inspect attached primary media.",
    count_proof: "Every X status ID referenced by the curated source ledger and verified specimen catalog exists in local intake.",
  },
};

const sourceOrder = [
  "60fps",
  "designspells",
  "projects-by-if",
  "abtest",
  "uxsnaps",
  "ui-playbook",
  "inspora",
  "oa-design",
  "jakub-skills",
  "ui-ux-pro-max",
  "x-design",
];
const sources = sourceOrder.map((source) => {
  const rows = normalizedBySource.get(source);
  if (source === "x-design") {
    return sourceManifest(
      source,
      {
        source: "Local X design intake",
        discovered_count: rows.length,
        checked_at: "2026-08-25",
        completeness: "complete",
        blockers: [],
      },
      rows.length,
      sourceMeta[source],
    );
  }
  return sourceManifest(
    source,
    rawManifests.get(source) ?? {},
    rows.length,
    sourceMeta[source],
  );
});

const manifest = {
  schema: "impeccable-design-catalog/v1",
  checked_at: "2026-08-25",
  generation: {
    raw_snapshot_date: "2026-08-25",
    raw_snapshot_bundled: false,
    item_files: sourceOrder.map((source) => `items/${source}.jsonl`),
    generated_by: "scripts/build-catalog.mjs",
    protected_media_copied: false,
  },
  source_count: sources.length,
  item_count: [...normalizedBySource.values()].reduce((sum, rows) => sum + rows.length, 0),
  contract_count: readJson(path.join(catalogDir, "contracts.json")).contracts.length,
  sources,
};
writeJson(path.join(catalogDir, "manifest.json"), manifest);

console.log(
  `built ${manifest.item_count} catalog items from ${manifest.source_count} sources in ${itemsDir}`,
);
for (const source of sources) {
  console.log(
    `${source.id}: discovered=${source.discovered_count} cataloged=${source.cataloged_count} completeness=${source.completeness}`,
  );
}
