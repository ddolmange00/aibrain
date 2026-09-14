use crate::{
    models::{Chunk, EmbeddingIdentity, IndexManifest, QueueItem, ScanIssue, SearchResult},
    scanner::{ScanReport, SCANNER_REVISION},
};
use anyhow::{anyhow, bail, Context, Result};
use chrono::{DateTime, Utc};
use rusqlite::{
    params, types::ValueRef, Connection, OptionalExtension, Transaction, TransactionBehavior,
};
use sha2::{Digest, Sha256};
use std::{
    collections::{BTreeSet, HashMap, HashSet},
    fs,
    path::{Path, PathBuf},
};

const INDEX_SCHEMA_VERSION: u32 = 3;
const CHUNKS_V3: &str = "CREATE TABLE chunks (
    id INTEGER PRIMARY KEY,
    path TEXT NOT NULL,
    title TEXT NOT NULL,
    heading TEXT NOT NULL,
    content TEXT NOT NULL,
    domain TEXT NOT NULL,
    kind TEXT NOT NULL,
    modified_at TEXT NOT NULL,
    content_hash TEXT NOT NULL UNIQUE,
    trust_class TEXT NOT NULL,
    lifecycle_status TEXT NOT NULL,
    rag_eligible INTEGER NOT NULL CHECK(rag_eligible IN (0,1)),
    source_revision TEXT NOT NULL,
    embedding BLOB,
    embedding_provider TEXT,
    embedding_model TEXT,
    embedding_model_digest TEXT,
    embedding_dimension INTEGER CHECK(embedding_dimension IS NULL OR embedding_dimension > 0),
    embedding_pipeline_revision TEXT,
    CHECK(
      (embedding IS NULL AND embedding_provider IS NULL AND embedding_model IS NULL AND embedding_model_digest IS NULL AND embedding_dimension IS NULL AND embedding_pipeline_revision IS NULL)
      OR
      (embedding IS NOT NULL AND embedding_provider IS NOT NULL AND embedding_model IS NOT NULL AND embedding_model_digest IS NOT NULL AND embedding_dimension IS NOT NULL AND embedding_pipeline_revision IS NOT NULL)
    )
)";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RetrievalScope {
    TrustedOnly,
    All,
}

pub struct Store {
    pub connection: Connection,
}

impl Store {
    pub fn open() -> Result<Self> {
        Self::open_at(Self::db_path())
    }

