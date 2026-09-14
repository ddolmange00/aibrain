use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DocumentSummary {
    pub path: String,
    pub title: String,
    pub domain: String,
    pub kind: String,
    pub modified_at: String,
    pub trust_class: String,
    pub lifecycle_status: String,
    pub rag_eligible: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderSummary {
    pub path: String,
    pub name: String,
    pub parent_path: Option<String>,
    pub direct_documents: Vec<DocumentSummary>,
    pub total_document_count: usize,
    pub child_folder_count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DashboardStats {
    pub root: String,
    pub total_documents: usize,
    pub total_chunks: usize,
    pub trusted_chunks: usize,
    pub excluded_chunks: usize,
    pub today_count: usize,
    pub inbox_count: usize,
    pub queue_count: usize,
    pub domain_counts: Vec<(String, usize)>,
    pub recent: Vec<DocumentSummary>,
    pub llm_ready: bool,
    pub embedding_ready: bool,
    pub indexed_at: Option<String>,
    pub index_stale: bool,
    pub index_issue_count: usize,
    pub corpus_fingerprint: Option<String>,
    pub retrieval_mode: String,
    pub degraded_reason: Option<String>,
    pub embedding_identity: Option<EmbeddingIdentity>,
    pub ollama_reachable: bool,
    pub ollama_version: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InboxItem {
    pub path: String,
    pub title: String,
    pub source: String,
    pub author: String,
    pub source_url: String,
    pub category: String,
    pub confidence: Option<f64>,
    pub captured_at: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RefreshResult {
    pub stats: DashboardStats,
    pub ai_search_updated: bool,
    pub message: String,
    pub retrieval_mode: String,
    pub degraded_reason: Option<String>,
    pub index_issues: Vec<ScanIssue>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchResult {
    pub id: i64,
    pub path: String,
    pub title: String,
    pub heading: String,
    pub snippet: String,
    pub score: f64,
    pub domain: String,
    pub kind: String,
    pub trust_class: String,
    pub lifecycle_status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchResponse {
    pub results: Vec<SearchResult>,
    pub retrieval_mode: String,
    pub degraded_reason: Option<String>,
    pub embedding_identity: Option<EmbeddingIdentity>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnswerResponse {
    pub answer: String,
    pub sources: Vec<SearchResult>,
    pub model: String,
    pub retrieval_mode: String,
    pub degraded_reason: Option<String>,
    pub embedding_identity: Option<EmbeddingIdentity>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct QueueItem {
    pub id: i64,
    pub source_kind: String,
    pub value: String,
    pub status: String,
    pub created_at: String,
}

#[derive(Debug, Clone)]
pub struct Chunk {
    pub path: String,
    pub title: String,
    pub heading: String,
    pub content: String,
    pub domain: String,
    pub kind: String,
    pub modified_at: String,
    pub trust_class: String,
    pub lifecycle_status: String,
    pub rag_eligible: bool,
    pub source_revision: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanIssue {
    pub path: String,
    pub stage: String,
    pub message: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EmbeddingIdentity {
    pub provider: String,
    pub model: String,
    pub model_digest: String,
    pub dimension: usize,
    pub pipeline_revision: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct IndexManifest {
    pub schema_version: u32,
    pub scanner_revision: String,
    pub corpus_fingerprint: String,
    pub indexed_at: String,
    pub document_count: usize,
    pub chunk_count: usize,
    pub scan_issues: Vec<ScanIssue>,
}

#[derive(Debug, Serialize)]
pub struct OllamaChatRequest {
    pub model: String,
    pub messages: Vec<OllamaMessage>,
    pub stream: bool,
    pub think: bool,
    pub options: serde_json::Value,
}

#[derive(Debug, Serialize)]
pub struct OllamaMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Deserialize)]
pub struct OllamaChatResponse {
    pub message: OllamaMessageResponse,
}

#[derive(Debug, Deserialize)]
pub struct OllamaMessageResponse {
    pub content: String,
}

#[derive(Debug, Serialize)]
pub struct OllamaEmbedRequest {
    pub model: String,
    pub input: Vec<String>,
    pub truncate: bool,
}

#[derive(Debug, Deserialize)]
pub struct OllamaEmbedResponse {
    pub embeddings: Vec<Vec<f32>>,
}
