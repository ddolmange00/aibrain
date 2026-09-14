mod agent_os_operations;
mod frontend_atlas;
mod http_serve;
mod models;
mod ollama;
mod scanner;
mod store;
mod team_archives;
mod team_intelligence;
mod team_intelligence_signature;
mod team_rooms;

#[cfg(test)]
mod rag_tests;

use chrono::{DateTime, Local, Utc};
use models::{
    AnswerResponse, DashboardStats, EmbeddingIdentity, FolderSummary, InboxItem, QueueItem,
    RefreshResult, SearchResponse,
};
use std::{collections::BTreeMap, fs, path::Path};
use store::Store;

fn sync_index(root: &Path, store: &mut Store) -> Result<scanner::ScanReport, String> {
    let report = scanner::scan_report(root).map_err(|error| error.to_string())?;
    if !store
        .index_matches(&report.corpus_fingerprint)
        .map_err(|error| error.to_string())?
    {
        if !report.has_blocking_issues() {
            store
                .sync_scan(&report, &Utc::now().to_rfc3339())
                .map_err(|error| error.to_string())?;
        }
    }
    Ok(report)
}

fn ensure_index() -> Result<(std::path::PathBuf, Store, scanner::ScanReport), String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let mut store = Store::open().map_err(|e| e.to_string())?;
    let report = sync_index(&root, &mut store)?;
    Ok((root, store, report))
}

fn identity_matches_runtime(
    identity: &EmbeddingIdentity,
    config: &ollama::OllamaConfig,
    runtime: &ollama::OllamaRuntimeInventory,
) -> bool {
    runtime
        .model_digest(&config.embedding_model)
        .is_some_and(|(name, digest)| {
            identity.provider == "ollama-http"
                && identity.model == name
                && identity.model_digest == digest
                && identity.pipeline_revision == ollama::EMBEDDING_PIPELINE_REVISION
        })
}

fn dashboard_from(
    root: &Path,
    store: &Store,
    report: scanner::ScanReport,
    config: &ollama::OllamaConfig,
    runtime: &ollama::OllamaRuntimeInventory,
) -> Result<DashboardStats, String> {
    let documents = report.documents;
    let today = Local::now().date_naive();
    let today_count = documents
        .iter()
        .filter(|document| {
            DateTime::parse_from_rfc3339(&document.modified_at)
                .map(|date| date.with_timezone(&Local).date_naive() == today)
                .unwrap_or(false)
        })
        .count();
    let inbox_count = documents
        .iter()
        .filter(|document| document.kind == "수집함")
        .count();
    let mut domains = BTreeMap::new();
    for document in &documents {
        *domains.entry(document.domain.clone()).or_insert(0usize) += 1;
    }
    let trusted_chunks = store.trusted_chunk_count();
    let excluded_chunks = store.excluded_chunk_count();
    let identity = store
        .active_embedding_identity()
        .map_err(|error| error.to_string())?;
    let exact_embedding_count = identity
        .as_ref()
        .filter(|value| identity_matches_runtime(value, config, runtime))
        .map(|value| store.embedding_count_for(value))
        .transpose()
        .map_err(|error| error.to_string())?
        .unwrap_or(0);
    let embedding_model_ready = runtime.has_model(&config.embedding_model);
    let embedding_ready =
        trusted_chunks > 0 && exact_embedding_count == trusted_chunks && embedding_model_ready;
    let mut degraded = Vec::new();
    if !runtime.reachable {
        degraded.push("Ollama에 연결할 수 없습니다".to_string());
    } else if !embedding_model_ready {
        degraded.push(format!("임베딩 모델 {}이 없습니다", config.embedding_model));
    } else if exact_embedding_count != trusted_chunks {
        degraded.push(format!(
            "정확한 임베딩 identity 적용 범위가 {exact_embedding_count}/{trusted_chunks}입니다"
        ));
    }
    if !report.issues.is_empty() {
        degraded.push(format!("스캔 오류가 {}건 있습니다", report.issues.len()));
    }
    let manifest = store.index_manifest().map_err(|error| error.to_string())?;
    let index_stale = !store
        .index_matches(&report.corpus_fingerprint)
        .map_err(|error| error.to_string())?;
    Ok(DashboardStats {
        root: root.to_string_lossy().to_string(),
        total_documents: documents.len(),
        total_chunks: store.chunk_count(),
        trusted_chunks,
        excluded_chunks,
        today_count,
        inbox_count,
        queue_count: store.queue_count(),
        domain_counts: domains.into_iter().collect(),
        recent: documents.into_iter().take(8).collect(),
        llm_ready: runtime.has_model(&config.chat_model)
            || runtime.has_model(&config.fallback_chat_model),
        embedding_ready,
        indexed_at: store.indexed_at(),
        index_stale,
        index_issue_count: report.issues.len(),
        corpus_fingerprint: manifest.map(|value| value.corpus_fingerprint),
        retrieval_mode: if embedding_ready {
            "hybrid".into()
        } else {
            "lexical-only".into()
        },
        degraded_reason: (!degraded.is_empty()).then(|| degraded.join("; ")),
        embedding_identity: identity,
        ollama_reachable: runtime.reachable,
        ollama_version: runtime.version.clone(),
    })
}

