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

export type TeamIntelligenceSource = {
  kind: "agent-os-export" | "manual-baseline" | "unavailable"
  label: string
  snapshotPath: string
  trustStatus: "baseline-only" | "untrusted-export" | "signed-untrusted" | "trusted-baseline" | "stale-receipt" | "unavailable"
  exportId: string | null
  exportSequence: number | null
  keyId: string | null
  instanceId: string | null
  epoch: number | null
  includedThroughEventSequence: number | null
  policyVersion: string | null
}

export type TeamCoverage = {
  validated: number
  total: number
}

export type TeamKnowledge = {
  id: string
  teamId: string
  title: string
  summary: string
  status: string
  capabilityIds: string[]
  projectIds: string[]
  evidenceIds: string[]
  producerActor: string
  reviewerActor: string | null
  reviewerIndependent: boolean
  verifiedAt: string | null
  revalidateAfter: string | null
  observedOutcome: string | null
  recurrencePrevented: boolean
  evidenceValidated: boolean
  revalidationDue: boolean
  validationIssues: string[]
}

export type TeamSummary = {
  id: string
  name: string
  purpose: string
  capabilities: string[]
  knowledgeCount: number
  candidateCount: number
  verifiedCount: number
  appliedCount: number
  revalidationDueCount: number
  rejectedCount: number
  crossProjectAdoptionCount: number
  recurrencePreventedCount: number
  lastVerifiedAt: string | null
  latestLearning: TeamKnowledge | null
  coverage: TeamCoverage
}

export type TeamEvidence = {
  id: string
  knowledgeId: string
  kind: string
  uri: string
  sha256: string | null
  capturedAt: string
}

export type TeamReviewQueueItem = {
  id: string
  knowledgeId: string
  reason: string
  priority: string
}

export type TeamIntelligenceResponse = {
  schemaVersion: string
  generatedAt: string | null
  build: {
    appVersion: string
    commit: string
  }
  source: TeamIntelligenceSource
  teams: TeamSummary[]
  knowledge: TeamKnowledge[]
  evidence: TeamEvidence[]
  reviewQueue: TeamReviewQueueItem[]
  warnings: string[]
}

export type TeamRoleSlot = {
  id: string
  title: string
  responsibility: string
  assignmentStatus: "unassigned" | "assigned"
  providerPolicy: string
  instructions: string[]
  instructionRefs: string[]
}

export type TeamResourceLink = {
  id: string
  teamIds: string[]
  kind: "guide" | "method" | "tool" | "source" | "playbook" | "dataset" | "design-catalog" | "reference"
  title: string
  summary: string
  status: "baseline" | "candidate" | "validated" | "superseded" | "retired"
  canonicalRef: string
  tags: string[]
}

export type TeamRoomResponse = {
  schemaVersion: "aibrain-team-room/v1"
  teamId: string
  sourcePath: string
  principles: string[]
  roleSlots: TeamRoleSlot[]
  resources: TeamResourceLink[]
  validationIssues: string[]
}

export type TeamArchiveNode = {
  id: string
  parentId: string | null
  label: string
  description: string
  itemCount: number
  localReadyCount: number
  metadataOnlyCount: number
}

export type TeamArchiveProfile = {
  teamId: string
  title: string
  description: string
  defaultNode: string
  nodes: TeamArchiveNode[]
}

export type TeamArchiveResponse = {
  schemaVersion: "aibrain-team-archive/v1"
  sourcePath: string
  revision: string
  profile: TeamArchiveProfile
}

export type TeamArchiveItem = {
  id: string
  title: string
  summary: string
  itemKind: string
  source: string
  status: string
  canonicalRef: string | null
  localMediaUrl: string | null
  mediaKind: string
  rightsStatus: string
  downloadStatus: string
  classification: string
  reviewStatus: string
  tags: string[]
}

export type TeamArchivePage = {
  teamId: string
  nodeId: string
  revision: string
  items: TeamArchiveItem[]
  nextCursor: string | null
  localAssetCount: number
  totalCount: number
}
