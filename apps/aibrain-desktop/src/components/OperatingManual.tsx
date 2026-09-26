import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AlertTriangle, BookOpen, ChevronDown, Link2, LoaderCircle, Plug, ScrollText, Wrench,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"
import type { DocumentSummary } from "@/lib/types"

/* ------------------------------------------------------------------ shared */

export function formatMoment(value: string | null | undefined, fallback = "기록 없음") {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "잘못된 시간"
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(date)
}

export function byteLength(text: string) {
  return new TextEncoder().encode(text).length
}

export function formatBytes(bytes: number) {
  return `${bytes.toLocaleString("ko-KR")}B`
}

export function OpsHeading({ icon, kicker, title, badge }: {
  icon: ReactNode
  kicker: string
  title: string
  badge?: ReactNode
}) {
  return (
    <div className="team-room-section-heading">
      <div>{icon}<span>{kicker}</span><h2>{title}</h2></div>
      {badge}
    </div>
  )
}

export function OpsNote({ tone = "info", title, children }: { tone?: "info" | "warn"; title: string; children?: ReactNode }) {
  return (
    <div className={tone === "warn" ? "team-room-boundary team-room-untrusted" : "team-room-boundary"}>
      {tone === "warn" ? <AlertTriangle aria-hidden="true" /> : <ScrollText aria-hidden="true" />}
      <div><strong>{title}</strong>{children && <span>{children}</span>}</div>
    </div>
  )
}

export function OpsLoading({ children }: { children: string }) {
  return <div className="map-loading" role="status"><LoaderCircle className="animate-spin" aria-hidden="true" />{children}</div>
}

export function OpsFailure({ title, detail, onRetry }: { title: string; detail: string; onRetry?: () => void }) {
  return (
    <div className="ops-failure" role="alert">
      <AlertTriangle aria-hidden="true" />
      <div><strong>{title}</strong><span>{detail}</span></div>
      {onRetry && <button type="button" onClick={onRetry}>다시 읽기</button>}
    </div>
  )
}

function OpenSourceButton({ path, onOpen, label = "본문" }: { path: string; onOpen: (path: string) => void; label?: string }) {
  return (
    <button type="button" className="canonical-ref ops-open" onClick={() => onOpen(path)} title={path}>
      <BookOpen aria-hidden="true" /><span>{label}</span><Link2 aria-hidden="true" />
    </button>
  )
}

function SizeGauge({ bytes, limit, tone = "" }: { bytes: number; limit: number; tone?: "" | "near" | "over" }) {
  const ratio = limit > 0 ? Math.min(1, bytes / limit) : 0
  return (
    <div className={tone ? `ops-gauge ${tone}` : "ops-gauge"} aria-hidden="true">
      <div className="ops-gauge-track"><div className="ops-gauge-fill" style={{ width: `${Math.max(2, Math.round(ratio * 100))}%` }} /></div>
    </div>
  )
}

/* ------------------------------------------------------- shared document index */

let documentIndexPromise: Promise<Map<string, DocumentSummary>> | null = null

export function resetDocumentIndex() {
  documentIndexPromise = null
}

/** aibrain 스캔 보고서의 Markdown 문서 색인 — 최종 수정 시각·제목의 유일한 읽기 경로. */
export function documentIndex(): Promise<Map<string, DocumentSummary>> {
  if (!documentIndexPromise) {
    documentIndexPromise = api.map()
      .then((folders) => new Map(folders.flatMap((folder) => folder.directDocuments).map((document) => [document.path, document])))
      .catch((reason) => { documentIndexPromise = null; throw reason })
  }
  return documentIndexPromise
}

/* ------------------------------------------------------------ 전역 지침 (1) */

export type InstructionTarget = { path: string; role: string; capKey: string; detail: string }