#[tauri::command]
fn dashboard() -> Result<DashboardStats, String> {
    let (root, store, report) = ensure_index()?;
    let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
    let runtime = ollama::inventory(&config);
    dashboard_from(&root, &store, report, &config, &runtime)
}

#[tauri::command]
fn list_inbox() -> Result<Vec<InboxItem>, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    scanner::inbox_items(&root).map_err(|e| e.to_string())
}

#[tauri::command]
fn rebuild_index(with_embeddings: bool) -> Result<DashboardStats, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let mut store = Store::open().map_err(|e| e.to_string())?;
    rebuild_store(&root, &mut store, with_embeddings)?;
    dashboard()
}

fn rebuild_store(root: &Path, store: &mut Store, with_embeddings: bool) -> Result<(), String> {
    let report = scanner::scan_report(root).map_err(|error| error.to_string())?;
    store
        .sync_scan(&report, &Utc::now().to_rfc3339())
        .map_err(|error| error.to_string())?;
    if with_embeddings {
        let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
        let runtime = ollama::inventory(&config);
        build_embeddings(store, &config, &runtime)?;
    }
    Ok(())
}

fn embed_from_scratch(
    store: &mut Store,
    config: &ollama::OllamaConfig,
    runtime: &ollama::OllamaRuntimeInventory,
) -> Result<Option<EmbeddingIdentity>, String> {
    let pending = store
        .embeddable_chunks()
        .map_err(|error| error.to_string())?;
    if pending.is_empty() {
        store
            .clear_embeddings()
            .map_err(|error| error.to_string())?;
        return Ok(None);
    }
    let (model, model_digest) = runtime
        .model_digest(&config.embedding_model)
        .map(|(name, digest)| (name.to_string(), digest.to_string()))
        .ok_or_else(|| {
            format!(
                "임베딩 모델 {}의 불변 digest를 확인할 수 없습니다",
                config.embedding_model
            )
        })?;
    let (values, dimension) = collect_embedding_batches(&pending, None, |input| {
        ollama::embed(config, input).map_err(|error| error.to_string())
    })?;
    let confirmed = ollama::inventory(config);
    if confirmed.model_digest(&config.embedding_model)
        != Some((model.as_str(), model_digest.as_str()))
    {
        return Err("임베딩 생성 중 Ollama 모델 digest가 변경되어 결과를 폐기했습니다".into());
    }
    let identity = EmbeddingIdentity {
        provider: "ollama-http".into(),
        model,
        model_digest,
        dimension,
        pipeline_revision: ollama::EMBEDDING_PIPELINE_REVISION.into(),
    };
    store
        .replace_all_embeddings(&values, &identity)
        .map_err(|error| error.to_string())?;
    Ok(Some(identity))
}

fn collect_embedding_batches<F>(
    pending: &[(i64, String)],
    expected_dimension: Option<usize>,
    mut embed: F,
) -> Result<(Vec<(i64, Vec<f32>)>, usize), String>
where
    F: FnMut(Vec<String>) -> Result<Vec<Vec<f32>>, String>,
{
    let mut values = Vec::with_capacity(pending.len());
    let mut dimension = expected_dimension;
    for batch in pending.chunks(24) {
        let embeddings = embed(batch.iter().map(|(_, text)| text.clone()).collect())?;
        if embeddings.len() != batch.len() {
            return Err("임베딩 행 수가 요청 청크 수와 다릅니다".into());
        }
        let batch_dimension = embeddings.first().map(Vec::len).unwrap_or(0);
        if batch_dimension == 0
            || embeddings.iter().any(|vector| {
                vector.len() != batch_dimension || vector.iter().any(|value| !value.is_finite())
            })
        {
            return Err("임베딩 배치의 차원 또는 값이 일관되지 않습니다".into());
        }
        if dimension.is_some_and(|value| value != batch_dimension) {
            return Err("임베딩 모델이 한 번의 색인 중 서로 다른 차원을 반환했습니다".into());
        }
        dimension = Some(batch_dimension);
        values.extend(
            batch
                .iter()
                .zip(embeddings)
                .map(|((id, _), vector)| (*id, vector)),
        );
    }
    Ok((values, dimension.unwrap_or(0)))
}

