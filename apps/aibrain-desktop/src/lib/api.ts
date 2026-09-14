import { invoke } from "@tauri-apps/api/core"
import type { AnswerResponse, DashboardStats, FolderSummary, InboxItem, OperationsArchiveResponse, OperationsOverviewResponse, OperationsWorkDetailResponse, QueueItem, RefreshResult, SearchResponse, TeamArchiveItem, TeamArchivePage, TeamArchiveResponse, TeamIntelligenceResponse, TeamRoomResponse, TeamVisualSearchResponse } from "./types"

export const api = {
  dashboard: () => invoke<DashboardStats>("dashboard"),
  refreshAll: () => invoke<RefreshResult>("refresh_all"),
  search: (query: string, limit = 12) => invoke<SearchResponse>("search_knowledge", { query, limit }),
  map: () => invoke<FolderSummary[]>("knowledge_map"),
  readSource: (path: string) => invoke<string>("read_source", { path }),
  ask: (question: string) => invoke<AnswerResponse>("ask_aibrain", { question }),
  queue: () => invoke<QueueItem[]>("list_queue"),
  inbox: () => invoke<InboxItem[]>("list_inbox"),
  enqueue: (sourceKind: string, value: string) => invoke<QueueItem[]>("enqueue_source", { sourceKind, value }),
  teamIntelligence: () => invoke<TeamIntelligenceResponse>("team_intelligence"),
  teamRoom: (teamId: string) => invoke<TeamRoomResponse>("team_room", { teamId }),
  searchTeamVisuals: (teamId: string, query: string, limit = 20, cursor?: string) => invoke<TeamVisualSearchResponse>("search_team_visuals", { teamId, query, limit, cursor }),
  teamArchive: (teamId: string) => invoke<TeamArchiveResponse>("team_archive", { teamId }),
  browseTeamArchive: (teamId: string, nodeId: string, limit = 24, cursor?: string) => invoke<TeamArchivePage>("browse_team_archive", { teamId, nodeId, limit, cursor }),
  teamArchiveItem: (teamId: string, nodeId: string, itemId: string) => invoke<TeamArchiveItem>("team_archive_item", { teamId, nodeId, itemId }),
  operationsOverview: () => invoke<OperationsOverviewResponse>("agent_os_operations_overview"),
  workDetail: (workId: string) => invoke<OperationsWorkDetailResponse>("agent_os_work_detail", { workId }),
  operationsArchiveItems: (teamId: string, nodeId?: string) => invoke<OperationsArchiveResponse>("agent_os_archive_items", { teamId, nodeId: nodeId ?? null }),
  launchFrontendAtlas: () => invoke<string>("launch_frontend_atlas"),
}
