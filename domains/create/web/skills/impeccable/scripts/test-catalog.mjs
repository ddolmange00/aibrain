#!/usr/bin/env node

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const catalogScript = path.join(scriptDir, "catalog.mjs");
const latestPath = path.join(
  scriptDir,
  "..",
  "reference",
  "encyclopedia",
  "catalog",
  "latest.json",
);

function run(args) {
  return execFileSync(process.execPath, [catalogScript, ...args], {
    encoding: "utf8",
    windowsHide: true,
  });
}

run(["validate"]);

const cases = [
  {
    query: "editorial travel landing responsive",
    expected: ["CT-VISUAL-BRAND-NARRATIVE", "CT-RESPONSIVE-COMPOSITION"],
    requiredAny: [
      "60fps:flighty-delay-intel-landing",
      "60fps:cred-travel-story-swipes",
    ],
  },
  {
    query: "booking date range mobile",
    expected: ["CT-INPUT-PICKER-RANGE"],
    requiredAny: ["inspora:1-30", "uxsnaps:32b78779-4732-46f1-83ac-8d2a005bec09"],
    forbidden: [
      "designspells:upon-entering-your-date-of-birth-tinder-celebrates-your-birthday-if-it-was",
      "60fps:canopi-add-stickers-to-date",
    ],
  },
  {
    query: "AI agent dashboard permission loading",
    expected: ["CT-AI-WORK-STATUS", "CT-AI-TRUST-CONTROL", "CT-DATA-DASHBOARD"],
  },
  {
    query: "creative canvas editor selection",
    expected: ["CT-TOOL-WORKSPACE"],
    requiredAny: ["inspora:9-8", "uxsnaps:66e388f4-6e9c-44a3-8a62-8ae20da9213d"],
  },
  {
    query: "checkout trial consent error",
    expected: [
      "CT-COMMERCE-TRIAL-PAYWALL",
      "CT-TRUST-CONSENT-PERMISSION",
      "CT-STATUS-EMPTY-ERROR",
    ],
  },
];

for (const testCase of cases) {
  const results = JSON.parse(
    run(["search", "--query", testCase.query, "--limit", "5", "--json"]),
  );
  assert.equal(results.length, 5, `${testCase.query}: expected five results`);
  assert.ok(
    new Set(results.map((result) => result.source)).size >= 3,
    `${testCase.query}: expected at least three sources in top five`,
  );
  assert.ok(
    results.every(
      (result) =>
        result.score > 0 &&
        result.matched_terms.length > 0 &&
        result.url.startsWith("https://") &&
        result.contract_refs.length > 0 &&
        !result.contract_refs.includes("CT-FALLBACK-REVIEW"),
    ),
    `${testCase.query}: invalid result contract or URL`,
  );
  assert.ok(
    testCase.expected.every((contract) =>
      results.some((result) => result.contract_refs.includes(contract)),
    ),
    `${testCase.query}: expected contract coverage ${testCase.expected.join(", ")}`,
  );
  if (testCase.requiredAny) {
    assert.ok(
      testCase.requiredAny.some((id) => results.some((result) => result.id === id)),
      `${testCase.query}: expected one of ${testCase.requiredAny.join(", ")}`,
    );
  }
  if (testCase.forbidden) {
    assert.ok(
      testCase.forbidden.every((id) => !results.some((result) => result.id === id)),
      `${testCase.query}: decorative or off-task result entered top five`,
    );
  }
  assert.ok(
    results.every((result) => !result.archived),
    `${testCase.query}: archived result leaked into default search`,
  );

  const extended = JSON.parse(
    run(["search", "--query", testCase.query, "--limit", "10", "--json"]),
  );
  assert.deepEqual(
    extended.slice(0, 5).map((result) => result.id),
    results.map((result) => result.id),
    `${testCase.query}: ranking must remain prefix-stable across limits`,
  );
}

const latest = JSON.parse(fs.readFileSync(latestPath, "utf8"));
assert.equal(latest.live_check_required, true);
assert.ok(latest.sources.length >= 5);
assert.ok(
  latest.sources.some((source) => source.blocker),
  "latest probes must demonstrate blocked-source disclosure",
);
assert.ok(
  latest.live_check_contract.minimum.includes("two task-relevant registered sources"),
  "latest contract must require cross-source live checks",
);
const latestResult = JSON.parse(
  run(["latest", "--query", "creative canvas editor selection", "--limit", "5", "--json"]),
);
assert.ok(
  latestResult.probes.filter((source) => source.group === "registered-reference").length >= 2,
  "latest must select at least two registered reference sources",
);
assert.ok(
  latestResult.probes.some((source) => source.group === "registered-implementation"),
  "latest must select an implementation/standards source",
);
assert.ok(latestResult.blockers.length >= 3, "latest JSON must disclose all known blockers");
const latestHuman = run(["latest", "--query", "booking mobile", "--limit", "5"]);
assert.match(latestHuman, /latest check unavailable/);
assert.match(latestHuman, /registered-reference/);
assert.match(latestHuman, /registered-implementation/);

console.log(
  `catalog forward tests OK: ${cases.length} scenarios, diverse top-five results, contract coverage, live-check gate`,
);
