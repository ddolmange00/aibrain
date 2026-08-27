#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const catalogDir = path.join(
  scriptDir,
  "..",
  "reference",
  "encyclopedia",
  "catalog",
);
const itemsDir = path.join(catalogDir, "items");
const paths = {
  contracts: path.join(catalogDir, "contracts.json"),
  manifest: path.join(catalogDir, "manifest.json"),
  latest: path.join(catalogDir, "latest.json"),
  trends: path.join(catalogDir, "trends.json"),
};

function readJson(filePath) {
  const text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(text);
}

function readJsonl(filePath) {
  return fs
    .readFileSync(filePath, "utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`${filePath}:${index + 1}: ${error.message}`);
      }
    });
}

function itemFiles() {
  if (!fs.existsSync(itemsDir)) return [];
  return fs
    .readdirSync(itemsDir)
    .filter((name) => name.endsWith(".jsonl"))
    .sort()
    .map((name) => path.join(itemsDir, name));
}

function loadItems() {
  return itemFiles().flatMap(readJsonl);
}

function parseArgs(argv) {
  const [command = "help", ...rest] = argv;
  const options = { _: [] };
  for (let index = 0; index < rest.length; index += 1) {
    const part = rest[index];
    if (!part.startsWith("--")) {
      options._.push(part);
      continue;
    }
    const key = part.slice(2);
    const next = rest[index + 1];
    if (next && !next.startsWith("--")) {
      options[key] = next;
      index += 1;
    } else {
      options[key] = true;
    }
  }
  return { command, options };
}

function terms(value) {
  return String(value ?? "")
    .toLocaleLowerCase("en-US")
    .normalize("NFKD")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((term) => term.length > 1);
}

