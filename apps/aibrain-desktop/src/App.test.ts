import { describe, expect, it } from "vitest"
import { routeFromHash } from "./App"

describe("Team Room app routing", () => {
  it("restores the teams view and team id from a deep link", () => {
    expect(routeFromHash("#/teams/coding")).toEqual({ view: "teams", teamId: "coding" })
    expect(routeFromHash("#/teams")).toEqual({ view: "teams", teamId: "" })
  })

  it("rejects malformed team routes", () => {
    expect(routeFromHash("#team/coding")).toBeNull()
    expect(routeFromHash("#/teams/../coding")).toBeNull()
  })
})
