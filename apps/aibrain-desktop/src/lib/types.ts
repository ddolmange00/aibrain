export type DocumentSummary = {
  path: string
  title: string
  domain: string
  kind: string
  modifiedAt: string
}

export type DashboardStats = {
  root: string
  totalDocuments: number
  totalChunks: number
  todayCount: number
  inboxCount: number
  queueCount: number
  domainCounts: [string, number][]
  recent: DocumentSummary[]
  llmReady: boolean
  embeddingReady: boolean
  indexedAt?: string
  indexStale: boolean
}

export type InboxItem = {
  path: string
  title: string
  source: string
  author: string
  sourceUrl: string
  category: string
  confidence?: number
  capturedAt: string
  status: string
}

export type RefreshResult = {
  stats: DashboardStats
  aiSearchUpdated: boolean
  message: string
}

export type FolderSummary = {
  path: string
  name: string
  parentPath?: string
  directDocuments: DocumentSummary[]
  totalDocumentCount: number
  childFolderCount: number
}

export type SearchResult = {
  id: number
  path: string
  title: string
  heading: string
  snippet: string
  score: number
  domain: string
  kind: string
}

export type AnswerResponse = {
  answer: string
  sources: SearchResult[]
  model: string
}

export type QueueItem = {
  id: number
  sourceKind: string
  value: string
  status: string
  createdAt: string
}
