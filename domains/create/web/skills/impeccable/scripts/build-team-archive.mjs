import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const rules = new Map([
  ["dashboard", /\b(?:dashboard|analytics|monitoring|trading|admin|data[ -]?explorer)\b/i],
  ["homepage", /\b(?:homepage|home[ -]?page|website)\b/i], ["landing", /\b(?:landing|marketing)[ -]?page\b/i],
  ["mobile", /\b(?:mobile|ios|android)\b/i], ["desktop", /\bdesktop\b/i], ["editor", /\b(?:editor|workspace|canvas)\b/i],
  ["commerce", /\b(?:commerce|pricing|checkout|product[ -]?page)\b/i], ["sidebar", /\b(?:sidebar|navigation|tabs)\b/i],
  ["grid-table", /\b(?:data[ -]?grid|grid|list|table)\b/i], ["split-view", /\b(?:split[ -]?view|master[ -]?detail)\b/i], ["kanban-timeline", /\b(?:kanban|timeline|board)\b/i],
  ["calendar", /\b(?:calendar|month[ -]?view|scheduler)\b/i], ["date-picker", /\b(?:date[ -]?picker|date[ -]?range|booking)\b/i],
  ["clock", /\b(?:clock|time[ -]?picker)\b/i], ["timer", /\b(?:timer|countdown|stopwatch)\b/i],
  ["chart", /\b(?:chart|graph|line[ -]?chart|bar[ -]?chart|area[ -]?chart|pie[ -]?chart|scatter)\b/i],
  ["trading-chart", /\b(?:candlestick|order[ -]?book|heatmap)\b/i], ["kpi", /\b(?:kpi|metric|metrics|gauge|sparkline|statistic|statistics)\b/i],
  ["button", /\b(?:button|fab)\b/i], ["toggle-slider", /\b(?:toggle|switch|slider|segmented)\b/i],
  ["select-tabs", /\b(?:select|dropdown|tabs|accordion)\b/i], ["search-filter", /\b(?:search|filter)\b/i],
  ["form", /\b(?:form|input|checkbox|radio|upload)\b/i], ["card", /\bcard\b/i], ["table", /\b(?:table|data[ -]?grid)\b/i],
  ["modal", /\b(?:modal|dialog|drawer|popover|tooltip)\b/i], ["loading", /\b(?:loading|skeleton|progress|stepper)\b/i],
  ["empty-error", /\b(?:empty[ -]?state|error|offline)\b/i], ["toast-alert", /\b(?:toast|alert|notification)\b/i],
  ["page-transition", /\b(?:page|route)[ -]?transition\b/i], ["microinteraction", /\b(?:microinteraction|hover|delight)\b/i],
  ["scroll-gesture", /\b(?:scroll|gesture|drag)\b/i], ["data-motion", /\b(?:number|data|chart)[ -]?animation\b/i],
  ["onboarding-auth", /\b(?:onboarding|authentication|authorization|login|log[ -]?in|sign[ -]?(?:in|up)|mfa|multi[ -]?factor)\b/i], ["create-edit", /\b(?:create|edit)[ -]?flow\b/i],
  ["checkout-flow", /\b(?:paywall|pricing|checkout)\b/i], ["recovery", /\b(?:account[ -]?recovery|password[ -]?reset|forgot[ -]?password|recovery[ -]?codes?)\b/i],
  ["typography", /\b(?:typography|font|type[ -]?scale)\b/i], ["color-theme", /\b(?:color|palette|dark[ -]?theme)\b/i],
  ["icons", /\bicons?\b/i], ["spacing-material", /\b(?:spacing|design[ -]?grid|shape|material[ -]?design)\b/i],
  ["responsive", /\b(?:responsive|breakpoint)\b/i], ["accessibility", /\b(?:accessibility|keyboard|focus|contrast|a11y)\b/i],
])

const parents = new Map([
  ["dashboard","screens"],["homepage","screens"],["landing","screens"],["mobile","screens"],["desktop","screens"],["editor","screens"],["commerce","screens"],
  ["sidebar","layout"],["grid-table","layout"],["split-view","layout"],["kanban-timeline","layout"],
  ["calendar","date-time"],["date-picker","date-time"],["clock","date-time"],["timer","date-time"],["date-time","widgets"],
  ["chart","data-viz"],["trading-chart","data-viz"],["kpi","data-viz"],["data-viz","widgets"],
  ["button","controls"],["toggle-slider","controls"],["select-tabs","controls"],["controls","widgets"],
  ["search-filter","inputs"],["form","inputs"],["inputs","widgets"],["card","display"],["table","display"],["modal","display"],["display","widgets"],
  ["loading","feedback"],["empty-error","feedback"],["toast-alert","feedback"],["feedback","widgets"],
  ["page-transition","motion"],["microinteraction","motion"],["scroll-gesture","motion"],["data-motion","motion"],
  ["onboarding-auth","ux-flows"],["create-edit","ux-flows"],["checkout-flow","ux-flows"],["recovery","ux-flows"],
  ["typography","visual-system"],["color-theme","visual-system"],["icons","visual-system"],["spacing-material","visual-system"],
  ["responsive","platform-a11y"],["accessibility","platform-a11y"],
])

export function classify(item) {
  const concise = (value) => typeof value === "string" && value.trim().length <= 160 ? value.trim() : ""
  const text = [
    concise(item.title), concise(item.summary), concise(item.screen_type), concise(item.product),
    ...(Array.isArray(item.categories) ? item.categories.map(concise) : []),
    ...(Array.isArray(item.tags) ? item.tags.map(concise) : []),
    concise(item.pattern), concise(item.rule),
  ].filter(Boolean).join(" \n ")
  const ids = new Set(["all"])
  for (const [nodeId, pattern] of rules) if (pattern.test(text)) ids.add(nodeId)
  for (const id of [...ids]) { let parent = parents.get(id); while (parent) { ids.add(parent); parent = parents.get(parent) } }
  if (item.evidence_tier === "visual-reviewed") ids.add("reviewed")
  return [...ids].sort()
}

export async function buildMembership(repoRoot, outputFile) {
  const catalogRoot = path.join(repoRoot,"domains/create/web/skills/impeccable/reference/encyclopedia/catalog")
  const manifest = JSON.parse(await fs.readFile(path.join(catalogRoot,"manifest.json"),"utf8"))
  const lines=[]; let count=0
  for (const reference of manifest.generation.item_files) {
    if (path.isAbsolute(reference)||reference.includes("..")) throw new Error(`unsafe catalog reference: ${reference}`)
    for (const line of (await fs.readFile(path.join(catalogRoot,reference),"utf8")).split(/\r?\n/)) {
      if (!line.trim()) continue
      const item=JSON.parse(line); count+=1
      lines.push(JSON.stringify({itemId:item.id,nodeIds:classify(item),classification:"heuristic-v1",reviewStatus:item.evidence_tier==="visual-reviewed"?"catalog-reviewed":"candidate"}))
    }
  }
  if (count!==manifest.item_count) throw new Error(`catalog count mismatch: ${count} != ${manifest.item_count}`)
  await fs.writeFile(outputFile,`${lines.join("\n")}\n`,`utf8`)
  return {count}
}

if (process.argv[1] && fileURLToPath(import.meta.url)===path.resolve(process.argv[1])) {
  const repoRoot=process.cwd(); const output=path.join(repoRoot,"main/teams/archives/uiux-membership.v1.jsonl")
  console.log(JSON.stringify(await buildMembership(repoRoot,output)))
}