    pub fn open_at(path: impl AsRef<Path>) -> Result<Self> {
        let path = path.as_ref();
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).context("aibrain 로컬 상태 폴더를 만들 수 없습니다")?;
        }
        let mut connection = Connection::open(path)?;
        connection.execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA foreign_keys=ON;
             CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
             CREATE TABLE IF NOT EXISTS queue (
               id INTEGER PRIMARY KEY,
               source_kind TEXT NOT NULL,
               value TEXT NOT NULL,
               status TEXT NOT NULL,
               created_at TEXT NOT NULL,
               UNIQUE(source_kind, value)
             );
             CREATE TABLE IF NOT EXISTS external_snapshots (
               snapshot_key TEXT PRIMARY KEY,
               body BLOB NOT NULL,
               accepted_at TEXT NOT NULL
             );",
        )?;
        migrate_chunks(&mut connection)?;
        Ok(Self { connection })
    }

    pub fn schema_version(&self) -> Result<u32> {
        self.connection
            .query_row(
                "SELECT value FROM metadata WHERE key='index_schema_version'",
                [],
                |row| row.get::<_, String>(0),
            )?
            .parse::<u32>()
            .context("색인 스키마 버전이 올바르지 않습니다")
    }

    pub fn external_snapshot(&self, key: &str) -> Result<Option<Vec<u8>>> {
        if key.is_empty() || key.len() > 128 {
            bail!("외부 스냅샷 키가 올바르지 않습니다");
        }
        Ok(self
            .connection
            .query_row(
                "SELECT body FROM external_snapshots WHERE snapshot_key=?",
                [key],
                |row| row.get(0),
            )
            .optional()?)
    }

    pub fn replace_external_snapshot(
        &mut self,
        key: &str,
        body: &[u8],
        accepted_at: &str,
    ) -> Result<()> {
        if key.is_empty() || key.len() > 128 || body.is_empty() || body.len() > 8 * 1024 * 1024 {
            bail!("외부 스냅샷 저장 계약이 올바르지 않습니다");
        }
        DateTime::parse_from_rfc3339(accepted_at).context("accepted_at must be RFC3339")?;
        let transaction = self.connection.transaction()?;
        transaction.execute(
            "INSERT INTO external_snapshots(snapshot_key,body,accepted_at) VALUES(?,?,?)
             ON CONFLICT(snapshot_key) DO UPDATE SET body=excluded.body,accepted_at=excluded.accepted_at",
            params![key, body, accepted_at],
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn compare_and_swap_external_snapshot(
        &mut self,
        key: &str,
        expected_body: Option<&[u8]>,
        body: &[u8],
        accepted_at: &str,
    ) -> Result<bool> {
        if key.is_empty()
            || key.len() > 128
            || body.is_empty()
            || body.len() > 8 * 1024 * 1024
            || expected_body.is_some_and(|value| value.is_empty() || value.len() > 8 * 1024 * 1024)
        {
            bail!("외부 스냅샷 CAS 계약이 올바르지 않습니다");
        }
        DateTime::parse_from_rfc3339(accepted_at).context("accepted_at must be RFC3339")?;

        let transaction = self
            .connection
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        let current = transaction
            .query_row(
                "SELECT body FROM external_snapshots WHERE snapshot_key=?",
                [key],
                |row| row.get::<_, Vec<u8>>(0),
            )
            .optional()?;
        if current.as_deref() != expected_body {
            transaction.rollback()?;
            return Ok(false);
        }
        transaction.execute(
            "INSERT INTO external_snapshots(snapshot_key,body,accepted_at) VALUES(?,?,?)
             ON CONFLICT(snapshot_key) DO UPDATE SET body=excluded.body,accepted_at=excluded.accepted_at",
            params![key, body, accepted_at],
        )?;
        transaction.commit()?;
        Ok(true)
    }

    pub fn sync_scan(&mut self, report: &ScanReport, indexed_at: &str) -> Result<()> {
        if report.has_blocking_issues() {
            bail!("walk/read 오류가 있는 불완전 스캔은 기존 색인을 교체할 수 없습니다");
        }
        self.sync_chunks_with_document_count(
            &report.chunks,
            &report.corpus_fingerprint,
            &report.issues,
            indexed_at,
            report.documents.len(),
        )
    }

    pub fn sync_chunks(
        &mut self,
        chunks: &[Chunk],
        corpus_fingerprint: &str,
        scan_issues: &[ScanIssue],
        indexed_at: &str,
    ) -> Result<()> {
        let document_count = chunks
            .iter()
            .map(|chunk| chunk.path.as_str())
            .collect::<BTreeSet<_>>()
            .len();
        self.sync_chunks_with_document_count(
            chunks,
            corpus_fingerprint,
            scan_issues,
            indexed_at,
            document_count,
        )
    }

    fn sync_chunks_with_document_count(
        &mut self,
        chunks: &[Chunk],
        corpus_fingerprint: &str,
        scan_issues: &[ScanIssue],
        indexed_at: &str,
        document_count: usize,
    ) -> Result<()> {
        validate_hex_digest(corpus_fingerprint, "corpus fingerprint")?;
        DateTime::parse_from_rfc3339(indexed_at).context("indexed_at must be RFC3339")?;
        let mut incoming_hashes = HashSet::with_capacity(chunks.len());
        let transaction = self.connection.transaction()?;
        let existing_hashes = {
            let mut statement = transaction.prepare("SELECT content_hash FROM chunks")?;
            let values = statement
                .query_map([], |row| row.get::<_, String>(0))?
                .collect::<rusqlite::Result<Vec<_>>>()?;
            values
        };
        {
            let mut statement = transaction.prepare(
                "INSERT INTO chunks(
                   path,title,heading,content,domain,kind,modified_at,content_hash,
                   trust_class,lifecycle_status,rag_eligible,source_revision
                 ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
                 ON CONFLICT(content_hash) DO UPDATE SET
                   path=excluded.path,title=excluded.title,heading=excluded.heading,
                   content=excluded.content,domain=excluded.domain,kind=excluded.kind,
                   modified_at=excluded.modified_at,trust_class=excluded.trust_class,
                   lifecycle_status=excluded.lifecycle_status,rag_eligible=excluded.rag_eligible,
                   source_revision=excluded.source_revision",
            )?;
            for chunk in chunks {
                validate_chunk(chunk)?;
                let hash = chunk_hash(chunk);
                if !incoming_hashes.insert(hash.clone()) {
                    bail!(
                        "스캔 결과에 중복 청크 해시가 있습니다: {} > {}",
                        chunk.path,
                        chunk.heading
                    );
                }
                statement.execute(params![
                    chunk.path,
                    chunk.title,
                    chunk.heading,
                    chunk.content,
                    chunk.domain,
                    chunk.kind,
                    chunk.modified_at,
                    hash,
                    chunk.trust_class,
                    chunk.lifecycle_status,
                    i64::from(chunk.rag_eligible),
                    chunk.source_revision,
                ])?;
            }
        }
        {
            let mut delete = transaction.prepare("DELETE FROM chunks WHERE content_hash=?")?;
            for hash in existing_hashes {
                if !incoming_hashes.contains(&hash) {
                    delete.execute([hash])?;
                }
            }
        }
        set_metadata(
            &transaction,
            "index_schema_version",
            &INDEX_SCHEMA_VERSION.to_string(),
        )?;
        set_metadata(&transaction, "scanner_revision", SCANNER_REVISION)?;
        set_metadata(&transaction, "corpus_fingerprint", corpus_fingerprint)?;
        set_metadata(&transaction, "indexed_at", indexed_at)?;
        set_metadata(&transaction, "document_count", &document_count.to_string())?;
        set_metadata(&transaction, "chunk_count", &chunks.len().to_string())?;
        set_metadata(
            &transaction,
            "scan_issues_json",
            &serde_json::to_string(scan_issues)?,
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn replace_chunks(&mut self, chunks: &[Chunk]) -> Result<()> {
        let mut records = chunks.iter().map(chunk_hash).collect::<Vec<_>>();
        records.sort();
        let fingerprint = format!("{:x}", Sha256::digest(records.join("\n").as_bytes()));
        self.sync_chunks(chunks, &fingerprint, &[], &Utc::now().to_rfc3339())
    }

    pub fn index_manifest(&self) -> Result<Option<IndexManifest>> {
        let Some(corpus_fingerprint) = self.metadata("corpus_fingerprint")? else {
            return Ok(None);
        };
        Ok(Some(IndexManifest {
            schema_version: self.schema_version()?,
            scanner_revision: self.metadata_required("scanner_revision")?,
            corpus_fingerprint,
            indexed_at: self.metadata_required("indexed_at")?,
            document_count: parse_metadata_usize(
                &self.metadata_required("document_count")?,
                "document_count",
            )?,
            chunk_count: parse_metadata_usize(
                &self.metadata_required("chunk_count")?,
                "chunk_count",
            )?,
            scan_issues: serde_json::from_str(&self.metadata_required("scan_issues_json")?)
                .context("scan issue metadata is malformed")?,
        }))
    }

    pub fn index_matches(&self, corpus_fingerprint: &str) -> Result<bool> {
        Ok(self
            .index_manifest()?
            .map(|manifest| {
                manifest.schema_version == INDEX_SCHEMA_VERSION
                    && manifest.scanner_revision == SCANNER_REVISION
                    && manifest.corpus_fingerprint == corpus_fingerprint
                    && manifest.chunk_count == self.chunk_count()
            })
            .unwrap_or(false))
    }

    pub fn chunks_without_embeddings(
        &self,
        identity: &EmbeddingIdentity,
    ) -> Result<Vec<(i64, String)>> {
        validate_identity(identity)?;
        let mut statement = self.connection.prepare(
            "SELECT id,content FROM chunks
             WHERE rag_eligible=1 AND (
               embedding IS NULL OR embedding_provider<>? OR embedding_model<>?
               OR embedding_model_digest<>? OR embedding_dimension<>? OR embedding_pipeline_revision<>?
             ) ORDER BY id",
        )?;
        let rows = statement
            .query_map(
                params![
                    identity.provider,
                    identity.model,
                    identity.model_digest,
                    identity.dimension as i64,
                    identity.pipeline_revision
                ],
                |row| Ok((row.get(0)?, row.get(1)?)),
            )?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(rows)
    }

    pub fn embeddable_chunks(&self) -> Result<Vec<(i64, String)>> {
        let mut statement = self
            .connection
            .prepare("SELECT id,content FROM chunks WHERE rag_eligible=1 ORDER BY id")?;
        let values = statement
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(values)
    }

    pub fn active_embedding_identity(&self) -> Result<Option<EmbeddingIdentity>> {
        self.metadata("active_embedding_identity")?
            .map(|raw| {
                let identity: EmbeddingIdentity =
                    serde_json::from_str(&raw).context("active embedding identity is malformed")?;
                validate_identity(&identity)?;
                Ok(identity)
            })
            .transpose()
    }

    pub fn clear_embeddings(&mut self) -> Result<()> {
        let transaction = self.connection.transaction()?;
        transaction.execute(
            "UPDATE chunks SET embedding=NULL,embedding_provider=NULL,embedding_model=NULL,
             embedding_model_digest=NULL,embedding_dimension=NULL,embedding_pipeline_revision=NULL",
            [],
        )?;
        transaction.execute(
            "DELETE FROM metadata WHERE key='active_embedding_identity'",
            [],
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn save_embeddings(
        &mut self,
        values: &[(i64, Vec<f32>)],
        identity: &EmbeddingIdentity,
    ) -> Result<()> {
        validate_identity(identity)?;
        if values.is_empty() {
            return Ok(());
        }
        let transaction = self.connection.transaction()?;
        {
            let mut statement = transaction.prepare(
                "UPDATE chunks SET embedding=?,embedding_provider=?,embedding_model=?,
                 embedding_model_digest=?,embedding_dimension=?,embedding_pipeline_revision=?
                 WHERE id=? AND rag_eligible=1",
            )?;
            for (id, vector) in values {
                let encoded = encode_normalized_vector(vector, identity.dimension)?;
                let changed = statement.execute(params![
                    encoded,
                    identity.provider,
                    identity.model,
                    identity.model_digest,
                    identity.dimension as i64,
                    identity.pipeline_revision,
                    id,
                ])?;
                if changed != 1 {
                    bail!("임베딩 대상 청크가 없거나 신뢰 범위 밖입니다: {id}");
                }
            }
        }
        set_metadata(
            &transaction,
            "active_embedding_identity",
            &serde_json::to_string(identity)?,
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn replace_all_embeddings(
        &mut self,
        values: &[(i64, Vec<f32>)],
        identity: &EmbeddingIdentity,
    ) -> Result<()> {
        validate_identity(identity)?;
        let eligible_ids = {
            let mut statement = self
                .connection
                .prepare("SELECT id FROM chunks WHERE rag_eligible=1 ORDER BY id")?;
            let ids = statement
                .query_map([], |row| row.get::<_, i64>(0))?
                .collect::<rusqlite::Result<BTreeSet<_>>>()?;
            ids
        };
        let incoming_ids = values.iter().map(|(id, _)| *id).collect::<BTreeSet<_>>();
        if incoming_ids.len() != values.len() || incoming_ids != eligible_ids {
            bail!("원자 임베딩 교체는 현재 신뢰 청크 전체를 정확히 한 번 포함해야 합니다");
        }
        let encoded = values
            .iter()
            .map(|(id, vector)| Ok((*id, encode_normalized_vector(vector, identity.dimension)?)))
            .collect::<Result<Vec<_>>>()?;
        let transaction = self.connection.transaction()?;
        transaction.execute(
            "UPDATE chunks SET embedding=NULL,embedding_provider=NULL,embedding_model=NULL,
             embedding_model_digest=NULL,embedding_dimension=NULL,embedding_pipeline_revision=NULL",
            [],
        )?;
        {
            let mut statement = transaction.prepare(
                "UPDATE chunks SET embedding=?,embedding_provider=?,embedding_model=?,
                 embedding_model_digest=?,embedding_dimension=?,embedding_pipeline_revision=?
                 WHERE id=? AND rag_eligible=1",
            )?;
            for (id, vector) in encoded {
                if statement.execute(params![
                    vector,
                    identity.provider,
                    identity.model,
                    identity.model_digest,
                    identity.dimension as i64,
                    identity.pipeline_revision,
                    id,
                ])? != 1
                {
                    bail!("원자 임베딩 교체 대상이 사라졌습니다: {id}");
                }
            }
        }
        set_metadata(
            &transaction,
            "active_embedding_identity",
            &serde_json::to_string(identity)?,
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn search(
        &self,
        query: &str,
        query_embedding: Option<(&[f32], &EmbeddingIdentity)>,
        limit: usize,
    ) -> Result<Vec<SearchResult>> {
        self.search_with_scope(query, query_embedding, limit, RetrievalScope::TrustedOnly)
    }

    pub fn search_with_scope(
        &self,
        query: &str,
        query_embedding: Option<(&[f32], &EmbeddingIdentity)>,
        limit: usize,
        scope: RetrievalScope,
    ) -> Result<Vec<SearchResult>> {
        if let Some((vector, identity)) = query_embedding {
            validate_identity(identity)?;
            if vector.len() != identity.dimension || vector.iter().any(|value| !value.is_finite()) {
                bail!("질의 임베딩이 선언된 identity와 일치하지 않습니다");
            }
        }
        let terms: Vec<String> = query
            .to_lowercase()
            .split_whitespace()
            .filter(|term| term.chars().count() > 1)
            .map(str::to_string)
            .collect();
        let include_all = i64::from(scope == RetrievalScope::All);
        let mut statement = self.connection.prepare(
            "SELECT id,path,title,heading,content,domain,kind,embedding,
                    trust_class,lifecycle_status,embedding_provider,embedding_model,
                    embedding_model_digest,embedding_dimension,embedding_pipeline_revision
             FROM chunks WHERE (?=1 OR rag_eligible=1)",
        )?;
        let mut rows = statement.query([include_all])?;
        let mut results = Vec::new();
        while let Some(row) = rows.next()? {
            let title: String = row.get(2)?;
            let heading: String = row.get(3)?;
            let content: String = row.get(4)?;
            let path: String = row.get(1)?;
            let haystack = format!("{} {} {} {}", path, title, heading, content).to_lowercase();
            let mut lexical = 0.0;
            for term in &terms {
                if title.to_lowercase().contains(term) {
                    lexical += 2.5;
                }
                if heading.to_lowercase().contains(term) {
                    lexical += 2.0;
                }
                lexical += haystack.matches(term).count().min(5) as f64 * 0.35;
            }
            let semantic = if let Some((query_vector, identity)) = query_embedding {
                let row_identity_matches = row.get::<_, Option<String>>(10)?.as_deref()
                    == Some(identity.provider.as_str())
                    && row.get::<_, Option<String>>(11)?.as_deref()
                        == Some(identity.model.as_str())
                    && row.get::<_, Option<String>>(12)?.as_deref()
                        == Some(identity.model_digest.as_str())
                    && row.get::<_, Option<i64>>(13)? == Some(identity.dimension as i64)
                    && row.get::<_, Option<String>>(14)?.as_deref()
                        == Some(identity.pipeline_revision.as_str());
                if row_identity_matches {
                    match row.get_ref(7)? {
                        ValueRef::Blob(bytes) => cosine(
                            query_vector,
                            &decode_vector(bytes, identity.dimension)
                                .context("저장된 임베딩 BLOB이 손상되었습니다")?,
                        ),
                        ValueRef::Null => 0.0,
                        _ => bail!("저장된 임베딩 형식이 BLOB이 아닙니다"),
                    }
                } else {
                    0.0
                }
            } else {
                0.0
            };
            let score = semantic * 6.0 + lexical;
            if score <= 0.0 {
                continue;
            }
            results.push(SearchResult {
                id: row.get(0)?,
                path,
                title,
                heading,
                snippet: content.chars().take(420).collect(),
                score,
                domain: row.get(5)?,
                kind: row.get(6)?,
                trust_class: row.get(8)?,
                lifecycle_status: row.get(9)?,
            });
        }
        results.sort_by(|left, right| {
            right
                .score
                .total_cmp(&left.score)
                .then_with(|| left.path.cmp(&right.path))
                .then_with(|| left.heading.cmp(&right.heading))
        });
        results.truncate(limit.min(100));
        Ok(results)
    }

    pub fn chunk_content(&self, id: i64) -> Result<String> {
        self.connection
            .query_row("SELECT content FROM chunks WHERE id=?", [id], |row| {
                row.get(0)
            })
            .context("검색 근거 원문을 읽을 수 없습니다")
    }

    pub fn indexed_at(&self) -> Option<String> {
        self.metadata("indexed_at").ok().flatten()
    }

    pub fn chunk_count(&self) -> usize {
        count(&self.connection, "SELECT COUNT(*) FROM chunks")
    }

    pub fn trusted_chunk_count(&self) -> usize {
        count(
            &self.connection,
            "SELECT COUNT(*) FROM chunks WHERE rag_eligible=1",
        )
    }

    pub fn excluded_chunk_count(&self) -> usize {
        count(
            &self.connection,
            "SELECT COUNT(*) FROM chunks WHERE rag_eligible=0",
        )
    }

    pub fn embedding_count(&self) -> usize {
        count(
            &self.connection,
            "SELECT COUNT(*) FROM chunks WHERE rag_eligible=1 AND embedding IS NOT NULL",
        )
    }

    pub fn embedding_count_for(&self, identity: &EmbeddingIdentity) -> Result<usize> {
        validate_identity(identity)?;
        Ok(self.connection.query_row(
            "SELECT COUNT(*) FROM chunks WHERE rag_eligible=1 AND embedding IS NOT NULL
             AND embedding_provider=? AND embedding_model=? AND embedding_dimension=?
             AND embedding_model_digest=? AND embedding_pipeline_revision=?",
            params![
                identity.provider,
                identity.model,
                identity.dimension as i64,
                identity.model_digest,
                identity.pipeline_revision
            ],
            |row| row.get::<_, i64>(0),
        )? as usize)
    }

    pub fn queue_count(&self) -> usize {
        count(
            &self.connection,
            "SELECT COUNT(*) FROM queue WHERE status='queued'",
        )
    }

    pub fn enqueue(&self, source_kind: &str, value: &str) -> Result<()> {
        self.connection.execute(
            "INSERT INTO queue(source_kind,value,status,created_at)
             VALUES(?,?,'queued',?) ON CONFLICT(source_kind,value) DO NOTHING",
            params![source_kind, value.trim(), Utc::now().to_rfc3339()],
        )?;
        Ok(())
    }

    pub fn queue(&self) -> Result<Vec<QueueItem>> {
        let mut statement = self
            .connection
            .prepare("SELECT id,source_kind,value,status,created_at FROM queue ORDER BY id DESC")?;
        let values = statement
            .query_map([], |row| {
                Ok(QueueItem {
                    id: row.get(0)?,
                    source_kind: row.get(1)?,
                    value: row.get(2)?,
                    status: row.get(3)?,
                    created_at: row.get(4)?,
                })
            })?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(values)
    }

    pub fn db_path() -> PathBuf {
        dirs::data_local_dir()
            .unwrap_or_else(std::env::temp_dir)
            .join("aibrain")
            .join("desktop.sqlite3")
    }

    fn metadata(&self, key: &str) -> Result<Option<String>> {
        Ok(self
            .connection
            .query_row("SELECT value FROM metadata WHERE key=?", [key], |row| {
                row.get(0)
            })
            .optional()?)
    }

    fn metadata_required(&self, key: &str) -> Result<String> {
        self.metadata(key)?
            .ok_or_else(|| anyhow!("index metadata is missing: {key}"))
    }
}

fn migrate_chunks(connection: &mut Connection) -> Result<()> {
    let exists = connection.query_row(
        "SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='chunks')",
        [],
        |row| row.get::<_, i64>(0),
    )? == 1;
    if !exists {
        let transaction = connection.transaction()?;
        transaction.execute_batch(CHUNKS_V3)?;
        create_chunk_indexes(&transaction)?;
        set_metadata(
            &transaction,
            "index_schema_version",
            &INDEX_SCHEMA_VERSION.to_string(),
        )?;
        transaction.commit()?;
        return Ok(());
    }
    let columns = {
        let mut statement = connection.prepare("PRAGMA table_info(chunks)")?;
        let values = statement
            .query_map([], |row| {
                Ok((row.get::<_, String>(1)?, row.get::<_, String>(2)?))
            })?
            .collect::<rusqlite::Result<HashMap<_, _>>>()?;
        values
    };
    if columns.contains_key("trust_class") {
        let required = [
            "rag_eligible",
            "source_revision",
            "embedding_provider",
            "embedding_model",
            "embedding_dimension",
            "embedding_pipeline_revision",
        ];
        if required.iter().any(|column| !columns.contains_key(*column)) {
            bail!("지원하지 않는 부분 색인 마이그레이션 상태입니다");
        }
        if !columns
            .get("embedding")
            .map(|kind| kind.eq_ignore_ascii_case("BLOB"))
            .unwrap_or(false)
        {
            bail!("색인 embedding 열은 BLOB이어야 합니다");
        }
        let declared_version = connection
            .query_row(
                "SELECT value FROM metadata WHERE key='index_schema_version'",
                [],
                |row| row.get::<_, String>(0),
            )
            .optional()?;
        if columns.contains_key("embedding_model_digest") {
            if declared_version.as_deref() != Some("3") {
                bail!("색인 v3 스키마 선언이 없거나 지원되지 않습니다");
            }
            let transaction = connection.transaction()?;
            create_chunk_indexes(&transaction)?;
            transaction.commit()?;
            return Ok(());
        }
        if declared_version.as_deref() != Some("2") {
            bail!("색인 v2 스키마 선언이 없거나 지원되지 않습니다");
        }
        let transaction = connection.transaction()?;
        transaction.execute_batch(
            "ALTER TABLE chunks ADD COLUMN embedding_model_digest TEXT;
             UPDATE chunks SET embedding=NULL,embedding_provider=NULL,embedding_model=NULL,
               embedding_model_digest=NULL,embedding_dimension=NULL,embedding_pipeline_revision=NULL;
             DROP INDEX IF EXISTS idx_chunks_embedding_identity;",
        )?;
        transaction.execute(
            "DELETE FROM metadata WHERE key='active_embedding_identity'",
            [],
        )?;
        set_metadata(&transaction, "index_schema_version", "3")?;
        create_chunk_indexes(&transaction)?;
        transaction.commit()?;
        return Ok(());
    }
    let legacy_required = [
        "id",
        "path",
        "title",
        "heading",
        "content",
        "domain",
        "kind",
        "modified_at",
        "content_hash",
        "embedding",
    ];
    if legacy_required
        .iter()
        .any(|column| !columns.contains_key(*column))
    {
        bail!("지원하지 않는 레거시 색인 스키마입니다");
    }
    let transaction = connection.transaction()?;
    transaction.execute_batch(
        "ALTER TABLE chunks RENAME TO chunks_legacy_v1;
         DROP INDEX IF EXISTS idx_chunks_path;",
    )?;
    transaction.execute_batch(CHUNKS_V3)?;
    transaction.execute_batch(
        "INSERT INTO chunks(
           id,path,title,heading,content,domain,kind,modified_at,content_hash,
           trust_class,lifecycle_status,rag_eligible,source_revision
         )
         SELECT id,path,title,heading,content,domain,kind,modified_at,content_hash,
           'untrusted',
           'migration-pending',
           0,
           content_hash
         FROM chunks_legacy_v1;
         DROP TABLE chunks_legacy_v1;",
    )?;
    create_chunk_indexes(&transaction)?;
    set_metadata(
        &transaction,
        "index_schema_version",
        &INDEX_SCHEMA_VERSION.to_string(),
    )?;
    transaction.execute(
        "DELETE FROM metadata WHERE key='active_embedding_identity'",
        [],
    )?;
    transaction.commit()?;
    Ok(())
}

fn create_chunk_indexes(transaction: &Transaction<'_>) -> Result<()> {
    transaction.execute_batch(
        "CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path);
         CREATE INDEX IF NOT EXISTS idx_chunks_rag ON chunks(rag_eligible,path);
         CREATE INDEX IF NOT EXISTS idx_chunks_embedding_identity ON chunks(
           embedding_provider,embedding_model,embedding_model_digest,embedding_dimension,embedding_pipeline_revision
         );",
    )?;
    Ok(())
}

fn set_metadata(transaction: &Transaction<'_>, key: &str, value: &str) -> Result<()> {
    transaction.execute(
        "INSERT INTO metadata(key,value) VALUES(?,?)
         ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        params![key, value],
    )?;
    Ok(())
}

fn validate_hex_digest(value: &str, label: &str) -> Result<()> {
    if value.len() != 64 || !value.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        bail!("{label} must be a 64-character hexadecimal digest");
    }
    Ok(())
}

fn validate_chunk(chunk: &Chunk) -> Result<()> {
    if chunk.path.is_empty()
        || chunk.title.is_empty()
        || chunk.heading.is_empty()
        || chunk.content.is_empty()
        || chunk.trust_class.is_empty()
        || chunk.lifecycle_status.is_empty()
    {
        bail!("청크 필수 필드가 비어 있습니다");
    }
    validate_hex_digest(&chunk.source_revision, "source revision")?;
    Ok(())
}

fn validate_identity(identity: &EmbeddingIdentity) -> Result<()> {
    if identity.provider.trim().is_empty()
        || identity.model.trim().is_empty()
        || validate_hex_digest(&identity.model_digest, "embedding model digest").is_err()
        || identity.pipeline_revision.trim().is_empty()
        || identity.dimension == 0
        || identity.dimension > 65_536
    {
        bail!("임베딩 identity가 올바르지 않습니다");
    }
    Ok(())
}

fn chunk_hash(chunk: &Chunk) -> String {
    format!(
        "{:x}",
        Sha256::digest(format!("{}\n{}\n{}", chunk.path, chunk.heading, chunk.content).as_bytes())
    )
}

fn encode_normalized_vector(vector: &[f32], dimension: usize) -> Result<Vec<u8>> {
    if vector.len() != dimension || vector.iter().any(|value| !value.is_finite()) {
        bail!("임베딩 벡터 차원 또는 값이 identity와 일치하지 않습니다");
    }
    let norm = vector
        .iter()
        .map(|value| (*value as f64) * (*value as f64))
        .sum::<f64>()
        .sqrt();
    if norm == 0.0 || !norm.is_finite() {
        bail!("0 또는 비정상 임베딩 벡터는 저장할 수 없습니다");
    }
    let mut bytes = Vec::with_capacity(dimension * 4);
    for value in vector {
        bytes.extend_from_slice(&((*value as f64 / norm) as f32).to_le_bytes());
    }
    Ok(bytes)
}

fn decode_vector(bytes: &[u8], dimension: usize) -> Result<Vec<f32>> {
    if bytes.len() != dimension * 4 {
        bail!("임베딩 BLOB 길이가 선언된 차원과 일치하지 않습니다");
    }
    let mut vector = Vec::with_capacity(dimension);
    for part in bytes.chunks_exact(4) {
        let value = f32::from_le_bytes(part.try_into().unwrap());
        if !value.is_finite() {
            bail!("임베딩 BLOB에 비정상 값이 있습니다");
        }
        vector.push(value);
    }
    Ok(vector)
}

fn count(connection: &Connection, sql: &str) -> usize {
    connection
        .query_row(sql, [], |row| row.get::<_, i64>(0))
        .unwrap_or(0) as usize
}

fn parse_metadata_usize(value: &str, label: &str) -> Result<usize> {
    value
        .parse::<usize>()
        .with_context(|| format!("index metadata is malformed: {label}"))
}

fn cosine(left: &[f32], right: &[f32]) -> f64 {
    if left.len() != right.len() || left.is_empty() {
        return 0.0;
    }
    let mut dot = 0.0f64;
    let mut left_norm = 0.0f64;
    let mut right_norm = 0.0f64;
    for (x, y) in left.iter().zip(right) {
        let x = *x as f64;
        let y = *y as f64;
        dot += x * y;
        left_norm += x * x;
        right_norm += y * y;
    }
    if left_norm == 0.0 || right_norm == 0.0 {
        0.0
    } else {
        dot / (left_norm.sqrt() * right_norm.sqrt())
    }
}
