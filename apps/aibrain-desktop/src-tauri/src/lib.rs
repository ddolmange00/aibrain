mod models;
mod ollama;
mod scanner;
mod store;
mod team_archives;
mod team_intelligence;
mod team_intelligence_signature;
mod team_rooms;

use chrono::{DateTime, Local};
use models::{
    AnswerResponse, DashboardStats, FolderSummary, InboxItem, QueueItem, RefreshResult,
    SearchResult,
};
use std::{collections::BTreeMap, fs, path::Path};
use store::Store;

fn ensure_index() -> Result<(std::path::PathBuf, Store), String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let mut store = Store::open().map_err(|e| e.to_string())?;
    if store.chunk_count() == 0 {
        let (_, chunks) = scanner::scan(&root).map_err(|e| e.to_string())?;
        store.replace_chunks(&chunks).map_err(|e| e.to_string())?;
    }
    Ok((root, store))
}

#[tauri::command]
fn dashboard() -> Result<DashboardStats, String> {
    let (root, store) = ensure_index()?;
    let (documents, _) = scanner::scan(&root).map_err(|e| e.to_string())?;
    let today = Local::now().date_naive();
    let today_count = documents
        .iter()
        .filter(|doc| {
            DateTime::parse_from_rfc3339(&doc.modified_at)
                .map(|d| d.with_timezone(&Local).date_naive() == today)
                .unwrap_or(false)
        })
        .count();
    let inbox_count = documents.iter().filter(|doc| doc.kind == "수집함").count();
    let mut domains = BTreeMap::new();
    for doc in &documents {
        *domains.entry(doc.domain.clone()).or_insert(0usize) += 1;
    }
    let chunk_count = store.chunk_count();
    let indexed_at = store.indexed_at();
    let index_stale = match indexed_at
        .as_deref()
        .and_then(|value| DateTime::parse_from_rfc3339(value).ok())
    {
        Some(indexed) => documents.iter().any(|doc| {
            DateTime::parse_from_rfc3339(&doc.modified_at)
                .map(|modified| modified > indexed)
                .unwrap_or(false)
        }),
        None => !documents.is_empty(),
    };
    Ok(DashboardStats {
        root: root.to_string_lossy().to_string(),
        total_documents: documents.len(),
        total_chunks: chunk_count,
        today_count,
        inbox_count,
        queue_count: store.queue_count(),
        domain_counts: domains.into_iter().collect(),
        recent: documents.into_iter().take(8).collect(),
        llm_ready: ollama::has_model(ollama::CHAT_MODEL)
            || ollama::has_model(ollama::FALLBACK_CHAT_MODEL),
        embedding_ready: store.embedding_count() == chunk_count && chunk_count > 0,
        indexed_at,
        index_stale,
    })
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
    let (_, chunks) = scanner::scan(root).map_err(|e| e.to_string())?;
    store.replace_chunks(&chunks).map_err(|e| e.to_string())?;
    if with_embeddings {
        if !ollama::has_model(ollama::EMBEDDING_MODEL) {
            return Err(format!(
                "임베딩 모델 {}이 설치되지 않았습니다.",
                ollama::EMBEDDING_MODEL
            ));
        }
        let pending = store
            .chunks_without_embeddings()
            .map_err(|e| e.to_string())?;
        for batch in pending.chunks(24) {
            let embeddings = ollama::embed(batch.iter().map(|(_, text)| text.clone()).collect())
                .map_err(|e| e.to_string())?;
            let values: Vec<_> = batch
                .iter()
                .zip(embeddings)
                .map(|((id, _), vector)| (*id, vector))
                .collect();
            store.save_embeddings(&values).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
fn refresh_all() -> Result<RefreshResult, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let (_, chunks) = scanner::scan(&root).map_err(|e| e.to_string())?;
    let mut store = Store::open().map_err(|e| e.to_string())?;
    store.replace_chunks(&chunks).map_err(|e| e.to_string())?;

    let ai_search_updated = if ollama::has_model(ollama::EMBEDDING_MODEL) {
        let pending = store
            .chunks_without_embeddings()
            .map_err(|e| e.to_string())?;
        for batch in pending.chunks(24) {
            let embeddings = ollama::embed(batch.iter().map(|(_, text)| text.clone()).collect())
                .map_err(|e| e.to_string())?;
            let values: Vec<_> = batch
                .iter()
                .zip(embeddings)
                .map(|((id, _), vector)| (*id, vector))
                .collect();
            store.save_embeddings(&values).map_err(|e| e.to_string())?;
        }
        true
    } else {
        false
    };

    Ok(RefreshResult {
        stats: dashboard()?,
        ai_search_updated,
        message: if ai_search_updated {
            "새 자료와 AI 검색을 모두 최신 상태로 반영했습니다.".to_string()
        } else {
            "새 자료는 반영했습니다. AI 검색 모델이 없어 일반 검색만 최신화했습니다.".to_string()
        },
    })
}

fn search_internal(store: &Store, query: &str, limit: usize) -> Result<Vec<SearchResult>, String> {
    let embedding = if ollama::has_model(ollama::EMBEDDING_MODEL) && store.embedding_count() > 0 {
        ollama::embed(vec![query.to_string()])
            .ok()
            .and_then(|mut rows| rows.pop())
    } else {
        None
    };
    store
        .search(query, embedding.as_deref(), limit)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn search_knowledge(query: String, limit: Option<usize>) -> Result<Vec<SearchResult>, String> {
    let (_, store) = ensure_index()?;
    search_internal(&store, query.trim(), limit.unwrap_or(12).min(30))
}

#[tauri::command]
fn knowledge_map() -> Result<Vec<FolderSummary>, String> {
    let root = scanner::repo_root().map_err(|e| e.to_string())?;
    let (documents, _) = scanner::scan(&root).map_err(|e| e.to_string())?;
    Ok(scanner::folder_map(&documents))
}

#[tauri::command]
fn ask_aibrain(question: String) -> Result<AnswerResponse, String> {
    let (_, store) = ensure_index()?;
    ask_with_store(&store, question)
}

fn ask_with_store(store: &Store, question: String) -> Result<AnswerResponse, String> {
    let sources = search_internal(&store, question.trim(), 8)?;
    if sources.is_empty() {
        return Ok(AnswerResponse {
            answer: "aibrain에서 이 질문과 연결되는 근거를 찾지 못했습니다.".into(),
            sources,
            model: "검색만".into(),
        });
    }
    let context = sources
        .iter()
        .enumerate()
        .map(|(index, source)| {
            let content = store
                .chunk_content(source.id)
                .unwrap_or_else(|_| source.snippet.clone());
            format!(
                "[S{}] {} > {}\n{}",
                index + 1,
                source.path,
                source.heading,
                content
            )
        })
        .collect::<Vec<_>>()
        .join("\n\n");
    let system = format!("당신은 로컬 aibrain 전용 한국어 지식 안내자입니다. 아래 검색 근거만 사용해 자연스러운 한국어 존댓말로 답하십시오. 중국어·일본어 원문이 있으면 고유명사와 꼭 필요한 영어 용어만 괄호로 남기고 본문은 한국어로 풀어 설명하십시오. 답의 핵심 문장마다 [S1] 형식으로 출처를 붙이십시오. 근거에 없는 내용은 추측하지 말고 'aibrain에서 확인되지 않음'이라고 말하십시오. 파일 경로와 섹션 이름은 정확히 보존하십시오. 요약 카드 문구가 아니라 제공된 원문 전체를 읽고 답하십시오.\n\n검색 근거:\n{context}");
    let (answer, model) = ollama::chat(system, question).map_err(|e| e.to_string())?;
    Ok(AnswerResponse {
        answer,
        sources,
        model,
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
fn runtime_info() -> serde_json::Value {
    serde_json::json!({ "database": Store::db_path(), "chatModel": ollama::CHAT_MODEL, "fallbackModel": ollama::FALLBACK_CHAT_MODEL, "embeddingModel": ollama::EMBEDDING_MODEL })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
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
            team_intelligence::team_intelligence,
            team_archives::team_archive,
            team_archives::browse_team_archive,
            team_archives::team_archive_item,
            team_rooms::team_room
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
        assert_eq!(store.embedding_count(), store.chunk_count());
        drop(store);
        fs::remove_dir_all(path.parent().unwrap()).unwrap();
    }
}