function scoreItem(item, queryTerms) {
  const fields = {
    id: terms(item.id),
    title: terms(item.title),
    tags: terms([...(item.tags ?? []), ...(item.categories ?? [])].join(" ")),
    description: terms(
      [item.description, item.anatomy, item.summary, item.pattern, item.rule].join(
        " ",
      ),
    ),
    source: terms(item.source),
  };
  const weights = {
    id: 7,
    title: 7,
    tags: 5,
    description: 2,
    source: 1,
  };
  let score = 0;
  const directMatches = new Set();
  for (const queryTerm of queryTerms) {
    for (const [field, fieldTerms] of Object.entries(fields)) {
      if (fieldTerms.includes(queryTerm)) {
        score += weights[field];
        directMatches.add(queryTerm);
      }
      else if (fieldTerms.some((candidate) => candidate.startsWith(queryTerm))) {
        score += Math.max(1, weights[field] - 2);
        directMatches.add(queryTerm);
      }
    }
  }
  const contractAliases = {
    "CT-TOOL-WORKSPACE": ["creative", "canvas", "editor", "workspace", "builder", "design"],
    "CT-DATA-DASHBOARD": ["dashboard", "admin", "monitor", "operations", "kpi", "analytics"],
    "CT-DATA-EXPLORER": ["chart", "graph", "map", "data", "explorer", "timeline"],
    "CT-INPUT-PICKER-RANGE": ["booking", "date", "range", "calendar", "time", "slider"],
    "CT-AI-WORK-STATUS": ["ai", "agent", "loading", "progress", "thinking", "generating"],
    "CT-AI-TRUST-CONTROL": ["ai", "agent", "permission", "trust", "confidence", "provenance"],
    "CT-COMMERCE-TRIAL-PAYWALL": ["checkout", "trial", "paywall", "pricing", "billing", "subscription"],
    "CT-TRUST-CONSENT-PERMISSION": ["consent", "permission", "privacy", "trust", "scope", "revoke"],
    "CT-VISUAL-BRAND-NARRATIVE": ["editorial", "landing", "brand", "travel", "marketing", "hero"],
    "CT-RESPONSIVE-COMPOSITION": ["responsive", "mobile", "tablet", "desktop", "adaptive", "zoom"],
    "CT-STATUS-EMPTY-ERROR": ["empty", "error", "offline", "failed", "failure", "recovery", "no-results"],
    "CT-INPUT-FIELD-FORM": ["input", "field", "form", "validation", "signup", "search"],
    "CT-NAV-SELECTION": ["selection", "selected", "tabs", "switcher", "navigation"],
  };
  const contractMatches = new Set();
  for (const reference of item.contract_refs ?? []) {
    const aliases = contractAliases[reference] ?? [];
    const matches = queryTerms.filter((queryTerm) =>
      aliases.some((alias) => alias.startsWith(queryTerm) || queryTerm.startsWith(alias)),
    );
    if (matches.length > 0) {
      score += 6 + Math.min(12, (matches.length - 1) * 6);
      for (const match of matches) contractMatches.add(match);
    }
  }
  score += directMatches.size * 5;
  if (directMatches.size > 1) score += (directMatches.size - 1) * 6;
  if (directMatches.size === queryTerms.length && queryTerms.length > 1) score += 8;
  const genericModifiers = new Set([
    "mobile",
    "responsive",
    "desktop",
    "tablet",
    "date",
    "range",
    "loading",
    "error",
    "selection",
    "state",
    "animation",
    "motion",
    "interface",
  ]);
  const anchors = queryTerms.filter((term) => !genericModifiers.has(term));
  if (anchors.length > 0) {
    const directAnchors = anchors.filter((term) => directMatches.has(term));
    score += directAnchors.length * 10;
    if (directAnchors.length === 0) {
      score -= directMatches.size === 0 ? 32 : 20;
    }
  }
  if (
    /(?:phosphor-)?icons?(?:-|:|$)/i.test(`${item.source_id} ${item.title}`) &&
    !queryTerms.some((term) => ["icon", "icons", "glyph", "symbol"].includes(term))
  ) {
    score -= 12;
  }
  if (
    item.source === "ui-ux-pro-max" &&
    !queryTerms.some((term) =>
      [
        "style",
        "font",
        "typography",
        "color",
        "palette",
        "motion",
        "stack",
        "framework",
        "chart",
        "icon",
        "landing",
        "product",
      ].includes(term),
    )
  ) {
    score -= 8;
  }
  if (item.evidence_tier === "visual-reviewed") score += 12;
  if (item.evidence_tier === "source-code") score += 3;
  if (item.evidence_tier === "primary-page+media-linked") score += 4;
  return {
    score,
    matchedTerms: [...new Set([...directMatches, ...contractMatches])],
    directMatchTerms: [...directMatches],
    contractMatchTerms: [...contractMatches].filter(
      (term) => !directMatches.has(term),
    ),
    directMatches: directMatches.size,
  };
}

function diversify(scored, limit) {
  const selected = [];
  const selectedIds = new Set();
  const sourceCounts = new Map();
  const coveredTerms = new Set();
  const availableSources = new Set(scored.map(({ item }) => item.source)).size;
  const targetSources = Math.min(3, availableSources, limit);

  while (selected.length < limit && selectedIds.size < scored.length) {
    const requireNewSource = sourceCounts.size < targetSources;
    let pool = scored.filter((candidate) => {
      const sourceUse = sourceCounts.get(candidate.item.source) ?? 0;
      return (
        !selectedIds.has(candidate.item.id) &&
        sourceUse < 2 &&
        (!requireNewSource || sourceUse === 0)
      );
    });
    if (pool.length === 0) {
      pool = scored.filter((candidate) => !selectedIds.has(candidate.item.id));
    }
    const candidate = pool
      .map((entry) => {
        const newTerms = (entry.matchedTerms ?? []).filter(
          (term) => !coveredTerms.has(term),
        ).length;
        const sourceUse = sourceCounts.get(entry.item.source) ?? 0;
        return {
          entry,
          selectionScore:
            entry.score +
            newTerms * 30 +
            (sourceUse === 0 ? 8 : 0) -
            sourceUse * 10,
        };
      })
      .sort(
        (a, b) =>
          b.selectionScore - a.selectionScore || b.entry.score - a.entry.score,
      )[0]?.entry;
    if (!candidate) break;
    selected.push(candidate);
    selectedIds.add(candidate.item.id);
    sourceCounts.set(
      candidate.item.source,
      (sourceCounts.get(candidate.item.source) ?? 0) + 1,
    );
    for (const term of candidate.matchedTerms ?? []) coveredTerms.add(term);
  }
  return selected
    .slice(0, limit)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.item.position ?? Number.MAX_SAFE_INTEGER) -
          (b.item.position ?? Number.MAX_SAFE_INTEGER),
    );
}