fn build_embeddings(
    store: &mut Store,
    config: &ollama::OllamaConfig,
    runtime: &ollama::OllamaRuntimeInventory,
) -> Result<Option<EmbeddingIdentity>, String> {
    if !runtime.reachable || !runtime.has_model(&config.embedding_model) {
        return Err(format!(
            "임베딩 모델 {}을 로컬 Ollama에서 사용할 수 없습니다",
            config.embedding_model
        ));
    }
    let active = store
        .active_embedding_identity()
        .map_err(|error| error.to_string())?;
    let Some(identity) = active.filter(|value| identity_matches_runtime(value, config, runtime))
    else {
        return embed_from_scratch(store, config, runtime);
    };
    let pending = store
        .chunks_without_embeddings(&identity)
        .map_err(|error| error.to_string())?;
    if pending.is_empty() {
        return Ok(Some(identity));
    }
    let (values, _) = collect_embedding_batches(&pending, Some(identity.dimension), |input| {
        ollama::embed(config, input).map_err(|error| error.to_string())
    })?;
    let confirmed = ollama::inventory(config);
    if !identity_matches_runtime(&identity, config, &confirmed) {
        return Err("임베딩 생성 중 Ollama 모델 digest가 변경되어 결과를 폐기했습니다".into());
    }
    store
        .save_embeddings(&values, &identity)
        .map_err(|error| error.to_string())?;
    Ok(Some(identity))
}

#[tauri::command]
fn refresh_all() -> Result<RefreshResult, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let mut store = Store::open().map_err(|e| e.to_string())?;
    let report = sync_index(&root, &mut store)?;
    let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
    let runtime = ollama::inventory(&config);
    let embedding_result = build_embeddings(&mut store, &config, &runtime);
    let ai_search_updated = embedding_result.is_ok();
    let embedding_error = embedding_result.err();
    let stats = dashboard_from(&root, &store, report.clone(), &config, &runtime)?;
    let degraded_reason = stats.degraded_reason.clone().or(embedding_error);
    Ok(RefreshResult {
        stats,
        ai_search_updated,
        message: if let Some(reason) = &degraded_reason {
            format!("문서 색인은 갱신했지만 의미 검색은 저하 상태입니다: {reason}")
        } else {
            "새 자료와 AI 검색을 모두 최신 상태로 반영했습니다.".to_string()
        },
        retrieval_mode: if degraded_reason.is_some() {
            "lexical-only".into()
        } else {
            "hybrid".into()
        },
        degraded_reason,
        index_issues: report.issues,
    })
}

