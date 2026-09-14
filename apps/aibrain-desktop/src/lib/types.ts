export type DocumentSummary = {
  path: string
  title: string
  domain: string
  kind: string
  modifiedAt: string
  trustClass: string
  lifecycleStatus: string
  ragEligible: boolean
}

export type EmbeddingIdentity = {
  provider: string
  model: string
  modelDigest: string
  dimension: number
  pipelineRevision: string
}

export type ScanIssue = {
  path: string
  stage: string
  message: string
}

export type DashboardStats = {
  root: string
  totalDocuments: number
  totalChunks: number
  trustedChunks: number
  excludedChunks: number
  todayCount: number
  inboxCount: number
  queueCount: number
  domainCounts: [string, number][]
  recent: DocumentSummary[]
  llmReady: boolean
  embeddingReady: boolean
  indexedAt: string | null
  indexStale: boolean
  indexIssueCount: number
  corpusFingerprint: string | null
  retrievalMode: "hybrid" | "hybrid-partial" | "lexical-only"
  degradedReason: string | null
  embeddingIdentity: EmbeddingIdentity | null
  ollamaReachable: boolean
  ollamaVersion: string | null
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
  retrievalMode: "hybrid" | "lexical-only"
  degradedReason: string | null
  indexIssues: ScanIssue[]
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
  trustClass: string
  lifecycleStatus: string
}

export type SearchResponse = {
  results: SearchResult[]
  retrievalMode: "hybrid" | "hybrid-partial" | "lexical-only"
  degradedReason: string | null
  embeddingIdentity: EmbeddingIdentity | null
}

export type AnswerResponse = {
  answer: string
  sources: SearchResult[]
  model: string
  retrievalMode: "hybrid" | "hybrid-partial" | "lexical-only"
  degradedReason: string | null
  embeddingIdentity: EmbeddingIdentity | null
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
  kind: "guide" | "method" | "tool" | "source" | "playbook" | "dataset" | "design-catalog" | "design-system" | "reference"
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

export type TeamVisualReference = {
  id: string
  source: string
  title: string
  sourceUrl: string | null
  mediaUrl: string | null
  mediaKind: "image" | "video" | "none"
  categories: string[]
  tags: string[]
  contractRefs: string[]
  evidenceTier: string | null
  claimStrength: string | null
  screenType: string | null
  product: string | null
}

export type TeamVisualSearchResponse = {
  items: TeamVisualReference[]
  nextCursor: string | null
  catalogRevision: string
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

export type TeamLesson = {
  id: string
  teamId: string
  roleSlotId: string
  workId: string
  project: string
  date: string
  lesson: string
  evidenceRef: string
  status: string
}

export type OperationsReadState = {
  health: string
  dataOrigin: string
  trustStatus: string
  message: string
  sourceLabel: string
  generatedAt: string | null
  includedThroughEventSequence: number | null
  registryRevision: string | null
  warnings: string[]
}

export type OperationsTeamCounts = {
  active: number
  blocked: number
  review: number
  reviewAccepted: number
  promotionPending: number
  completed: number
  cancelled: number
}

export type OperationsTeam = {
  id: string
  name: string
  purpose: string
  capabilityIds: string[]
  counts: OperationsTeamCounts
}

export type OperationsEvidenceArtifact = {
  artifactId: string
  kind: string
  uri: string
  mediaType: string
  size: number
  sha256: string
  capturedAt: string
  environment: string
  verificationCommand?: string
  archiveTargets?: OperationsArchiveTarget[]
  sourceRelativePath?: string
  sealedRelativePath?: string
}

export type OperationsEvidence = {
  bundleId: string
  revision: number
  manifestDigest: string
  artifactCount: number
  artifacts: OperationsEvidenceArtifact[]
}

export type OperationsWorkItem = {
  workId: string
  projectId: string | null
  title: string
  status: string
  riskLevel: string
  scope: string
  teamId: string | null
  requiredTeamIds: string[]
  eventCount: number
  startedAt: string | null
  updatedAt: string
  completedAt: string | null
  evidence: OperationsEvidence | null
}

export type OperationsReviewQueueItem = {
  workId: string
  title: string
  teamId: string
  riskLevel: string
  evidence: OperationsEvidence
  updatedAt: string
}

export type ProviderData = {
  kind: string
  liveAvailability: boolean
}

export type ProviderAssignmentSnapshot = {
  profileId: string
  providerFamily: string
  model: string
  locality: string
  inventoryDigest: string
  availabilityObservedAt: string | null
  assignmentCount: number
}

export type OperationsArchiveTarget = {
  teamId: string
  nodeId: string
}

export type OperationsArchiveItem = {
  id: string
  workId: string
  projectId: string | null
  bundleId: string
  revision: number
  artifactId: string
  title: string
  kind: string
  mediaType: string
  size: number
  sha256: string
  uri: string
  capturedAt: string
  environment: string
  evidenceEventId: string
  manifestDigest: string
  verificationCommand: string
  archiveTarget: OperationsArchiveTarget
}

export type OperationsOverviewResponse = {
  schemaVersion: "aibrain-agent-os-operations/v1"
  state: OperationsReadState
  isEmpty: boolean
  teams: OperationsTeam[]
  workItems: OperationsWorkItem[]
  reviewQueue: OperationsReviewQueueItem[]
  providerData: ProviderData | null
  providers: ProviderAssignmentSnapshot[]
  archiveItemCount: number
}

export type OperationsWorkDetailResponse = {
  schemaVersion: "aibrain-agent-os-work-detail/v1"
  state: OperationsReadState
  item: OperationsWorkItem | null
}

export type OperationsArchiveResponse = {
  schemaVersion: "aibrain-agent-os-archive-items/v1"
  state: OperationsReadState
  teamId: string
  nodeId: string | null
  items: OperationsArchiveItem[]
}
