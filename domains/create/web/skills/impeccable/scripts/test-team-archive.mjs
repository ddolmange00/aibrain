import assert from "node:assert/strict"
import { classify } from "./build-team-archive.mjs"

assert(classify({title:"Trading dashboard with candlestick chart"}).includes("dashboard"))
assert(classify({title:"Trading dashboard with candlestick chart"}).includes("trading-chart"))
assert(classify({title:"Calendar date range picker"}).includes("calendar"))
assert(classify({title:"Calendar date range picker"}).includes("date-picker"))
assert(classify({title:"Calendar date range picker"}).includes("widgets"))
assert.deepEqual(classify({title:"Unclassified reference"}),["all"])

const adaptToContext = classify({
  title: "Adapt to content and context",
  categories: ["Understanding and influencing decisions"],
  contract_refs: ["CT-CONTENT-COLLECTION", "CT-TRUST-CONSENT-PERMISSION"],
})
assert.deepEqual(adaptToContext, ["all"], "contract names must not create auth/recovery memberships")

const taskSuggestions = classify({
  title: "Offer task-level suggestions",
  categories: ["Understanding and influencing decisions"],
  contract_refs: ["CT-TRUST-CONSENT-PERMISSION", "CT-FEEDBACK-RESULT"],
})
assert.deepEqual(taskSuggestions, ["all"], "generic contract aliases must not classify ambiguous references")

assert.deepEqual(classify({ title: "Show system status explanation" }), ["all"], "status is not a KPI")
assert(!classify({ title: "Edit notification permissions" }).includes("onboarding-auth"), "generic permissions are not authentication")
assert(!classify({ title: "Consent preference history" }).includes("recovery"), "consent is not account recovery")
assert(classify({ title: "Login form with multi-factor authentication" }).includes("onboarding-auth"))
assert(classify({ title: "Forgot password and account recovery" }).includes("recovery"))
assert(classify({ title: "Newly collected item" }).every((id) => id !== "recent"), "recent must not exist without a timestamp contract")

console.log("team archive classifier tests: 14 passed")