export const INSTRUCTION_TARGETS: InstructionTarget[] = [
  { path: "main/instructions/PRINCIPLES.md", role: "공통 원칙 정본", capKey: "이 파일", detail: "공통 작업 방식·모델 선택·검수 금지사항" },
  { path: "main/instructions/CODEX.md", role: "Codex 배포 안내", capKey: "CODEX.md", detail: "별도 규칙이 아닌 공통 정본의 배포 안내" },
  { path: "main/agents/AGENTS.md", role: "역할 연결 안내", capKey: "main/agents/AGENTS.md", detail: "전문 관점과 권한을 연결하는 참조 문서" },
]

export type SizeCaps = { caps: Record<string, number>; issue: string }

/** PRINCIPLES.md §7-3 "크기 상한" 줄에서 정본별 바이트 상한을 읽는다. 앱이 수치를 자체 보유하지 않는다. */
export function parseSizeCaps(principles: string): SizeCaps {
  const line = principles.split(/\r?\n/).find((value) => value.includes("크기 상한"))
  if (!line) return { caps: {}, issue: "PRINCIPLES.md에서 '크기 상한' 줄(§7-3)을 찾지 못해 상한을 표시할 수 없습니다" }
  const caps: Record<string, number> = {}
  for (const segment of line.split("·")) {
    if (segment.includes("프로젝트")) continue
    const match = /≤\s*([\d.]+)\s*KB/.exec(segment)
    if (!match) continue
    const bytes = Math.round(Number(match[1]) * 1024)
    if (!Number.isFinite(bytes) || bytes <= 0) continue
    for (const key of ["이 파일", "main/agents/AGENTS.md", "CODEX.md"]) {
      if (segment.includes(key) && caps[key] === undefined) { caps[key] = bytes; break }
    }
  }
  const missing = INSTRUCTION_TARGETS.filter((target) => caps[target.capKey] === undefined)
  return {
    caps,
    issue: missing.length === 0 ? "" : `§7-3에서 상한을 읽지 못한 정본: ${missing.map((target) => target.path).join(" · ")}`,
  }
}

export type InstructionRow = InstructionTarget & {
  title: string | null
  modifiedAt: string | null
  bytes: number | null
  capBytes: number | null
  error: string
}

