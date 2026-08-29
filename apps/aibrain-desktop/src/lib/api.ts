import { invoke } from "@tauri-apps/api/core"
import type { AnswerResponse, DashboardStats, FolderSummary, InboxItem, QueueItem, RefreshResult, SearchResult, TeamArchiveItem, TeamArchivePage, TeamArchiveResponse, TeamIntelligenceResponse, TeamRoomResponse } from "./types"

export const api = {
  dashboard: () => invoke<DashboardStats>("dashboard"),
  refreshAll: () => invoke<RefreshResult>("refresh_all"),
  search: (query: string, limit = 12) => invoke<SearchResult[]>("search_knowledge", { query, limit }),
  map: () => invoke<FolderSummary[]>("knowledge_map"),
  readSource: (path: string) => invoke<string>("read_source", { path }),
  ask: (question: string) => invoke<AnswerResponse>("ask_aibrain", { question }),
  queue: () => invoke<QueueItem[]>("list_queue"),
  inbox: () => invoke<InboxItem[]>("list_inbox"),
  enqueue: (sourceKind: string, value: string) => invoke<QueueItem[]>("enqueue_source", { sourceKind, value }),
  teamIntelligence: () => invoke<TeamIntelligenceResponse>("team_intelligence"),
  teamRoom: (teamId: string) => invoke<TeamRoomResponse>("team_room", { teamId }),
  teamArchive: (teamId: string) => invoke<TeamArchiveResponse>("team_archive", { teamId }),
  browseTeamArchive: (teamId: string, nodeId: string, limit = 24, cursor?: string) => invoke<TeamArchivePage>("browse_team_archive", { teamId, nodeId, limit, cursor }),
  teamArchiveItem: (teamId: string, nodeId: string, itemId: string) => invoke<TeamArchiveItem>("team_archive_item", { teamId, nodeId, itemId }),
}