fn search_internal(store: &Store, query: &str, limit: usize) -> Result<SearchResponse, String> {
    let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
    let runtime = ollama::inventory(&config);
    let active = store
        .active_embedding_identity()
        .map_err(|error| error.to_string())?;
    let mut degraded_reason = None;
    let mut query_vector = None;
    if query.trim().is_empty() {
        degraded_reason = Some("검색어가 비어 있어 의미 검색을 실행하지 않았습니다".into());
    } else if !runtime.reachable {
        degraded_reason = Some("Ollama에 연결할 수 없어 어휘 검색만 사용합니다".into());
    } else if !runtime.has_model(&config.embedding_model) {
        degraded_reason = Some(format!(
            "임베딩 모델 {}이 없어 어휘 검색만 사용합니다",
            config.embedding_model
        ));
    } else if let Some(identity) = active
        .as_ref()
        .filter(|value| identity_matches_runtime(value, &config, &runtime))
    {
        match ollama::embed(&config, vec![query.to_string()]) {
            Ok(mut rows) => {
                let vector = rows.pop().unwrap_or_default();
                let confirmed = ollama::inventory(&config);
                if !identity_matches_runtime(identity, &config, &confirmed) {
                    degraded_reason = Some(
                        "질의 임베딩 생성 중 Ollama 모델 digest가 변경되어 어휘 검색만 사용합니다"
                            .into(),
                    );
                } else if vector.len() == identity.dimension {
                    query_vector = Some(vector);
                    let coverage = store
                        .embedding_count_for(identity)
                        .map_err(|error| error.to_string())?;
                    if coverage != store.trusted_chunk_count() {
                        degraded_reason = Some(format!(
                            "정확한 임베딩 identity 적용 범위가 {coverage}/{}입니다",
                            store.trusted_chunk_count()
                        ));
                    }
                } else {
                    degraded_reason = Some(format!(
                        "질의 임베딩 차원 {}이 색인 차원 {}과 달라 어휘 검색만 사용합니다",
                        vector.len(),
                        identity.dimension
                    ));
                }
            }
            Err(error) => {
                degraded_reason = Some(format!(
                    "질의 임베딩 실패로 어휘 검색만 사용합니다: {error}"
                ));
            }
        }
    } else {
        degraded_reason = Some("현재 모델과 정확히 일치하는 임베딩 색인이 없습니다".into());
    }
    let query_embedding = query_vector.as_deref().and_then(|vector| {
        active
            .as_ref()
            .filter(|identity| identity_matches_runtime(identity, &config, &runtime))
            .map(|identity| (vector, identity))
    });
    let results = store
        .search(query, query_embedding, limit)
        .map_err(|error| error.to_string())?;
    let retrieval_mode = if query_vector.is_some() {
        if degraded_reason.is_some() {
            "hybrid-partial"
        } else {
            "hybrid"
        }
    } else {
        "lexical-only"
    };
    Ok(SearchResponse {
        results,
        retrieval_mode: retrieval_mode.into(),
        degraded_reason,
        embedding_identity: active,
    })
}

#[tauri::command]
fn search_knowledge(query: String, limit: Option<usize>) -> Result<SearchResponse, String> {
    let (_, store, _) = ensure_index()?;
    search_internal(&store, query.trim(), limit.unwrap_or(12).min(30))
}

#[tauri::command]
fn knowledge_map() -> Result<Vec<FolderSummary>, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let report = scanner::scan_report(&root).map_err(|e| e.to_string())?;
    Ok(scanner::folder_map(&report.documents))
}

#[tauri::command]
fn ask_aibrain(question: String) -> Result<AnswerResponse, String> {
    let (_, store, _) = ensure_index()?;
    ask_with_store(&store, question)
}

fn ask_with_store(store: &Store, question: String) -> Result<AnswerResponse, String> {
    let search = search_internal(store, question.trim(), 8)?;
    if search.results.is_empty() {
        return Ok(AnswerResponse {
            answer: "aibrain에서 이 질문과 연결되는 근거를 찾지 못했습니다.".into(),
            sources: search.results,
            model: "검색만".into(),
            retrieval_mode: search.retrieval_mode,
            degraded_reason: search.degraded_reason,
            embedding_identity: search.embedding_identity,
        });
    }
    let context = search
        .results
        .iter()
        .enumerate()
        .map(|(index, source)| {
            let content = store
                .chunk_content(source.id)
                .unwrap_or_else(|_| source.snippet.clone());
            format!(
                "[S{}] {} > {} (trust={}, status={})\n{}",
                index + 1,
                source.path,
                source.heading,
                source.trust_class,
                source.lifecycle_status,
                content
            )
        })
        .collect::<Vec<_>>()
        .join("\n\n");
    let system = format!("당신은 로컬 aibrain 전용 한국어 지식 안내자입니다. 아래 검색 근거만 사용해 자연스러운 한국어 존댓말로 답하십시오. 중국어·일본어 원문이 있으면 고유명사와 꼭 필요한 영어 용어만 괄호로 남기고 본문은 한국어로 풀어 설명하십시오. 답의 핵심 문장마다 [S1] 형식으로 출처를 붙이십시오. 근거에 없는 내용은 추측하지 말고 'aibrain에서 확인되지 않음'이라고 말하십시오. 파일 경로와 섹션 이름은 정확히 보존하십시오. 요약 카드 문구가 아니라 제공된 원문 전체를 읽고 답하십시오.\n\n검색 근거:\n{context}");
    let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
    let runtime = ollama::inventory(&config);
    if !runtime.has_model(&config.chat_model) && !runtime.has_model(&config.fallback_chat_model) {
        return Ok(AnswerResponse {
            answer: "검증된 검색 근거는 찾았지만 사용할 수 있는 로컬 채팅 모델이 없어 답변 합성을 실행하지 않았습니다.".into(),
            sources: search.results,
            model: "검색만".into(),
            retrieval_mode: search.retrieval_mode,
            degraded_reason: Some(
                search
                    .degraded_reason
                    .map(|reason| format!("{reason}; 로컬 채팅 모델 없음"))
                    .unwrap_or_else(|| "로컬 채팅 모델 없음".into()),
            ),
            embedding_identity: search.embedding_identity,
        });
    }
    let (answer, model) =
        ollama::chat(&config, &runtime, system, question).map_err(|e| e.to_string())?;
    Ok(AnswerResponse {
        answer,
        sources: search.results,
        model,
        retrieval_mode: search.retrieval_mode,
        degraded_reason: search.degraded_reason,
        embedding_identity: search.embedding_identity,
    })
}

