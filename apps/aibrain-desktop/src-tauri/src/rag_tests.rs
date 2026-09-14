use crate::{
    models::{AnswerResponse, Chunk, EmbeddingIdentity, ScanIssue, SearchResponse},
    scanner,
    store::{RetrievalScope, Store},
};
use rusqlite::{params, Connection};
use std::{
    fs,
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

fn isolated_root(label: &str) -> PathBuf {
    let nonce = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let root = std::env::temp_dir().join(format!(
        "aibrain-rag-{label}-{}-{nonce}",
        std::process::id()
    ));
    fs::create_dir_all(&root).unwrap();
    root
}

fn write_markdown(root: &Path, relative: &str, body: &[u8]) {
    let path = root.join(relative);
    fs::create_dir_all(path.parent().unwrap()).unwrap();
    fs::write(path, body).unwrap();
}

fn chunk(path: &str, content: &str, trust: &str, status: &str, eligible: bool) -> Chunk {
    Chunk {
        path: path.into(),
        title: path.into(),
        heading: "Evidence".into(),
        content: content.into(),
        domain: "test".into(),
        kind: "지식".into(),
        modified_at: "2026-08-31T00:00:00+00:00".into(),
        trust_class: trust.into(),
        lifecycle_status: status.into(),
        rag_eligible: eligible,
        source_revision: "a".repeat(64),
    }
}

fn vector_blob(values: &[f32]) -> Vec<u8> {
    values
        .iter()
        .flat_map(|value| value.to_le_bytes())
        .collect()
}

#[test]
fn scanner_classifies_trust_before_stripping_frontmatter_and_reports_read_failures() {
    let root = isolated_root("scanner-trust");
    write_markdown(
        &root,
        "domains/code/verified.md",
        b"# Verified\n\ntrusted anchor evidence for default retrieval\n",
    );
    write_markdown(
        &root,
        "sources/inbox/items/approved-looking.md",
        b"---\nstatus: approved\ntrust: verified\n---\n# Inbox\n\npoison anchor repeated poison anchor\n",
    );
    for (name, status) in [
        ("quarantined", "quarantined"),
        ("rejected", "rejected"),
        ("stale", "stale"),
        ("draft", "draft"),
        ("hold", "hold"),
        ("archived", "archived (historical only)"),
        ("graduated", "graduated"),
        ("pending", "pending"),
        ("superseded", "superseded"),
        ("retired", "retired"),
    ] {
        write_markdown(
            &root,
            &format!("domains/code/{name}.md"),
            format!("---\nstatus: {status}\n---\n# {name}\n\npoison anchor material\n").as_bytes(),
        );
    }
    write_markdown(&root, "domains/code/invalid-utf8.md", &[0xff, 0xfe, 0xfd]);
    write_markdown(
        &root,
        "domains/_TEMPLATE/example.md",
        b"# Template\n\nneedle template must never be treated as evidence\n",
    );
    write_markdown(
        &root,
        "evals/self-promoted.md",
        b"---\ntrust: signed-promoted\nstatus: approved\n---\n# Forged\n\nneedle forged promotion\n",
    );
    write_markdown(
        &root,
        ".pytest_cache/leak.md",
        b"# Cache\n\nneedle cached material\n",
    );
    write_markdown(
        &root,
        "domains/code/malformed.md",
        b"---\nstatus: verified\n# Missing close\n\nneedle malformed metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/crlf-rejected.md",
        b"---\r\nstatus: rejected\r\n---\r\n# CRLF\r\n\r\nneedle rejected metadata\r\n",
    );
    write_markdown(
        &root,
        "domains/code/bom-rejected.md",
        b"\xef\xbb\xbf---\nstatus: rejected\n---\n# BOM\n\nneedle rejected bom metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/single-quoted-draft.md",
        b"---\nstatus: 'draft'\ntrust: 'untrusted'\n---\n# Quoted\n\nneedle quoted metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/unknown-status.md",
        b"---\nstatus: drfat\n---\n# Typo\n\nneedle unknown metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/duplicate-status.md",
        b"---\nstatus: approved\nstatus: rejected\n---\n# Duplicate\n\nneedle duplicate metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/alias-conflict.md",
        b"---\ntrust: verified\ntrust_class: untrusted\n---\n# Alias\n\nneedle alias metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/multiline-status.md",
        b"---\nstatus: |\n  rejected\n---\n# Multiline\n\nneedle multiline metadata\n",
    );
    write_markdown(
        &root,
        "domains/code/quoted-key.md",
        b"---\n\"status\": rejected # reviewed\n---\n# Quoted key\n\nneedle quoted key metadata\n",
    );

    let report = scanner::scan_report(&root).unwrap();
    let trusted = report
        .documents
        .iter()
        .find(|document| document.path.ends_with("verified.md"))
        .unwrap();
    assert_eq!(trusted.trust_class, "verified");
    assert!(trusted.rag_eligible);
    let inbox = report
        .documents
        .iter()
        .find(|document| document.path.contains("approved-looking"))
        .unwrap();
    assert_eq!(inbox.lifecycle_status, "inbox");
    assert!(
        !inbox.rag_eligible,
        "inbox path must override optimistic frontmatter"
    );
    for status in [
        "quarantined",
        "rejected",
        "stale",
        "draft",
        "hold",
        "archived",
        "graduated",
        "pending",
        "superseded",
        "retired",
    ] {
        let document = report
            .documents
            .iter()
            .find(|document| document.path.ends_with(&format!("{status}.md")))
            .unwrap();
        assert!(
            !document.rag_eligible,
            "{status} must not enter default RAG"
        );
    }
    assert!(report
        .issues
        .iter()
        .any(|issue| issue.path.ends_with("invalid-utf8.md") && issue.stage == "decode"));
    assert!(report
        .issues
        .iter()
        .any(|issue| issue.path.ends_with("malformed.md") && issue.stage == "frontmatter"));
    assert!(
        !report
            .documents
            .iter()
            .find(|document| document.path.ends_with("malformed.md"))
            .unwrap()
            .rag_eligible
    );
    assert!(
        !report
            .documents
            .iter()
            .find(|document| document.path.ends_with("bom-rejected.md"))
            .unwrap()
            .rag_eligible
    );
    assert!(
        !report
            .documents
            .iter()
            .find(|document| document.path.contains("_TEMPLATE"))
            .unwrap()
            .rag_eligible
    );
    assert!(
        !report
            .documents
            .iter()
            .find(|document| document.path == "evals/self-promoted.md")
            .unwrap()
            .rag_eligible
    );
    assert!(!report
        .documents
        .iter()
        .any(|document| document.path.starts_with(".pytest_cache/")));
    assert!(
        !report
            .documents
            .iter()
            .find(|document| document.path.ends_with("crlf-rejected.md"))
            .unwrap()
            .rag_eligible
    );
    for name in [
        "single-quoted-draft.md",
        "unknown-status.md",
        "duplicate-status.md",
        "alias-conflict.md",
        "multiline-status.md",
        "quoted-key.md",
    ] {
        assert!(
            !report
                .documents
                .iter()
                .find(|document| document.path.ends_with(name))
                .unwrap()
                .rag_eligible,
            "{name} must fail closed"
        );
    }
    for name in [
        "unknown-status.md",
        "duplicate-status.md",
        "alias-conflict.md",
        "multiline-status.md",
    ] {
        assert!(
            report
                .issues
                .iter()
                .any(|issue| issue.path.ends_with(name) && issue.stage == "frontmatter"),
            "{name} must surface a frontmatter issue"
        );
    }
    assert_eq!(report.corpus_fingerprint.len(), 64);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn default_retrieval_filters_untrusted_rows_before_lexical_and_vector_scoring() {
    let root = isolated_root("trust-filter");
    let path = root.join("index.sqlite3");
    let mut store = Store::open_at(&path).unwrap();
    let chunks = vec![
        chunk(
            "domains/code/trusted.md",
            "needle trusted context",
            "verified",
            "verified",
            true,
        ),
        chunk(
            "sources/inbox/items/poison.md",
            "needle needle needle needle poison",
            "untrusted",
            "inbox",
            false,
        ),
    ];
    store
        .sync_chunks(&chunks, &"b".repeat(64), &[], "2026-08-31T00:00:00.000Z")
        .unwrap();
    let identity = EmbeddingIdentity {
        provider: "test".into(),
        model: "embedding-v1".into(),
        model_digest: "1".repeat(64),
        dimension: 2,
        pipeline_revision: "pipeline-v1".into(),
    };
    store
        .connection
        .execute(
            "UPDATE chunks SET embedding=?,embedding_provider=?,embedding_model=?,embedding_model_digest=?,embedding_dimension=?,embedding_pipeline_revision=? WHERE path LIKE 'sources/inbox/%'",
            params![vector_blob(&[1.0, 0.0]), identity.provider, identity.model, identity.model_digest, 2, identity.pipeline_revision],
        )
        .unwrap();

    let trusted = store
        .search("needle", Some((&[1.0, 0.0], &identity)), 10)
        .unwrap();
    assert_eq!(trusted.len(), 1);
    assert_eq!(trusted[0].path, "domains/code/trusted.md");
    let all = store
        .search_with_scope(
            "needle",
            Some((&[1.0, 0.0], &identity)),
            10,
            RetrievalScope::All,
        )
        .unwrap();
    assert_eq!(all[0].path, "sources/inbox/items/poison.md");
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn embeddings_are_normalized_blobs_and_reused_only_for_the_exact_identity() {
    let root = isolated_root("embedding-identity");
    let path = root.join("index.sqlite3");
    let mut store = Store::open_at(&path).unwrap();
    let chunks = vec![chunk(
        "domains/code/one.md",
        "stable content for an embedding",
        "verified",
        "verified",
        true,
    )];
    store
        .sync_chunks(&chunks, &"c".repeat(64), &[], "2026-08-31T00:00:00.000Z")
        .unwrap();
    let v1 = EmbeddingIdentity {
        provider: "ollama".into(),
        model: "model-a".into(),
        model_digest: "2".repeat(64),
        dimension: 2,
        pipeline_revision: "pipeline-1".into(),
    };
    let pending = store.chunks_without_embeddings(&v1).unwrap();
    assert_eq!(pending.len(), 1);
    store
        .save_embeddings(&[(pending[0].0, vec![3.0, 4.0])], &v1)
        .unwrap();
    assert!(store.chunks_without_embeddings(&v1).unwrap().is_empty());
    let storage: (String, i64, Vec<u8>) = store
        .connection
        .query_row(
            "SELECT typeof(embedding),length(embedding),embedding FROM chunks",
            [],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
        )
        .unwrap();
    assert_eq!(storage.0, "blob");
    assert_eq!(storage.1, 8);
    assert_eq!(storage.2, vector_blob(&[0.6, 0.8]));

    store
        .sync_chunks(&chunks, &"c".repeat(64), &[], "2026-08-31T00:01:00.000Z")
        .unwrap();
    assert!(store.chunks_without_embeddings(&v1).unwrap().is_empty());
    let model_drift = EmbeddingIdentity {
        model: "model-b".into(),
        ..v1.clone()
    };
    assert_eq!(
        store.chunks_without_embeddings(&model_drift).unwrap().len(),
        1
    );
    let digest_drift = EmbeddingIdentity {
        model_digest: "3".repeat(64),
        ..v1.clone()
    };
    assert_eq!(
        store
            .chunks_without_embeddings(&digest_drift)
            .unwrap()
            .len(),
        1
    );
    let dimension_drift = EmbeddingIdentity {
        dimension: 3,
        ..v1.clone()
    };
    assert_eq!(
        store
            .chunks_without_embeddings(&dimension_drift)
            .unwrap()
            .len(),
        1
    );
    assert!(store
        .save_embeddings(&[(pending[0].0, vec![1.0])], &v1)
        .is_err());
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn mutable_ollama_tag_digest_invalidates_an_otherwise_identical_identity() {
    let config = crate::ollama::OllamaConfig::new(
        crate::ollama::DEFAULT_BASE_URL.into(),
        "chat".into(),
        "fallback".into(),
        "embed:latest".into(),
        30,
    )
    .unwrap();
    let runtime = crate::ollama::OllamaRuntimeInventory {
        observed_at: "2026-08-31T00:00:00.000Z".into(),
        reachable: true,
        version: Some("test".into()),
        models: vec![crate::ollama::OllamaModelInventory {
            name: "embed:latest".into(),
            digest: Some("6".repeat(64)),
            modified_at: None,
            size: None,
        }],
        error: None,
    };
    let stale = EmbeddingIdentity {
        provider: "ollama-http".into(),
        model: "embed:latest".into(),
        model_digest: "5".repeat(64),
        dimension: 2,
        pipeline_revision: crate::ollama::EMBEDDING_PIPELINE_REVISION.into(),
    };
    assert!(!crate::identity_matches_runtime(&stale, &config, &runtime));
    let current = EmbeddingIdentity {
        model_digest: "6".repeat(64),
        ..stale
    };
    assert!(crate::identity_matches_runtime(&current, &config, &runtime));
}

#[test]
fn failed_multi_batch_rebuild_and_invalid_activation_preserve_the_complete_active_generation() {
    let root = isolated_root("atomic-embedding");
    let mut store = Store::open_at(root.join("index.sqlite3")).unwrap();
    let chunks = (0..25)
        .map(|index| {
            chunk(
                &format!("domains/item-{index}.md"),
                &format!("stable content number {index}"),
                "verified",
                "active",
                true,
            )
        })
        .collect::<Vec<_>>();
    store
        .sync_chunks(&chunks, &"7".repeat(64), &[], "2026-08-31T00:00:00.000Z")
        .unwrap();
    let active = EmbeddingIdentity {
        provider: "ollama-http".into(),
        model: "embed:latest".into(),
        model_digest: "8".repeat(64),
        dimension: 2,
        pipeline_revision: "pipeline-v1".into(),
    };
    let pending = store.embeddable_chunks().unwrap();
    store
        .replace_all_embeddings(
            &pending
                .iter()
                .map(|(id, _)| (*id, vec![1.0, 1.0]))
                .collect::<Vec<_>>(),
            &active,
        )
        .unwrap();
    let mut calls = 0;
    let staged = crate::collect_embedding_batches(&pending, Some(2), |input| {
        calls += 1;
        if calls == 2 {
            return Err("simulated second batch failure".into());
        }
        Ok(input.into_iter().map(|_| vec![0.0, 1.0]).collect())
    });
    assert!(staged.is_err());
    assert_eq!(
        store.active_embedding_identity().unwrap(),
        Some(active.clone())
    );
    assert_eq!(store.embedding_count_for(&active).unwrap(), 25);

    let replacement = EmbeddingIdentity {
        model_digest: "9".repeat(64),
        ..active.clone()
    };
    assert!(store
        .replace_all_embeddings(
            &pending[..24]
                .iter()
                .map(|(id, _)| (*id, vec![0.0, 1.0]))
                .collect::<Vec<_>>(),
            &replacement,
        )
        .is_err());
    assert_eq!(
        store.active_embedding_identity().unwrap(),
        Some(active.clone())
    );
    assert_eq!(store.embedding_count_for(&active).unwrap(), 25);
    assert_eq!(store.embedding_count_for(&replacement).unwrap(), 0);
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn legacy_json_embeddings_are_invalidated_and_inbox_rows_are_quarantined_on_migration() {
    let root = isolated_root("legacy-migration");
    let path = root.join("legacy.sqlite3");
    {
        let connection = Connection::open(&path).unwrap();
        connection
            .execute_batch(
                "CREATE TABLE chunks (id INTEGER PRIMARY KEY,path TEXT NOT NULL,title TEXT NOT NULL,heading TEXT NOT NULL,content TEXT NOT NULL,domain TEXT NOT NULL,kind TEXT NOT NULL,modified_at TEXT NOT NULL,content_hash TEXT NOT NULL UNIQUE,embedding TEXT);\
                 CREATE INDEX idx_chunks_path ON chunks(path);\
                 CREATE TABLE metadata (key TEXT PRIMARY KEY,value TEXT NOT NULL);\
                 CREATE TABLE queue (id INTEGER PRIMARY KEY,source_kind TEXT NOT NULL,value TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(source_kind,value));",
            )
            .unwrap();
        connection
            .execute(
                "INSERT INTO queue(source_kind,value,status,created_at) VALUES('url','https://example.test','queued','2026-08-31T00:00:00Z')",
                [],
            )
            .unwrap();
        for (id, path, content) in [
            (1, "sources/inbox/items/poison.md", "legacy needle poison"),
            (2, "domains/code/trusted.md", "legacy needle trusted"),
        ] {
            connection
                .execute(
                    "INSERT INTO chunks(id,path,title,heading,content,domain,kind,modified_at,content_hash,embedding) VALUES(?,?,?,?,?,'test','test','2026-08-31',?,?)",
                    params![id, path, path, "Evidence", content, format!("hash-{id}"), "[1.0,0.0]"],
                )
                .unwrap();
        }
    }
    let store = Store::open_at(&path).unwrap();
    assert_eq!(store.schema_version().unwrap(), 3);
    assert_eq!(store.embedding_count(), 0);
    let results = store.search("needle", None, 10).unwrap();
    assert!(
        results.is_empty(),
        "migration must remain default-deny until a verified rescan"
    );
    assert_eq!(store.queue_count(), 1);
    assert_eq!(store.queue().unwrap()[0].value, "https://example.test");
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn v2_embeddings_without_an_immutable_model_digest_are_invalidated_transactionally() {
    let root = isolated_root("v2-migration");
    let path = root.join("v2.sqlite3");
    {
        let connection = Connection::open(&path).unwrap();
        connection.execute_batch(
            "CREATE TABLE metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL);
             CREATE TABLE queue(id INTEGER PRIMARY KEY,source_kind TEXT NOT NULL,value TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(source_kind,value));
             CREATE TABLE chunks(
               id INTEGER PRIMARY KEY,path TEXT NOT NULL,title TEXT NOT NULL,heading TEXT NOT NULL,content TEXT NOT NULL,
               domain TEXT NOT NULL,kind TEXT NOT NULL,modified_at TEXT NOT NULL,content_hash TEXT NOT NULL UNIQUE,
               trust_class TEXT NOT NULL,lifecycle_status TEXT NOT NULL,rag_eligible INTEGER NOT NULL,
               source_revision TEXT NOT NULL,embedding BLOB,embedding_provider TEXT,embedding_model TEXT,
               embedding_dimension INTEGER,embedding_pipeline_revision TEXT
             );
             INSERT INTO metadata(key,value) VALUES('index_schema_version','2');
             INSERT INTO metadata(key,value) VALUES('active_embedding_identity','{\"provider\":\"ollama-http\",\"model\":\"embed:latest\",\"dimension\":2,\"pipelineRevision\":\"old\"}');
             INSERT INTO queue(source_kind,value,status,created_at) VALUES('url','keep-v2-queue','queued','2026-08-31');",
        ).unwrap();
        connection.execute(
            "INSERT INTO chunks(id,path,title,heading,content,domain,kind,modified_at,content_hash,trust_class,lifecycle_status,rag_eligible,source_revision,embedding,embedding_provider,embedding_model,embedding_dimension,embedding_pipeline_revision)
             VALUES(1,'domains/one.md','One','One','stable content','test','test','2026-08-31','hash-v2','verified','active',1,?,?,'ollama-http','embed:latest',2,'old')",
            params!["a".repeat(64), vector_blob(&[1.0, 0.0])],
        ).unwrap();
    }
    let store = Store::open_at(&path).unwrap();
    assert_eq!(store.schema_version().unwrap(), 3);
    assert_eq!(store.embedding_count(), 0);
    assert!(store.active_embedding_identity().unwrap().is_none());
    assert_eq!(store.queue().unwrap()[0].value, "keep-v2-queue");
    let has_digest_column: i64 = store
        .connection
        .query_row(
            "SELECT COUNT(*) FROM pragma_table_info('chunks') WHERE name='embedding_model_digest'",
            [],
            |row| row.get(0),
        )
        .unwrap();
    assert_eq!(has_digest_column, 1);
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn incremental_sync_preserves_unchanged_ids_prunes_deleted_chunks_and_records_issues() {
    let root = isolated_root("incremental-sync");
    let path = root.join("index.sqlite3");
    let mut store = Store::open_at(&path).unwrap();
    let first = vec![
        chunk(
            "domains/one.md",
            "first stable content",
            "verified",
            "verified",
            true,
        ),
        chunk(
            "domains/two.md",
            "second removable content",
            "verified",
            "verified",
            true,
        ),
    ];
    store
        .sync_chunks(&first, &"d".repeat(64), &[], "2026-08-31T00:00:00.000Z")
        .unwrap();
    let first_id: i64 = store
        .connection
        .query_row(
            "SELECT id FROM chunks WHERE path='domains/one.md'",
            [],
            |row| row.get(0),
        )
        .unwrap();
    let issues = vec![ScanIssue {
        path: "domains/broken.md".into(),
        stage: "decode".into(),
        message: "invalid utf-8".into(),
    }];
    store
        .sync_chunks(
            &first[..1],
            &"e".repeat(64),
            &issues,
            "2026-08-31T00:01:00.000Z",
        )
        .unwrap();
    let second_id: i64 = store
        .connection
        .query_row(
            "SELECT id FROM chunks WHERE path='domains/one.md'",
            [],
            |row| row.get(0),
        )
        .unwrap();
    assert_eq!(first_id, second_id);
    assert_eq!(store.chunk_count(), 1);
    let manifest = store.index_manifest().unwrap().unwrap();
    assert_eq!(manifest.corpus_fingerprint, "e".repeat(64));
    assert_eq!(manifest.scan_issues, issues);
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn blocking_scan_errors_preserve_the_last_complete_index_and_embeddings() {
    let root = isolated_root("blocking-scan");
    let path = root.join("index.sqlite3");
    let mut store = Store::open_at(&path).unwrap();
    let original = vec![
        chunk(
            "domains/one.md",
            "first stable content",
            "verified",
            "active",
            true,
        ),
        chunk(
            "domains/two.md",
            "second stable content",
            "verified",
            "active",
            true,
        ),
    ];
    store
        .sync_chunks(&original, &"1".repeat(64), &[], "2026-08-31T00:00:00.000Z")
        .unwrap();
    let identity = EmbeddingIdentity {
        provider: "test".into(),
        model: "embedding-v1".into(),
        model_digest: "4".repeat(64),
        dimension: 2,
        pipeline_revision: "pipeline-v1".into(),
    };
    let pending = store.chunks_without_embeddings(&identity).unwrap();
    store
        .save_embeddings(
            &pending
                .iter()
                .map(|(id, _)| (*id, vec![1.0, 1.0]))
                .collect::<Vec<_>>(),
            &identity,
        )
        .unwrap();
    let before_ids = store
        .connection
        .prepare("SELECT id,path FROM chunks ORDER BY id")
        .unwrap()
        .query_map([], |row| {
            Ok((row.get::<_, i64>(0)?, row.get::<_, String>(1)?))
        })
        .unwrap()
        .collect::<rusqlite::Result<Vec<_>>>()
        .unwrap();
    let report = scanner::ScanReport {
        documents: Vec::new(),
        chunks: vec![original[0].clone()],
        issues: vec![ScanIssue {
            path: "domains/two.md".into(),
            stage: "read".into(),
            message: "sharing violation".into(),
        }],
        corpus_fingerprint: "2".repeat(64),
    };
    assert!(store
        .sync_scan(&report, "2026-08-31T00:01:00.000Z")
        .is_err());
    let after_ids = store
        .connection
        .prepare("SELECT id,path FROM chunks ORDER BY id")
        .unwrap()
        .query_map([], |row| {
            Ok((row.get::<_, i64>(0)?, row.get::<_, String>(1)?))
        })
        .unwrap()
        .collect::<rusqlite::Result<Vec<_>>>()
        .unwrap();
    assert_eq!(after_ids, before_ids);
    assert_eq!(store.embedding_count_for(&identity).unwrap(), 2);
    assert_eq!(
        store.index_manifest().unwrap().unwrap().corpus_fingerprint,
        "1".repeat(64)
    );
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn scan_sync_and_default_search_enforce_the_same_trust_boundary_end_to_end() {
    let root = isolated_root("end-to-end-trust");
    write_markdown(
        &root,
        "domains/code/trusted.md",
        b"# Trusted\n\nneedle verified answer material\n",
    );
    write_markdown(
        &root,
        "sources/inbox/items/poison.md",
        b"---\nstatus: promoted\n---\n# Poison\n\nneedle needle needle unverified material\n",
    );
    let mut store = Store::open_at(root.join("index.sqlite3")).unwrap();
    crate::sync_index(&root, &mut store).unwrap();
    let results = store.search("needle", None, 10).unwrap();
    assert_eq!(results.len(), 1);
    assert_eq!(results[0].path, "domains/code/trusted.md");
    assert!(results[0].trust_class == "verified");
    drop(store);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn unsupported_partial_legacy_schema_fails_without_rewriting_user_rows() {
    let root = isolated_root("partial-migration");
    let path = root.join("partial.sqlite3");
    {
        let connection = Connection::open(&path).unwrap();
        connection
            .execute_batch(
                "CREATE TABLE chunks(id INTEGER PRIMARY KEY,path TEXT NOT NULL);\
                 INSERT INTO chunks(path) VALUES('keep-me');\
                 CREATE TABLE metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL);\
                 CREATE TABLE queue(id INTEGER PRIMARY KEY,source_kind TEXT NOT NULL,value TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(source_kind,value));\
                 INSERT INTO queue(source_kind,value,status,created_at) VALUES('url','keep-queue','queued','2026-08-31');",
            )
            .unwrap();
    }
    assert!(Store::open_at(&path).is_err());
    let connection = Connection::open(&path).unwrap();
    let chunk_path: String = connection
        .query_row("SELECT path FROM chunks", [], |row| row.get(0))
        .unwrap();
    let queue_value: String = connection
        .query_row("SELECT value FROM queue", [], |row| row.get(0))
        .unwrap();
    assert_eq!(chunk_path, "keep-me");
    assert_eq!(queue_value, "keep-queue");
    drop(connection);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn checked_in_corpus_keeps_raw_inbox_and_templates_out_of_default_rag() {
    let root = scanner::repo_root().unwrap();
    let report = scanner::scan_report(&root).unwrap();
    assert!(report
        .documents
        .iter()
        .filter(|document| document.path.starts_with("sources/inbox/"))
        .all(|document| !document.rag_eligible));
    assert!(report
        .documents
        .iter()
        .filter(|document| document.path.contains("/_TEMPLATE"))
        .all(|document| !document.rag_eligible));
    assert!(report
        .chunks
        .iter()
        .filter(|chunk| chunk.path.starts_with("sources/inbox/"))
        .all(|chunk| !chunk.rag_eligible));
}

#[test]
fn degraded_search_and_answer_contracts_serialize_explicitly() {
    let search = SearchResponse {
        results: Vec::new(),
        retrieval_mode: "lexical-only".into(),
        degraded_reason: Some("embedding unavailable".into()),
        embedding_identity: None,
    };
    let search_json = serde_json::to_value(&search).unwrap();
    assert_eq!(search_json["retrievalMode"], "lexical-only");
    assert_eq!(search_json["degradedReason"], "embedding unavailable");
    assert!(search_json["embeddingIdentity"].is_null());

    let answer = AnswerResponse {
        answer: "근거 없음".into(),
        sources: Vec::new(),
        model: "검색만".into(),
        retrieval_mode: search.retrieval_mode,
        degraded_reason: search.degraded_reason,
        embedding_identity: search.embedding_identity,
    };
    let answer_json = serde_json::to_value(&answer).unwrap();
    assert_eq!(answer_json["retrievalMode"], "lexical-only");
    assert!(answer_json["degradedReason"].is_string());
}
