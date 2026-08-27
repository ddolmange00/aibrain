#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(scriptDir, "..");
const catalogPath = path.join(
  skillDir,
  "reference",
  "encyclopedia",
  "specimens.md",
);

const requiredFields = [
  "분류",
  "원천",
  "검증",
  "구조",
  "상태·행동",
  "시각 문법",
  "차용할 것",
  "복제하지 말 것",
];

const catalog = fs.readFileSync(catalogPath, "utf8");
const headings = [...catalog.matchAll(/^### `([A-Z0-9-]+)`[^\n]*$/gm)];
const errors = [];
const ids = new Set();

if (headings.length === 0) errors.push("표본 heading을 찾지 못했습니다.");

for (const [index, heading] of headings.entries()) {
  const id = heading[1];
  const bodyStart = heading.index + heading[0].length;
  const nextHeadingStart = headings[index + 1]?.index ?? catalog.length;
  const candidateBody = catalog.slice(bodyStart, nextHeadingStart);
  const nextSectionOffset = candidateBody.indexOf("\n## ");
  const body =
    nextSectionOffset >= 0
      ? candidateBody.slice(0, nextSectionOffset)
      : candidateBody;

  if (ids.has(id)) errors.push(`중복 ID: ${id}`);
  ids.add(id);

  for (const field of requiredFields) {
    if (!body.includes(`- **${field}**:`)) {
      errors.push(`${id}: 필수 필드 누락 — ${field}`);
    }
  }

  const sourceLine = body
    .split("\n")
    .find((line) => line.startsWith("- **원천**:"));
  if (!sourceLine || !/https:\/\//.test(sourceLine)) {
    errors.push(`${id}: HTTPS 원천 링크가 없습니다.`);
  }
}

const routingFiles = [
  "SKILL.md",
  path.join("reference", "encyclopedia.md"),
  path.join("reference", "shape.md"),
  path.join("reference", "craft.md"),
  path.join("reference", "polish.md"),
];

for (const relativePath of routingFiles) {
  const content = fs.readFileSync(path.join(skillDir, relativePath), "utf8");
  if (!content.includes("specimens.md")) {
    errors.push(`${relativePath}: specimens.md 라우팅이 없습니다.`);
  }
  if (!content.includes("catalog.md")) {
    errors.push(`${relativePath}: catalog.md 라우팅이 없습니다.`);
  }
  if (relativePath === path.join("reference", "polish.md")) {
    if (!content.includes("catalog.mjs latest")) {
      errors.push(`${relativePath}: catalog latest 실행 라우팅이 없습니다.`);
    }
    if (!content.includes("catalog.mjs search")) {
      errors.push(`${relativePath}: catalog search 실행 라우팅이 없습니다.`);
    }
  }
}

const skill = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
if (!skill.includes("catalog.mjs latest")) {
  errors.push("SKILL.md: catalog latest probe 라우팅이 없습니다.");
}
if (!skill.includes("catalog.mjs search")) {
  errors.push("SKILL.md: catalog search 라우팅이 없습니다.");
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`specimens OK: ${headings.length} unique IDs, required fields and routes present`);