#[tauri::command]
fn read_source(path: String) -> Result<String, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let requested = root
        .join(&path)
        .canonicalize()
        .map_err(|_| "파일을 찾지 못했습니다".to_string())?;
    if !requested.starts_with(&root) {
        return Err("aibrain 바깥 파일은 읽을 수 없습니다".into());
    }
    fs::read_to_string(requested).map_err(|e| e.to_string())
}

#[tauri::command]
fn enqueue_source(source_kind: String, value: String) -> Result<Vec<QueueItem>, String> {
    let value = value.trim();
    if value.is_empty() {
        return Err("등록할 링크 또는 파일 경로가 비어 있습니다".into());
    }
    let allowed = ["url", "youtube", "pdf", "file"];
    if !allowed.contains(&source_kind.as_str()) {
        return Err("지원하지 않는 자료 종류입니다".into());
    }
    let store = Store::open().map_err(|e| e.to_string())?;
    store
        .enqueue(&source_kind, value)
        .map_err(|e| e.to_string())?;
    store.queue().map_err(|e| e.to_string())
}

#[tauri::command]
fn list_queue() -> Result<Vec<QueueItem>, String> {
    Store::open()
        .and_then(|store| store.queue())
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn runtime_info() -> Result<serde_json::Value, String> {
    let config = ollama::OllamaConfig::load().map_err(|error| error.to_string())?;
    let runtime = ollama::inventory(&config);
    Ok(serde_json::json!({
        "database": Store::db_path(),
        "ollama": runtime,
        "config": config,
        "embeddingPipelineRevision": ollama::EMBEDDING_PIPELINE_REVISION
    }))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let arguments: Vec<String> = std::env::args().skip(1).collect();
    if let Some(options) = http_serve::serve_options(&arguments) {
        match options.and_then(http_serve::serve) {
            Ok(()) => return,
            Err(message) => {
                http_serve::report(&format!("aibrain serve 실패: {message}"));
                std::process::exit(1);
            }
        }
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            dashboard,
            rebuild_index,
            refresh_all,
            search_knowledge,
            knowledge_map,
            ask_aibrain,
            read_source,
            enqueue_source,
            list_queue,
            list_inbox,
            runtime_info,
            agent_os_operations::agent_os_operations_overview,
            agent_os_operations::agent_os_work_detail,
            agent_os_operations::agent_os_provider_assignments,
            agent_os_operations::agent_os_archive_items,
            team_intelligence::team_intelligence,
            team_archives::team_archive,
            team_archives::browse_team_archive,
            team_archives::team_archive_item,
            team_rooms::team_room,
            team_rooms::search_team_visuals,
            frontend_atlas::launch_frontend_atlas
        ])
        .run(tauri::generate_context!())
        .expect("aibrain desktop 실행 실패");
}

#[cfg(test)]
mod tests {
    use std::{
        fs,
        path::PathBuf,
        time::{SystemTime, UNIX_EPOCH},
    };