function search(options) {
  const query = options.query ?? options._.join(" ");
  if (!query) throw new Error("search requires --query \"…\"");
  const limit = Math.max(1, Math.min(50, Number(options.limit ?? 8)));
  const queryTerms = terms(query);
  const source = options.source?.toLocaleLowerCase("en-US");
  const contract = options.contract?.toLocaleUpperCase();
  const scored = loadItems()
    .filter((item) => !source || item.source.toLocaleLowerCase("en-US") === source)
    .filter((item) => options["include-archived"] || !item.archived)
    .filter(
      (item) => !contract || (item.contract_refs ?? []).includes(contract),
    )
    .map((item) => ({ item, ...scoreItem(item, queryTerms) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.item.position ?? Number.MAX_SAFE_INTEGER) -
          (b.item.position ?? Number.MAX_SAFE_INTEGER),
    );
  const results = diversify(scored, limit);
  if (options.json) {
    console.log(
      JSON.stringify(
        results.map(({
          item,
          score,
          matchedTerms,
          directMatchTerms,
          contractMatchTerms,
        }) => ({
          score,
          matched_terms: matchedTerms,
          direct_matched_terms: directMatchTerms,
          inferred_contract_terms: contractMatchTerms,
          ...item,
        })),
        null,
        2,
      ),
    );
    return;
  }
  console.log(`# catalog search: ${query}`);
  if (results.length === 0) {
    console.log("No matching catalog entries.");
    return;
  }
  for (const {
    item,
    score,
    directMatchTerms,
    contractMatchTerms,
  } of results) {
    console.log(
      `- ${item.id} | ${item.source} | score ${score} | ${item.title}\n` +
        `  ${item.url}\n` +
        `  evidence=${item.evidence_tier}; direct=${directMatchTerms.join(", ") || "none"}; inferred=${contractMatchTerms.join(", ") || "none"}; contracts=${item.contract_refs.join(", ")}`,
    );
  }
}

function stats(options) {
  const manifest = readJson(paths.manifest);
  const items = loadItems();
  const bySource = Object.fromEntries(
    manifest.sources.map((source) => [
      source.id,
      items.filter((item) => item.source === source.id).length,
    ]),
  );
  const byEvidence = {};
  const byContract = {};
  for (const item of items) {
    byEvidence[item.evidence_tier] = (byEvidence[item.evidence_tier] ?? 0) + 1;
    for (const contract of item.contract_refs) {
      byContract[contract] = (byContract[contract] ?? 0) + 1;
    }
  }
  const output = {
    checked_at: manifest.checked_at,
    item_count: items.length,
    source_count: manifest.sources.length,
    by_source: bySource,
    by_evidence: Object.fromEntries(
      Object.entries(byEvidence).sort((a, b) => b[1] - a[1]),
    ),
    by_contract: Object.fromEntries(
      Object.entries(byContract).sort((a, b) => b[1] - a[1]),
    ),
  };
  if (options.json) console.log(JSON.stringify(output, null, 2));
  else {
    console.log(
      `catalog: ${output.item_count} items / ${output.source_count} sources / checked ${output.checked_at}`,
    );
    console.log("sources:");
    for (const [source, count] of Object.entries(bySource)) {
      console.log(`  ${source}: ${count}`);
    }
    console.log("evidence:");
    for (const [tier, count] of Object.entries(output.by_evidence)) {
      console.log(`  ${tier}: ${count}`);
    }
    console.log(`contracts used: ${Object.keys(byContract).length}`);
  }
}

function latest(options) {
  const latestData = readJson(paths.latest);
  const checkedAt = new Date(`${latestData.checked_at}T00:00:00Z`);
  const ageDays = Math.floor((Date.now() - checkedAt.getTime()) / 86_400_000);
  const stale = ageDays > latestData.max_age_days;
  const queryTerms = terms(options.query ?? options._.join(" "));
  const ranked = latestData.sources
    .map((source) => {
      const haystack = terms(
        [source.id, source.role, ...(source.keywords ?? [])].join(" "),
      );
      const relevance = queryTerms.reduce(
        (sum, term) =>
          sum + (haystack.some((candidate) => candidate.startsWith(term)) ? 1 : 0),
        0,
      );
      return { ...source, relevance };
    })
    .sort((a, b) => b.relevance - a.relevance || a.priority - b.priority);
  const limit = Math.max(3, Number(options.limit ?? 5));
  const selected = [];
  const selectedIds = new Set();
  const take = (candidates, count) => {
    for (const candidate of candidates) {
      if (selected.length >= limit || count <= 0) break;
      if (selectedIds.has(candidate.id)) continue;
      selected.push(candidate);
      selectedIds.add(candidate.id);
      count -= 1;
    }
  };
  take(ranked.filter((source) => source.group === "registered-reference"), 2);
  take(ranked.filter((source) => source.group === "registered-implementation"), 1);
  take(ranked, limit - selected.length);
  const probes = selected.sort(
    (a, b) => b.relevance - a.relevance || a.priority - b.priority,
  );
  const blockers = latestData.sources
    .filter((source) => source.blocker)
    .map((source) => ({
      id: source.id,
      check_url: source.check_url,
      blocker: source.blocker,
      fallback: source.latest,
    }));
  const output = {
    checked_at: latestData.checked_at,
    age_days: ageDays,
    max_age_days: latestData.max_age_days,
    stale,
    live_check_required: latestData.live_check_required,
    selection_contract: "two registered-reference sources plus one registered-implementation source, then relevance-ranked fill",
    probes,
    blockers,
  };
  if (options.json) console.log(JSON.stringify(output, null, 2));
  else {
    console.log(
      `latest catalog check: ${latestData.checked_at} (${ageDays}d old; ` +
        `${stale ? "STALE" : "within retention window"})`,
    );
    console.log(
      `live check: ${latestData.live_check_required ? "required for new/redesign/trend-sensitive work when network is available" : "optional"}`,
    );
    for (const probe of output.probes) {
      console.log(
        `- ${probe.id} [${probe.group}; relevance=${probe.relevance}]: ${probe.check_url}\n` +
          `  method=${probe.method}; latest=${probe.latest?.title ?? "unverified"}`,
      );
      if (probe.blocker) {
        console.log(`  status=latest check unavailable; blocker=${probe.blocker}`);
      }
    }
    if (output.blockers.length > 0) {
      console.log("blocked/stale probes (must be disclosed even when outside the result limit):");
      for (const blocked of output.blockers) {
        console.log(
          `- ${blocked.id}: latest check unavailable; blocker=${blocked.blocker}; ` +
            `fallback=${blocked.fallback?.title ?? "none"}`,
        );
      }
    }
  }
  if (stale) process.exitCode = 2;
}

function validateContract(contract, errors) {
  const scalar = [
    "id",
    "kind",
    "use_when",
    "avoid_when",
    "topology",
    "borrow",
    "do_not_copy",
  ];
  const arrays = [
    "anatomy",
    "proportions",
    "tokens",
    "states",
    "motion",
    "responsive",
    "accessibility",
    "implementation",
    "evidence_sources",
  ];
  for (const key of scalar) {
    if (typeof contract[key] !== "string" || !contract[key].trim()) {
      errors.push(`${contract.id ?? "<contract>"}: missing ${key}`);
    }
  }
  for (const key of arrays) {
    if (!Array.isArray(contract[key]) || contract[key].length === 0) {
      errors.push(`${contract.id ?? "<contract>"}: missing ${key}[]`);
    }
  }
}

function validate() {
  const errors = [];
  for (const filePath of Object.values(paths)) {
    if (!fs.existsSync(filePath)) errors.push(`missing ${filePath}`);
  }
  if (errors.length) throw new Error(errors.join("\n"));
  const manifest = readJson(paths.manifest);
  const contractData = readJson(paths.contracts);
  const latestData = readJson(paths.latest);
  const trendData = readJson(paths.trends);
  const items = loadItems();

  if (manifest.schema !== "impeccable-design-catalog/v1") {
    errors.push("manifest schema must be impeccable-design-catalog/v1");
  }
  if (manifest.sources.length !== 11) {
    errors.push(`expected 11 sources, got ${manifest.sources.length}`);
  }

  const contractIds = new Set();
  for (const contract of contractData.contracts) {
    validateContract(contract, errors);
    if (contractIds.has(contract.id)) errors.push(`duplicate contract ${contract.id}`);
    contractIds.add(contract.id);
  }

  const itemIds = new Set();
  const sourceCounts = new Map();
  const allowedEvidence = new Set([
    "visual-reviewed",
    "source-code",
    "primary-page+media-linked",
    "primary-page",
    "repository-metadata",
    "search-index",
    "local-capture",
  ]);
  let fallbackCount = 0;
  for (const item of items) {
    if (!item.id || itemIds.has(item.id)) errors.push(`duplicate/missing item id ${item.id}`);
    itemIds.add(item.id);
    if (!item.source || !item.source_id) errors.push(`${item.id}: missing source/source_id`);
    if (!item.title?.trim()) errors.push(`${item.id}: missing title`);
    if (!/^https:\/\//.test(item.url ?? "")) errors.push(`${item.id}: invalid URL`);
    if (!Array.isArray(item.categories) || !Array.isArray(item.tags)) {
      errors.push(`${item.id}: categories/tags must be arrays`);
    }
    if (!allowedEvidence.has(item.evidence_tier)) {
      errors.push(`${item.id}: unknown evidence_tier ${item.evidence_tier}`);
    }
    if (!Array.isArray(item.contract_refs) || item.contract_refs.length === 0) {
      errors.push(`${item.id}: missing contract_refs`);
    } else {
      for (const reference of item.contract_refs) {
        if (!contractIds.has(reference)) errors.push(`${item.id}: unknown contract ${reference}`);
        if (reference === "CT-FALLBACK-REVIEW") fallbackCount += 1;
      }
    }
    if (
      item.contract_match_basis?.method !== "weighted-structured-signals/v2" ||
      !Array.isArray(item.contract_match_basis?.matches) ||
      item.contract_match_basis.matches.length !== item.contract_refs.length
    ) {
      errors.push(`${item.id}: missing or inconsistent weighted classification evidence`);
    }
    sourceCounts.set(item.source, (sourceCounts.get(item.source) ?? 0) + 1);
  }

  const itemById = new Map(items.map((item) => [item.id, item]));
  const classificationCases = [
    {
      id: "projects-by-if:opt-out-to-remove-consent",
      required: ["CT-TRUST-CONSENT-PERMISSION"],
      forbidden: ["CT-AI-WORK-STATUS", "CT-INPUT-PICKER-RANGE", "CT-STATUS-PROGRESS"],
    },
    {
      id: "abtest:how-your-free-trial-works",
      required: ["CT-COMMERCE-TRIAL-PAYWALL"],
      forbidden: ["CT-AI-TRUST-CONTROL"],
    },
    {
      id: "inspora:9-8",
      required: ["CT-TOOL-WORKSPACE"],
      forbidden: [],
    },
    {
      id: "abtest:customized-landing-page-for-paid-traffic",
      required: ["CT-VISUAL-BRAND-NARRATIVE"],
      forbidden: ["CT-MATERIAL-TACTILE"],
    },
  ];
  for (const testCase of classificationCases) {
    const item = itemById.get(testCase.id);
    if (!item) {
      errors.push(`classification fixture missing: ${testCase.id}`);
      continue;
    }
    for (const reference of testCase.required) {
      if (!item.contract_refs.includes(reference)) {
        errors.push(`${testCase.id}: required semantic contract missing ${reference}`);
      }
    }
    for (const reference of testCase.forbidden) {
      if (item.contract_refs.includes(reference)) {
        errors.push(`${testCase.id}: incidental-prose contract leaked ${reference}`);
      }
    }
  }

  for (const source of manifest.sources) {
    const actual = sourceCounts.get(source.id) ?? 0;
    if (actual !== source.cataloged_count) {
      errors.push(`${source.id}: manifest ${source.cataloged_count} != catalog ${actual}`);
    }
    if (
      source.completeness === "complete" &&
      source.discovered_count !== source.cataloged_count
    ) {
      errors.push(
        `${source.id}: complete but discovered ${source.discovered_count} != cataloged ${source.cataloged_count}`,
      );
    }
    if (
      ["partial", "blocked"].includes(source.completeness) &&
      (!source.blockers?.length || !source.resume_condition)
    ) {
      errors.push(`${source.id}: incomplete source needs blockers[] and resume_condition`);
    }
  }

  for (const trend of trendData.trends) {
    if (!trend.id || !trend.title || !trend.status) {
      errors.push(`trend missing id/title/status: ${JSON.stringify(trend)}`);
    }
    if (!Array.isArray(trend.source_ids) || trend.source_ids.length === 0) {
      errors.push(`${trend.id}: missing source_ids`);
    }
    if (
      trend.status === "durable" &&
      new Set(trend.source_ids).size < 3
    ) {
      errors.push(`${trend.id}: durable trend needs >=3 sources`);
    }
    if (!trend.use_when || !trend.better_move || !trend.evidence) {
      errors.push(`${trend.id}: missing use_when/better_move/evidence`);
    }
  }

  if (!latestData.live_check_required || latestData.sources.length < 5) {
    errors.push("latest.json must require live checks and list at least five probes");
  }
  const latestGroups = new Set(latestData.sources.map((source) => source.group));
  for (const required of ["registered-reference", "registered-implementation", "external-radar"]) {
    if (!latestGroups.has(required)) errors.push(`latest.json missing ${required} probe group`);
  }
  for (const source of latestData.sources) {
    if (typeof source.registered !== "boolean") {
      errors.push(`latest source ${source.id}: registered must be boolean`);
    }
  }
  if (fallbackCount > 0) {
    errors.push(`${fallbackCount} items still use CT-FALLBACK-REVIEW`);
  }

  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(
    `catalog OK: ${items.length} items / ${manifest.sources.length} sources / ` +
      `${contractIds.size} contracts / ${trendData.trends.length} trends / 0 fallback`,
  );
}

function help() {
  console.log(`Usage:
  node scripts/catalog.mjs validate
  node scripts/catalog.mjs stats [--json]
  node scripts/catalog.mjs search --query "AI dashboard loading" [--limit 8] [--source 60fps] [--contract CT-AI-WORK-STATUS] [--json]
  node scripts/catalog.mjs latest [--query "booking mobile"] [--limit 5] [--json]

Exit codes: 0 success/current, 1 validation or usage error, 2 catalog freshness window exceeded.`);
}

const { command, options } = parseArgs(process.argv.slice(2));
try {
  if (command === "validate") validate();
  else if (command === "stats") stats(options);
  else if (command === "search") search(options);
  else if (command === "latest" || command === "freshness") latest(options);
  else help();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
