use crate::models::{Chunk, QueueItem, SearchResult};
use anyhow::{Context, Result};
use chrono::Utc;
use rusqlite::{params, Connection};
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
};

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
        let connection = Connection::open(path)?;
        connection.execute_batch("PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS chunks (id INTEGER PRIMARY KEY, path TEXT NOT NULL, title TEXT NOT NULL, heading TEXT NOT NULL, content TEXT NOT NULL, domain TEXT NOT NULL, kind TEXT NOT NULL, modified_at TEXT NOT NULL, content_hash TEXT NOT NULL UNIQUE, embedding TEXT); CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path); CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS queue (id INTEGER PRIMARY KEY, source_kind TEXT NOT NULL, value TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(source_kind, value));")?;
        Ok(Self { connection })
    }

    pub fn replace_chunks(&mut self, chunks: &[Chunk]) -> Result<()> {
        let existing_embeddings: HashMap<String, String> = {
            let mut statement = self.connection.prepare(
                "SELECT content_hash, embedding FROM chunks WHERE embedding IS NOT NULL",
            )?;
            let rows = statement
                .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))?
                .collect::<rusqlite::Result<Vec<_>>>()?;
            rows.into_iter().collect()
        };
        let transaction = self.connection.transaction()?;
        transaction.execute("DELETE FROM chunks", [])?;
        {
            let mut statement = transaction.prepare("INSERT INTO chunks(path,title,heading,content,domain,kind,modified_at,content_hash,embedding) VALUES(?,?,?,?,?,?,?,?,?)")?;
            for chunk in chunks {
                let hash = format!(
                    "{:x}",
                    Sha256::digest(
                        format!("{}\n{}\n{}", chunk.path, chunk.heading, chunk.content).as_bytes()
                    )
                );
                let embedding = existing_embeddings.get(&hash);
                statement.execute(params![
                    chunk.path,
                    chunk.title,
                    chunk.heading,
                    chunk.content,
                    chunk.domain,
                    chunk.kind,
                    chunk.modified_at,
                    hash,
                    embedding
                ])?;
            }
        }
        transaction.execute("INSERT INTO metadata(key,value) VALUES('indexed_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [Utc::now().to_rfc3339()])?;
        transaction.commit()?;
        Ok(())
    }

    pub fn chunks_without_embeddings(&self) -> Result<Vec<(i64, String)>> {
        let mut statement = self
            .connection
            .prepare("SELECT id, content FROM chunks WHERE embedding IS NULL ORDER BY id")?;
        let rows = statement
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(rows)
    }

    pub fn save_embeddings(&mut self, values: &[(i64, Vec<f32>)]) -> Result<()> {
        let transaction = self.connection.transaction()?;
        {
            let mut statement = transaction.prepare("UPDATE chunks SET embedding=? WHERE id=?")?;
            for (id, vector) in values {
                statement.execute(params![serde_json::to_string(vector)?, id])?;
            }
        }
        transaction.commit()?;
        Ok(())
    }

    pub fn search(
        &self,
        query: &str,
        query_embedding: Option<&[f32]>,
        limit: usize,
    ) -> Result<Vec<SearchResult>> {
        let terms: Vec<String> = query
            .to_lowercase()
            .split_whitespace()
            .filter(|x| x.chars().count() > 1)
            .map(str::to_string)
            .collect();
        let mut statement = self
            .connection
            .prepare("SELECT id,path,title,heading,content,domain,kind,embedding FROM chunks")?;
        let mut rows = statement.query([])?;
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
            let semantic = match (query_embedding, row.get::<_, Option<String>>(7)?) {
                (Some(q), Some(raw)) => serde_json::from_str::<Vec<f32>>(&raw)
                    .ok()
                    .map(|v| cosine(q, &v))
                    .unwrap_or(0.0),
                _ => 0.0,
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
            });
        }
        results.sort_by(|a, b| b.score.total_cmp(&a.score));
        results.truncate(limit);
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
        self.connection
            .query_row(
                "SELECT value FROM metadata WHERE key='indexed_at'",
                [],
                |row| row.get(0),
            )
            .ok()
    }
    pub fn chunk_count(&self) -> usize {
        self.connection
            .query_row("SELECT COUNT(*) FROM chunks", [], |row| {
                row.get::<_, i64>(0)
            })
            .unwrap_or(0) as usize
    }
    pub fn embedding_count(&self) -> usize {
        self.connection
            .query_row(
                "SELECT COUNT(*) FROM chunks WHERE embedding IS NOT NULL",
                [],
                |row| row.get::<_, i64>(0),
            )
            .unwrap_or(0) as usize
    }
    pub fn queue_count(&self) -> usize {
        self.connection
            .query_row(
                "SELECT COUNT(*) FROM queue WHERE status='queued'",
                [],
                |row| row.get::<_, i64>(0),
            )
            .unwrap_or(0) as usize
    }

    pub fn enqueue(&self, source_kind: &str, value: &str) -> Result<()> {
        self.connection.execute("INSERT INTO queue(source_kind,value,status,created_at) VALUES(?,?,'queued',?) ON CONFLICT(source_kind,value) DO NOTHING", params![source_kind, value.trim(), Utc::now().to_rfc3339()])?;
        Ok(())
    }
    pub fn queue(&self) -> Result<Vec<QueueItem>> {
        let mut statement = self
            .connection
            .prepare("SELECT id,source_kind,value,status,created_at FROM queue ORDER BY id DESC")?;
        let rows = statement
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
        Ok(rows)
    }
    pub fn db_path() -> PathBuf {
        dirs::data_local_dir()
            .unwrap_or_else(std::env::temp_dir)
            .join("aibrain")
            .join("desktop.sqlite3")
    }
}

fn cosine(a: &[f32], b: &[f32]) -> f64 {
    if a.len() != b.len() || a.is_empty() {
        return 0.0;
    }
    let mut dot = 0.0f64;
    let mut aa = 0.0f64;
    let mut bb = 0.0f64;
    for (x, y) in a.iter().zip(b) {
        let x = *x as f64;
        let y = *y as f64;
        dot += x * y;
        aa += x * x;
        bb += y * y;
    }
    if aa == 0.0 || bb == 0.0 {
        0.0
    } else {
        dot / (aa.sqrt() * bb.sqrt())
    }
}