    fn isolated_db_path(label: &str) -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let directory =
            std::env::temp_dir().join(format!("aibrain-{label}-{}-{nonce}", std::process::id()));
        fs::create_dir_all(&directory).unwrap();
        directory.join("desktop.sqlite3")
    }

    #[test]
    fn store_can_open_explicit_database_path() {
        let path = isolated_db_path("open-at");
        let store = super::Store::open_at(&path).unwrap();
        assert_eq!(store.chunk_count(), 0);
        assert!(path.is_file());
        drop(store);
        fs::remove_dir_all(path.parent().unwrap()).unwrap();
    }

    #[test]
    fn repository_root_is_detectable() {
        assert!(super::scanner::repo_root()
            .unwrap()
            .join("domains")
            .is_dir());
    }

    #[test]
    fn tauri_asset_protocol_allows_windows_webview_media_urls() {
        let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let config: serde_json::Value = serde_json::from_str(
            &fs::read_to_string(manifest_dir.join("tauri.conf.json")).unwrap(),
        )
        .unwrap();
        let security = &config["app"]["security"];
        let csp = security["csp"].as_str().unwrap();
        let asset_protocol = &security["assetProtocol"];

        assert!(asset_protocol["enable"].as_bool().unwrap());
        assert!(asset_protocol["scope"]
            .as_array()
            .unwrap()
            .iter()
            .any(|value| value.as_str()
                == Some("$LOCALDATA/aibrain/team-archives/media/sha256/**/*")));
        for directive in ["img-src", "media-src"] {
            let value = csp
                .split(';')
                .map(str::trim)
                .find(|value| value.starts_with(directive))
                .unwrap();
            assert!(value.split_whitespace().any(|token| token == "asset:"));
            assert!(value
                .split_whitespace()
                .any(|token| token == "http://asset.localhost"));
        }
    }

    #[test]
    fn planning_guidance_is_searchable() {
        let root = super::scanner::repo_root().unwrap();
        let (documents, chunks) = super::scanner::scan(&root).unwrap();
        assert!(documents.len() > 40, "expected curated aibrain documents");
        let path = isolated_db_path("planning-guidance");
        let mut store = super::Store::open_at(&path).unwrap();
        store.replace_chunks(&chunks).unwrap();
        let results = store.search("기획서 작성", None, 8).unwrap();
        assert!(!results.is_empty());
        assert!(results
            .iter()
            .any(|item| item.path.contains("write") || item.snippet.contains("기획서")));
        drop(store);
        fs::remove_dir_all(path.parent().unwrap()).unwrap();
    }

    #[test]
    fn folder_map_preserves_repository_hierarchy() {
        let root = super::scanner::repo_root().unwrap();
        let (documents, _) = super::scanner::scan(&root).unwrap();
        let folders = super::scanner::folder_map(&documents);
        let root_folder = folders
            .iter()
            .find(|folder| folder.path.is_empty())
            .unwrap();
        assert_eq!(root_folder.total_document_count, documents.len());
        assert!(folders.iter().any(|folder| folder.path == "domains"));
        assert!(folders
            .iter()
            .any(|folder| folder.parent_path.as_deref() == Some("domains")));
    }

    #[test]
    fn inbox_items_expose_review_metadata() {
        let root = super::scanner::repo_root().unwrap();
        let items = super::scanner::inbox_items(&root).unwrap();
        if items.is_empty() {
            return; // 로컬 수집함이 비어 있는 환경(예: fresh clone)에서는 파싱 대상이 없다
        }
        assert!(items
            .iter()
            .all(|item| item.path.starts_with("sources/inbox/items/")));
        assert!(items.iter().any(|item| !item.category.is_empty()));
        assert!(items.iter().any(|item| !item.source_url.is_empty()));
        // captured_at 내림차순 정렬 확인
        for pair in items.windows(2) {
            assert!(pair[0].captured_at >= pair[1].captured_at);
        }
    }

    #[test]
    #[ignore = "requires local Ollama models"]
    fn live_rag_answers_with_sources() {
        let root = super::scanner::repo_root().unwrap();
        let (_, chunks) = super::scanner::scan(&root).unwrap();
        let path = isolated_db_path("live-rag");
        let mut store = super::Store::open_at(&path).unwrap();
        store.replace_chunks(&chunks).unwrap();
        let response =
            super::ask_with_store(&store, "기획서 작성은 어떻게 해야 해?".to_string()).unwrap();
        println!("{}", response.answer);
        assert!(!response.sources.is_empty());
        assert!(
            response.answer.contains("[S"),
            "answer must cite retrieved sources"
        );
        drop(store);
        fs::remove_dir_all(path.parent().unwrap()).unwrap();
    }

    #[test]
    #[ignore = "requires local embedding model and may take several minutes"]
    fn build_complete_semantic_index() {
        let root = super::scanner::repo_root().unwrap();
        let path = isolated_db_path("semantic-index");
        let mut store = super::Store::open_at(&path).unwrap();
        super::rebuild_store(&root, &mut store, true).unwrap();
        assert_eq!(store.embedding_count(), store.trusted_chunk_count());
        drop(store);
        fs::remove_dir_all(path.parent().unwrap()).unwrap();
    }
}