export function InstructionsView({ rows, capIssue, indexIssue, onOpen, onRetry }: {
  rows: InstructionRow[]
  capIssue: string
  indexIssue: string
  onOpen: (path: string) => void
  onRetry: () => void
}) {
  return (
    <div className="ops-panel">
      <OpsHeading
        icon={<ScrollText aria-hidden="true" />}
        kicker="GLOBAL INSTRUCTIONS"
        title="공통 원칙과 연결부"
        badge={<Badge variant="outline">공통 정본 · PRINCIPLES.md</Badge>}
      />
      <OpsNote title="원본과 실제 적용 상태를 구분합니다">
        앱이 읽은 정본 파일의 정보입니다. 현재 세션 로딩과 외부 배포본의 일치는 이 화면에서 실측하지 않습니다.
      </OpsNote>
      {capIssue && <OpsFailure title="상한 파싱 실패" detail={capIssue} onRetry={onRetry} />}
      {indexIssue && <OpsFailure title="최종 수정 시각을 읽지 못했습니다" detail={indexIssue} onRetry={onRetry} />}
      <table className="ops-table ops-instruction-table">
        <thead>
          <tr>
            <th scope="col">정본</th>
            <th scope="col">역할</th>
            <th scope="col">파일 크기</th>
            <th scope="col">최종 수정</th>
            <th scope="col" className="ops-col-action">원문</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const percent = row.bytes !== null && row.capBytes ? Math.round((row.bytes / row.capBytes) * 100) : null
            const over = percent !== null && percent > 100
            const near = percent !== null && percent >= 90 && percent <= 100
            return (
              <tr key={row.path}>
                <th scope="row">
                  <strong>{row.title ?? row.path.split("/").pop()}</strong>
                  <code>{row.path}</code>
                </th>
                <td><Badge variant="outline">{row.role}</Badge><span className="ops-subtle">{row.detail}</span></td>
                <td>
                  {row.error ? <span className="ops-missing">{row.error}</span>
                    : row.bytes === null ? <span className="ops-missing">크기 미확인</span>
                      : row.capBytes === null ? <span className="ops-missing">{formatBytes(row.bytes)}</span>
                        : <>
                          <SizeGauge bytes={row.bytes} limit={row.capBytes} tone={over ? "over" : near ? "near" : ""} />
                          <span className={over ? "ops-size ops-size-over" : near ? "ops-size ops-size-near" : "ops-size"}>
                            {formatBytes(row.bytes)} / {formatBytes(row.capBytes)} · {percent}%{over ? " · 상한 초과" : near ? " · 상한 근접" : ""}
                          </span>
                        </>}
                </td>
                <td>{row.modifiedAt ? formatMoment(row.modifiedAt) : <span className="ops-missing">색인에서 확인 못함</span>}</td>
                <td className="ops-col-action"><OpenSourceButton path={row.path} onOpen={onOpen} label="열기" /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function InstructionsPanel({ onOpen }: { onOpen: (path: string) => void }) {
  const [rows, setRows] = useState<InstructionRow[] | null>(null)
  const [capIssue, setCapIssue] = useState("")
  const [indexIssue, setIndexIssue] = useState("")
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const generation = useRef(0)

  useEffect(() => {
    const request = ++generation.current
    setRows(null); setError(""); setCapIssue(""); setIndexIssue("")
    const bodies = Promise.all(INSTRUCTION_TARGETS.map(async (target) => {
      try { return { target, body: await api.readSource(target.path), error: "" } }
      catch (reason) { return { target, body: "", error: `${target.path} — ${String(reason)}` } }
    }))
    const index = documentIndex().then((value) => ({ value, issue: "" })).catch((reason) => ({ value: null, issue: String(reason) }))
    Promise.all([bodies, index]).then(([loaded, indexed]) => {
      if (generation.current !== request) return
      const principles = loaded.find((item) => item.target.capKey === "이 파일")
      const parsed = principles && !principles.error
        ? (principles.body.includes("크기 상한") ? parseSizeCaps(principles.body) : { caps: {}, issue: "" })
        : { caps: {}, issue: "PRINCIPLES.md를 읽지 못해 §7-3 상한을 확인할 수 없습니다" }
      setCapIssue(parsed.issue)
      setIndexIssue(indexed.issue ? `aibrain 문서 색인을 읽지 못했습니다: ${indexed.issue}` : "")
      setRows(loaded.map(({ target, body, error: readError }) => ({
        ...target,
        title: indexed.value?.get(target.path)?.title ?? null,
        modifiedAt: indexed.value?.get(target.path)?.modifiedAt ?? null,
        bytes: readError ? null : byteLength(body),
        capBytes: parsed.caps[target.capKey] ?? null,
        error: readError,
      })))
    }).catch((reason) => { if (generation.current === request) setError(String(reason)) })
    return () => { generation.current += 1 }
  }, [attempt])

  const retry = () => { resetDocumentIndex(); setAttempt((value) => value + 1) }
  if (error) return <OpsFailure title="전역 지침을 읽지 못했습니다" detail={error} onRetry={retry} />
  if (!rows) return <OpsLoading>전역 지침 정본을 읽는 중입니다</OpsLoading>
  return <InstructionsView rows={rows} capIssue={capIssue} indexIssue={indexIssue} onOpen={onOpen} onRetry={retry} />
}

/* ------------------------------------------------------------ 스킬 데크 (2) */

export const SKILL_DEPLOYMENT_REF = "main/skills/README.md"

export type SkillCard = {
  name: string
  path: string
  title: string
  description: string
  completion: string
  bytes: number
  referenceCount: number
  modifiedAt: string | null
  issues: string[]
}

function stripScalar(value: string) {
  const trimmed = value.trim().replace(/^[>|][-+]?\s*/, "")
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1).trim()
  }
  return trimmed
}

/** SKILL.md 루트 파일에서 frontmatter(name·description)·H1·"완료 정의" 블록을 읽는다. */
export function parseSkillDocument(body: string): { name: string; title: string; description: string; completion: string; issues: string[] } {
  const issues: string[] = []
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(body.replace(/^﻿/, ""))
  const fields: Record<string, string> = {}
  if (!frontmatter) issues.push("frontmatter(--- 블록)를 찾지 못했습니다")
  else {
    let key = ""
    for (const line of frontmatter[1].split(/\r?\n/)) {
      const start = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
      if (start) { key = start[1]; fields[key] = start[2]; continue }
      if (key && line.trim()) fields[key] = `${fields[key]} ${line.trim()}`
    }
  }
  const name = stripScalar(fields.name ?? "")
  const description = stripScalar(fields.description ?? "")
  if (!name) issues.push("frontmatter에 name이 없습니다")
  if (!description) issues.push("frontmatter에 description(발동 트리거)이 없습니다")

  const withoutFrontmatter = frontmatter ? body.slice(body.indexOf(frontmatter[0]) + frontmatter[0].length) : body
  const heading = /^#\s+(.+)$/m.exec(withoutFrontmatter)
  const title = heading ? heading[1].trim() : ""

  const lines = withoutFrontmatter.split(/\r?\n/)
  const start = lines.findIndex((line) => line.includes("완료 정의"))
  let completion = ""
  if (start < 0) issues.push("'완료 정의' 줄이 없습니다")
  else {
    const collected = [lines[start]]
    for (let cursor = start + 1; cursor < lines.length; cursor += 1) {
      const line = lines[cursor]
      if (!line.trim().startsWith(">") || !line.replace(/^>\s?/, "").trim()) break
      collected.push(line)
    }
    completion = collected
      .map((line) => line.replace(/^>\s?/, ""))
      .join(" ")
      .replace(/\*\*완료 정의\*\*\s*[:：]?\s*/, "")
      .replace(/\s+/g, " ")
      .trim()
  }
  return { name, title, description, completion, issues }
}

export function SkillDeckView({ skills, indexIssue, readIssues, onOpen, onRetry }: {
  skills: SkillCard[]
  indexIssue: string
  readIssues: string[]
  onOpen: (path: string) => void
  onRetry: () => void
}) {
  const [open, setOpen] = useState<string | null>(null)
  const largest = skills.reduce((value, skill) => Math.max(value, skill.bytes), 1)
  return (
    <div className="ops-panel">
      <OpsHeading
        icon={<Wrench aria-hidden="true" />}
        kicker="SKILL DECK"
        title={`스킬 데크 ${skills.length}종`}
        badge={<Badge variant="outline">main/skills/*/SKILL.md</Badge>}
      />
      <OpsNote title="전역 배포 상태는 이 앱이 검증하지 않습니다">
        앱은 aibrain 루트 안만 읽습니다. `~/.claude/skills/` junction 실물은 범위 밖이라 확인할 수 없고, 배포 계약의 정본은 {SKILL_DEPLOYMENT_REF}입니다.
      </OpsNote>
      {indexIssue && <OpsFailure title="스킬 목록을 문서 색인에서 읽지 못했습니다" detail={indexIssue} onRetry={onRetry} />}
      {readIssues.length > 0 && <OpsFailure title={`SKILL.md ${readIssues.length}건을 읽지 못했습니다`} detail={readIssues.join(" · ")} onRetry={onRetry} />}
      {skills.length === 0 && !indexIssue
        ? <div className="team-room-empty"><BookOpen aria-hidden="true" /><p>main/skills/&lt;이름&gt;/SKILL.md 형태의 스킬이 색인에 없습니다. _vendor는 색인에서 제외됩니다.</p></div>
        : <ul className="ops-list ops-skill-list">
          {skills.map((skill) => {
            const expanded = open === skill.name
            return (
              <li key={skill.path} className={expanded ? "ops-row expanded" : "ops-row"}>
                <div className="ops-skill-grid">
                  <button
                    type="button"
                    className="ops-disclosure"
                    aria-expanded={expanded}
                    aria-controls={`skill-detail-${skill.name}`}
                    onClick={() => setOpen(expanded ? null : skill.name)}
                  >
                    <ChevronDown aria-hidden="true" />
                    <span className="ops-skill-head">
                      <strong>/{skill.name}</strong>
                      <em>{skill.title || "제목 없음"}</em>
                    </span>
                    <span className="ops-skill-trigger">{skill.description || "발동 트리거가 기록되지 않았습니다"}</span>
                  </button>
                  <div className="ops-skill-size">
                    <SizeGauge bytes={skill.bytes} limit={largest} />
                    <span className="ops-size">{formatBytes(skill.bytes)}</span>
                  </div>
                  <div className="ops-skill-refs">
                    {skill.referenceCount > 0
                      ? <Badge variant="outline">references {skill.referenceCount}</Badge>
                      : <span className="ops-subtle">루트 1파일</span>}
                  </div>
                  <div className="ops-skill-date">{skill.modifiedAt ? formatMoment(skill.modifiedAt) : <span className="ops-missing">색인에서 확인 못함</span>}</div>
                  <div className="ops-col-action"><OpenSourceButton path={skill.path} onOpen={onOpen} label="열기" /></div>
                </div>
                {expanded && (
                  <div className="ops-skill-detail" id={`skill-detail-${skill.name}`}>
                    <dl>
                      <div><dt>완료 정의</dt><dd>{skill.completion || <span className="ops-missing">SKILL.md에 '완료 정의' 줄이 없습니다</span>}</dd></div>
                      <div><dt>발동 트리거</dt><dd>{skill.description || <span className="ops-missing">frontmatter description 없음</span>}</dd></div>
                      <div><dt>정본 경로</dt><dd><code>{skill.path}</code> · references/ 안 Markdown {skill.referenceCount}개</dd></div>
                    </dl>
                    {skill.issues.length > 0 && <div className="ops-issue-list"><strong>형식 결함</strong>{skill.issues.map((issue) => <span key={issue}>{issue}</span>)}</div>}
                  </div>
                )}
              </li>
            )
          })}
        </ul>}
    </div>
  )
}

export function SkillDeckPanel({ onOpen }: { onOpen: (path: string) => void }) {
  const [skills, setSkills] = useState<SkillCard[] | null>(null)
  const [indexIssue, setIndexIssue] = useState("")
  const [readIssues, setReadIssues] = useState<string[]>([])
  const [attempt, setAttempt] = useState(0)
  const generation = useRef(0)

  useEffect(() => {
    const request = ++generation.current
    setSkills(null); setIndexIssue(""); setReadIssues([])
    documentIndex().then(async (index) => {
      const paths = [...index.keys()].filter((path) => /^main\/skills\/[^/]+\/SKILL\.md$/.test(path)).sort()
      const failures: string[] = []
      const cards = await Promise.all(paths.map(async (path): Promise<SkillCard> => {
        const folder = path.slice(0, path.lastIndexOf("/"))
        const referenceCount = [...index.keys()].filter((candidate) => candidate.startsWith(`${folder}/references/`)).length
        const fallbackName = folder.split("/").pop() ?? path
        try {
          const body = await api.readSource(path)
          const parsed = parseSkillDocument(body)
          return {
            name: parsed.name || fallbackName,
            path,
            title: parsed.title,
            description: parsed.description,
            completion: parsed.completion,
            bytes: byteLength(body),
            referenceCount,
            modifiedAt: index.get(path)?.modifiedAt ?? null,
            issues: parsed.issues,
          }
        } catch (reason) {
          failures.push(`${path} — ${String(reason)}`)
          return {
            name: fallbackName, path, title: "", description: "", completion: "",
            bytes: 0, referenceCount, modifiedAt: index.get(path)?.modifiedAt ?? null,
            issues: [`SKILL.md를 읽지 못했습니다: ${String(reason)}`],
          }
        }
      }))
      if (generation.current !== request) return
      setReadIssues(failures)
      setSkills(cards)
    }).catch((reason) => {
      if (generation.current !== request) return
      setIndexIssue(String(reason)); setSkills([])
    })
    return () => { generation.current += 1 }
  }, [attempt])

  const retry = () => { resetDocumentIndex(); setAttempt((value) => value + 1) }
  if (!skills) return <OpsLoading>스킬 데크를 읽는 중입니다</OpsLoading>
  return <SkillDeckView skills={skills} indexIssue={indexIssue} readIssues={readIssues} onOpen={onOpen} onRetry={retry} />
}

/* ----------------------------------------------------------------- MCP (3) */

export const MCP_SOURCE_PATH = "main/installed.yaml"

export type McpEntry = { name: string; via: string; move: string; note: string; status: string }
export type McpGroup = { id: string; label: string; comment: string; entries: McpEntry[] }
export type McpCatalog = { groups: McpGroup[]; issue: string; unknownLines: number }

const MCP_GROUP_LABEL: Record<string, string> = {
  in_use: "실사용으로 기록됨",
  standby: "대기 — 해당 작업에서만",
  project_ready: "프로젝트 배선 대기",
  unused_candidates: "연결 해제 후보",
}

function parseFlowMapping(inner: string): McpEntry {
  const fields: Record<string, string> = {}
  let key = ""
  let buffer = ""
  let inKey = true
  let quote = ""
  for (const character of inner) {
    if (quote) { if (character === quote) quote = ""; else buffer += character; continue }
    if (character === '"' || character === "'") { quote = character; continue }
    if (inKey && character === ":") { key = buffer.trim(); buffer = ""; inKey = false; continue }
    if (!inKey && character === ",") { if (key) fields[key] = buffer.trim(); buffer = ""; key = ""; inKey = true; continue }
    buffer += character
  }
  if (!inKey && key) fields[key] = buffer.trim()
  return { name: fields.name ?? "", via: fields.via ?? "", move: fields.move ?? "", note: fields.note ?? "", status: fields.status ?? "" }
}

/** main/installed.yaml 최상위 `mcp:` 절만 읽는다. 다른 절을 해석하지 않는다. */
export function parseMcpCatalog(yaml: string): McpCatalog {
  const lines = yaml.split(/\r?\n/)
  const start = lines.findIndex((line) => /^mcp:\s*(#.*)?$/.test(line))
  if (start < 0) return { groups: [], issue: `${MCP_SOURCE_PATH}에서 최상위 \`mcp:\` 절을 찾지 못했습니다`, unknownLines: 0 }
  const groups: McpGroup[] = []
  let current: McpGroup | null = null
  let unknownLines = 0
  for (let cursor = start + 1; cursor < lines.length; cursor += 1) {
    const line = lines[cursor]
    if (!line.trim()) continue
    if (/^[A-Za-z_]/.test(line)) break
    if (/^#/.test(line)) continue
    const group = /^\s{2}([A-Za-z_][A-Za-z0-9_]*):\s*(?:#\s*(.*))?$/.exec(line)
    if (group) {
      current = { id: group[1], label: MCP_GROUP_LABEL[group[1]] ?? group[1], comment: (group[2] ?? "").trim(), entries: [] }
      groups.push(current)
      continue
    }
    const item = /^\s*-\s*\{(.*)\}\s*$/.exec(line)
    if (item && current) {
      const entry = parseFlowMapping(item[1])
      if (entry.name) current.entries.push(entry)
      else unknownLines += 1
      continue
    }
    unknownLines += 1
  }
  return {
    groups,
    issue: groups.length === 0 ? `${MCP_SOURCE_PATH}의 \`mcp:\` 절에서 상태 그룹을 하나도 읽지 못했습니다` : "",
    unknownLines,
  }
}

export function McpView({ catalog, onOpen, onRetry }: { catalog: McpCatalog; onOpen: (path: string) => void; onRetry: () => void }) {
  const total = catalog.groups.reduce((count, group) => count + group.entries.length, 0)
  return (
    <div className="ops-panel">
      <OpsHeading
        icon={<Plug aria-hidden="true" />}
        kicker="MCP SERVERS"
        title={`연결 도구 기록 ${total}개`}
        badge={<Badge variant="outline">{MCP_SOURCE_PATH} · mcp 절</Badge>}
      />
      <OpsNote title="실시간 연결 상태가 아닌 등록 문서입니다">
        {MCP_SOURCE_PATH}의 저장된 분류를 표시합니다. 현재 연결·실행·사용량은 별도 실측이 필요합니다.
      </OpsNote>
      {catalog.issue && <OpsFailure title="MCP 목록을 읽지 못했습니다" detail={catalog.issue} onRetry={onRetry} />}
      {catalog.unknownLines > 0 && <OpsFailure title={`해석하지 못한 줄 ${catalog.unknownLines}개`} detail={`${MCP_SOURCE_PATH}의 mcp 절에 앱이 아는 형식(- {name: …})이 아닌 줄이 있습니다. 화면에서 빠졌습니다.`} />}
      {catalog.groups.map((group) => (
        <section key={group.id} className="ops-mcp-group">
          <div className="ops-mcp-group-head">
            <h3>{group.label}</h3>
            <Badge variant="outline">{group.entries.length}</Badge>
            <code>{group.id}</code>
            {group.comment && <span>{group.comment}</span>}
          </div>
          {group.entries.length === 0
            ? <p className="ops-missing ops-mcp-empty">이 상태로 기록된 서버가 없습니다</p>
            : <ul className="ops-list ops-mcp-list">
              {group.entries.map((entry) => (
                <li key={`${group.id}-${entry.name}`} className="ops-row">
                  <div className="ops-mcp-row">
                    <strong>{entry.name}</strong>
                    <div className="ops-mcp-tags">
                      {entry.move ? <Badge variant="outline">무브 {entry.move}</Badge> : <Badge className="source-offline">무브 매핑 없음</Badge>}
                      {entry.via && <Badge variant="outline">경유 {entry.via}</Badge>}
                      {entry.status && <Badge variant="outline">기록: {entry.status}</Badge>}
                    </div>
                    <p>{entry.note || <span className="ops-missing">비고가 기록되지 않았습니다</span>}</p>
                  </div>
                </li>
              ))}
            </ul>}
        </section>
      ))}
      <div className="ops-panel-foot"><OpenSourceButton path={MCP_SOURCE_PATH} onOpen={onOpen} label={`${MCP_SOURCE_PATH} 원문 열기`} /></div>
    </div>
  )
}

export function McpPanel({ onOpen }: { onOpen: (path: string) => void }) {
  const [catalog, setCatalog] = useState<McpCatalog | null>(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const generation = useRef(0)

  useEffect(() => {
    const request = ++generation.current
    setCatalog(null); setError("")
    api.readSource(MCP_SOURCE_PATH)
      .then((body) => { if (generation.current === request) setCatalog(parseMcpCatalog(body)) })
      .catch((reason) => { if (generation.current === request) setError(String(reason)) })
    return () => { generation.current += 1 }
  }, [attempt])

  const retry = () => setAttempt((value) => value + 1)
  if (error) return <OpsFailure title={`${MCP_SOURCE_PATH}를 읽지 못했습니다`} detail={error} onRetry={retry} />
  if (!catalog) return <OpsLoading>MCP 목록을 읽는 중입니다</OpsLoading>
  return <McpView catalog={catalog} onOpen={onOpen} onRetry={retry} />
}
