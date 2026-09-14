import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, BookOpen, ChevronDown, Link2, UsersRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { OpsFailure, OpsHeading, OpsLoading, OpsNote } from "@/components/OperatingManual"
import { api } from "@/lib/api"
import type { TeamRoomResponse, TeamSummary } from "@/lib/types"

export const ROLE_LINKS_PATH = "main/teams/role-links.v1.json"
export const RESOURCE_LINKS_PATH = "main/teams/resource-links.v1.jsonl"

const providerLabel: Record<string, string> = {
  "cloud-required": "클라우드 필수", "local-preferred": "로컬 우선",
  "independent-cloud": "독립 클라우드", "independent-local": "독립 로컬",
  "independent-dynamic": "독립 동적 배치", dynamic: "난이도별 동적 배치",
}

export type RosterEntry = {
  team: TeamSummary
  room: TeamRoomResponse | null
  error: string
}

export function TeamRosterView({ entries, onOpenTeam, onOpenDocument }: {
  entries: RosterEntry[]
  onOpenTeam: (teamId: string) => void
  onOpenDocument: (path: string) => void
}) {
  const [open, setOpen] = useState<string | null>(null)
  const failures = entries.filter((entry) => entry.error)
  return (
    <div className="ops-panel">
      <OpsHeading
        icon={<UsersRound aria-hidden="true" />}
        kicker="TEAM ROSTER"
        title={`조직 편성표 ${entries.length}팀`}
        badge={<Badge variant="outline">{ROLE_LINKS_PATH} · {RESOURCE_LINKS_PATH}</Badge>}
      />
      <OpsNote title="역할 슬롯은 계약이고 배정이 아닙니다">
        슬롯은 팀을 부를 때 채워야 할 자리입니다. 미배정 수를 채워진 것처럼 세지 않습니다.
      </OpsNote>
      {failures.map((entry) => (
        <OpsFailure key={entry.team.id} title={`${entry.team.name} 편성을 읽지 못했습니다`} detail={entry.error} />
      ))}
      <table className="ops-table ops-roster-table">
        <thead>
          <tr>
            <th scope="col">팀</th>
            <th scope="col">팀 지침</th>
            <th scope="col">역할 슬롯</th>
            <th scope="col">장비(스킬·자료)</th>
            <th scope="col">정합성</th>
            <th scope="col" className="ops-col-action">팀 룸</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const expanded = open === entry.team.id
            const room = entry.room
            const unassigned = room?.roleSlots.filter((slot) => slot.assignmentStatus !== "assigned").length ?? 0
            const validated = room?.resources.filter((resource) => resource.status === "validated").length ?? 0
            return [
              <tr key={entry.team.id} className={expanded ? "ops-roster-row expanded" : "ops-roster-row"}>
                <th scope="row">
                  <button
                    type="button"
                    className="ops-disclosure ops-roster-disclosure"
                    aria-expanded={expanded}
                    aria-controls={`roster-detail-${entry.team.id}`}
                    onClick={() => setOpen(expanded ? null : entry.team.id)}
                  >
                    <ChevronDown aria-hidden="true" />
                    <span><strong>{entry.team.name}</strong><code>{entry.team.id}</code></span>
                  </button>
                </th>
                <td>{room ? `${room.principles.length}줄` : <span className="ops-missing">읽지 못함</span>}</td>
                <td>{room
                  ? <>{room.roleSlots.length}개{unassigned > 0 && <span className="ops-subtle">미배정 {unassigned}</span>}</>
                  : <span className="ops-missing">읽지 못함</span>}</td>
                <td>{room
                  ? <>{room.resources.length}건{validated > 0 && <span className="ops-subtle">검증 {validated}</span>}</>
                  : <span className="ops-missing">읽지 못함</span>}</td>
                <td>{!room ? <span className="ops-missing">—</span>
                  : room.validationIssues.length === 0
                    ? <Badge className="source-live">이상 없음</Badge>
                    : <Badge variant="destructive">{room.validationIssues.length}건</Badge>}</td>
                <td className="ops-col-action">
                  <button type="button" className="canonical-ref ops-open" onClick={() => onOpenTeam(entry.team.id)}>
                    <span>열기</span><ArrowUpRight aria-hidden="true" />
                  </button>
                </td>
              </tr>,
              expanded && room ? (
                <tr key={`${entry.team.id}-detail`} className="ops-roster-detail-row">
                  <td colSpan={6}>
                    <div className="ops-roster-detail" id={`roster-detail-${entry.team.id}`}>
                      <section>
                        <h4>팀 지침</h4>
                        <ol className="ops-principle-list">{room.principles.map((principle) => <li key={principle}>{principle}</li>)}</ol>
                      </section>
                      <section>
                        <h4>역할 슬롯 · 책임 · 지침 정본</h4>
                        <ul className="ops-slot-list">
                          {room.roleSlots.map((slot) => (
                            <li key={slot.id}>
                              <div className="ops-slot-head">
                                <strong>{slot.title}</strong>
                                <code>{slot.id}</code>
                                <Badge className="role-unassigned">{slot.assignmentStatus === "assigned" ? "배정됨" : "미배정 슬롯"}</Badge>
                                <Badge variant="outline">{providerLabel[slot.providerPolicy] ?? slot.providerPolicy}</Badge>
                              </div>
                              <p>{slot.responsibility}</p>
                              <ul className="ops-slot-instructions">{slot.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul>
                              <div className="ops-slot-refs">
                                {slot.instructionRefs.length === 0
                                  ? <span className="ops-missing">연결된 지침 정본이 없습니다</span>
                                  : slot.instructionRefs.map((reference) => (
                                    <button key={reference} type="button" className="canonical-ref ops-open" onClick={() => onOpenDocument(reference)}>
                                      <BookOpen aria-hidden="true" /><span>{reference}</span><Link2 aria-hidden="true" />
                                    </button>
                                  ))}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </section>
                      <section>
                        <h4>장비 — 목적과 상태</h4>
                        {room.resources.length === 0
                          ? <p className="ops-missing">이 팀에 연결된 스킬·자료 정본이 없습니다</p>
                          : <ul className="ops-equipment-list">
                            {room.resources.map((resource) => (
                              <li key={resource.id}>
                                <div className="ops-equipment-head">
                                  <strong>{resource.title}</strong>
                                  <Badge variant="outline">{resource.kind}</Badge>
                                  <Badge className={`resource-${resource.status}`}>{resource.status}</Badge>
                                </div>
                                <p>{resource.summary}</p>
                                <button type="button" className="canonical-ref ops-open" onClick={() => onOpenDocument(resource.canonicalRef)}>
                                  <BookOpen aria-hidden="true" /><span>{resource.canonicalRef}</span><Link2 aria-hidden="true" />
                                </button>
                              </li>
                            ))}
                          </ul>}
                      </section>
                      {room.validationIssues.length > 0 && (
                        <div className="ops-issue-list">
                          <strong>편성 정합성 결함</strong>
                          {room.validationIssues.map((issue) => <span key={issue}>{issue}</span>)}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : null,
            ]
          })}
        </tbody>
      </table>
    </div>
  )
}

export function TeamRoster({ teams, onOpenTeam, onOpenDocument }: {
  teams: TeamSummary[]
  onOpenTeam: (teamId: string) => void
  onOpenDocument: (path: string) => void
}) {
  const [entries, setEntries] = useState<RosterEntry[] | null>(null)
  const generation = useRef(0)

  useEffect(() => {
    const request = ++generation.current
    setEntries(null)
    Promise.all(teams.map(async (team): Promise<RosterEntry> => {
      try {
        const room = await api.teamRoom(team.id)
        if (room.teamId !== team.id) return { team, room: null, error: `요청한 팀(${team.id})과 다른 팀(${room.teamId}) 편성이 돌아왔습니다` }
        return { team, room, error: "" }
      } catch (reason) {
        return { team, room: null, error: String(reason) }
      }
    })).then((loaded) => { if (generation.current === request) setEntries(loaded) })
    return () => { generation.current += 1 }
  }, [teams])

  if (!entries) return <OpsLoading>팀 편성을 읽는 중입니다</OpsLoading>
  return <TeamRosterView entries={entries} onOpenTeam={onOpenTeam} onOpenDocument={onOpenDocument} />
}
