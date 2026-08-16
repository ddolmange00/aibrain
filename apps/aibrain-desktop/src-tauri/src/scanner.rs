use crate::models::{Chunk, DocumentSummary, FolderSummary, InboxItem};
use anyhow::{anyhow, Context, Result};
use chrono::{DateTime, Local, Utc};
use regex::Regex;
use std::{
    collections::{BTreeMap, BTreeSet},
    env, fs,
    path::{Path, PathBuf},
    time::SystemTime,
};
use walkdir::{DirEntry, WalkDir};

pub fn repo_root() -> Result<PathBuf> {
    if let Ok(value) = env::var("AIBRAIN_HOME") {
        let path = PathBuf::from(value);
        if is_root(&path) {
            return path
                .canonicalize()
                .context("AIBRAIN_HOME 경로를 열 수 없습니다");
        }
    }

    let mut starts = Vec::new();
    if let Ok(path) = env::current_dir() {
        starts.push(path);
    }
    if let Ok(path) = env::current_exe() {
        if let Some(parent) = path.parent() {
            starts.push(parent.to_path_buf());
        }
    }
    for start in starts {
        for candidate in start.ancestors() {
            if is_root(candidate) {
                return Ok(candidate.to_path_buf());
            }
        }
    }
    Err(anyhow!(
        "aibrain 루트를 찾지 못했습니다. AIBRAIN_HOME을 설정하십시오."
    ))
}

fn is_root(path: &Path) -> bool {
    path.join("README.md").is_file() && path.join("domains").is_dir() && path.join("main").is_dir()
}

fn include(entry: &DirEntry, root: &Path) -> bool {
    let relative = entry.path().strip_prefix(root).unwrap_or(entry.path());
    let text = relative.to_string_lossy().replace('\\', "/");
    !text.starts_with(".git/")
        && !text.starts_with("apps/aibrain-desktop/")
        && !text.starts_with("main/skills/_vendor/")
        && !text.contains("/node_modules/")
        && !text.contains("/__pycache__/")
}

pub fn scan(root: &Path) -> Result<(Vec<DocumentSummary>, Vec<Chunk>)> {
    let heading_re = Regex::new(r"(?m)^(#{1,6})\s+(.+?)\s*$")?;
    let frontmatter_re = Regex::new(r"(?s)\A---\s*\n.*?\n---\s*\n")?;
    let mut docs = Vec::new();
    let mut chunks = Vec::new();

    for entry in WalkDir::new(root)
        .into_iter()
        .filter_entry(|entry| include(entry, root))
    {
        let entry = match entry {
            Ok(value) => value,
            Err(_) => continue,
        };
        if !entry.file_type().is_file()
            || entry.path().extension().and_then(|x| x.to_str()) != Some("md")
        {
            continue;
        }
        let relative = entry
            .path()
            .strip_prefix(root)
            .unwrap()
            .to_string_lossy()
            .replace('\\', "/");
        let content = match fs::read_to_string(entry.path()) {
            Ok(value) => value,
            Err(_) => continue,
        };
        let clean = frontmatter_re.replace(&content, "").to_string();
        let title = heading_re
            .captures(&clean)
            .and_then(|c| c.get(2))
            .map(|m| m.as_str().trim().to_string())
            .unwrap_or_else(|| {
                entry
                    .path()
                    .file_stem()
                    .unwrap_or_default()
                    .to_string_lossy()
                    .to_string()
            });
        let modified = entry
            .metadata()
            .ok()
            .and_then(|m| m.modified().ok())
            .unwrap_or(SystemTime::UNIX_EPOCH);
        let modified_at = DateTime::<Utc>::from(modified)
            .with_timezone(&Local)
            .to_rfc3339();
        let (domain, kind) = classify_path(&relative);
        docs.push(DocumentSummary {
            path: relative.clone(),
            title: title.clone(),
            domain: domain.clone(),
            kind: kind.clone(),
            modified_at: modified_at.clone(),
        });

        let headings: Vec<_> = heading_re.find_iter(&clean).collect();
        if headings.is_empty() {
            let base = Chunk {
                path: relative.clone(),
                title: title.clone(),
                heading: title.clone(),
                content: String::new(),
                domain: domain.clone(),
                kind: kind.clone(),
                modified_at: modified_at.clone(),
            };
            add_windows(&mut chunks, &base, &clean);
        } else {
            for (index, heading_match) in headings.iter().enumerate() {
                let start = heading_match.end();
                let end = headings
                    .get(index + 1)
                    .map(|m| m.start())
                    .unwrap_or(clean.len());
                let heading = heading_match.as_str().trim_start_matches('#').trim();
                let base = Chunk {
                    path: relative.clone(),
                    title: title.clone(),
                    heading: heading.to_string(),
                    content: String::new(),
                    domain: domain.clone(),
                    kind: kind.clone(),
                    modified_at: modified_at.clone(),
                };
                add_windows(&mut chunks, &base, &clean[start..end]);
            }
        }
    }
    docs.sort_by(|a, b| b.modified_at.cmp(&a.modified_at));
    Ok((docs, chunks))
}

pub fn folder_map(documents: &[DocumentSummary]) -> Vec<FolderSummary> {
    let mut direct: BTreeMap<String, Vec<DocumentSummary>> = BTreeMap::new();
    let mut folders = BTreeSet::from([String::new()]);

    for document in documents {
        let folder = document
            .path
            .rsplit_once('/')
            .map(|(value, _)| value)
            .unwrap_or("");
        direct
            .entry(folder.to_string())
            .or_default()
            .push(document.clone());
        let mut current = String::new();
        for part in folder.split('/').filter(|part| !part.is_empty()) {
            current = if current.is_empty() {
                part.to_string()
            } else {
                format!("{current}/{part}")
            };
            folders.insert(current.clone());
        }
    }

    folders
        .iter()
        .map(|path| {
            let prefix = if path.is_empty() {
                String::new()
            } else {
                format!("{path}/")
            };
            let total_document_count = documents
                .iter()
                .filter(|document| path.is_empty() || document.path.starts_with(&prefix))
                .count();
            let parent_path = if path.is_empty() {
                None
            } else {
                Some(
                    path.rsplit_once('/')
                        .map(|(parent, _)| parent)
                        .unwrap_or("")
                        .to_string(),
                )
            };
            let child_folder_count = folders
                .iter()
                .filter(|candidate| {
                    if *candidate == path {
                        return false;
                    }
                    let candidate_parent = candidate
                        .rsplit_once('/')
                        .map(|(parent, _)| parent)
                        .unwrap_or("");
                    candidate_parent == path
                })
                .count();
            FolderSummary {
                path: path.clone(),
                name: if path.is_empty() {
                    "aibrain".to_string()
                } else {
                    path.rsplit('/').next().unwrap_or(path).to_string()
                },
                parent_path,
                direct_documents: direct.get(path).cloned().unwrap_or_default(),
                total_document_count,
                child_folder_count,
            }
        })
        .collect()
}

fn add_windows(chunks: &mut Vec<Chunk>, base: &Chunk, text: &str) {
    let normalized = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if normalized.len() < 24 {
        return;
    }
    let chars: Vec<char> = normalized.chars().collect();
    for (index, part) in chars.chunks(1400).enumerate() {
        chunks.push(Chunk {
            path: base.path.clone(),
            title: base.title.clone(),
            heading: if index == 0 {
                base.heading.clone()
            } else {
                format!("{} ({})", base.heading, index + 1)
            },
            content: part.iter().collect(),
            domain: base.domain.clone(),
            kind: base.kind.clone(),
            modified_at: base.modified_at.clone(),
        });
    }
}

fn frontmatter_value(frontmatter: &str, key: &str) -> Option<String> {
    frontmatter.lines().find_map(|line| {
        let rest = line.strip_prefix(key)?.strip_prefix(':')?;
        let value = rest.trim().trim_matches('"').trim();
        if value.is_empty() {
            None
        } else {
            Some(value.to_string())
        }
    })
}

pub fn inbox_items(root: &Path) -> Result<Vec<InboxItem>> {
    let items_root = root.join("sources").join("inbox").join("items");
    if !items_root.is_dir() {
        return Ok(Vec::new());
    }
    let frontmatter_re = Regex::new(r"(?s)\A---\s*\n(.*?)\n---\s*\n")?;
    let heading_re = Regex::new(r"(?m)^#\s+(.+?)\s*$")?;
    let mut items = Vec::new();
    for entry in WalkDir::new(&items_root) {
        let entry = match entry {
            Ok(value) => value,
            Err(_) => continue,
        };
        if !entry.file_type().is_file()
            || entry.path().extension().and_then(|x| x.to_str()) != Some("md")
        {
            continue;
        }
        let content = match fs::read_to_string(entry.path()) {
            Ok(value) => value,
            Err(_) => continue,
        };
        let frontmatter = match frontmatter_re.captures(&content) {
            Some(captures) => captures.get(1).map(|m| m.as_str().to_string()),
            None => None,
        }
        .unwrap_or_default();
        let body = frontmatter_re.replace(&content, "").to_string();
        let title = heading_re
            .captures(&body)
            .and_then(|c| c.get(1))
            .map(|m| m.as_str().trim().to_string())
            .unwrap_or_else(|| {
                entry
                    .path()
                    .file_stem()
                    .unwrap_or_default()
                    .to_string_lossy()
                    .to_string()
            });
        let relative = entry
            .path()
            .strip_prefix(root)
            .unwrap_or(entry.path())
            .to_string_lossy()
            .replace('\\', "/");
        items.push(InboxItem {
            path: relative,
            title,
            source: frontmatter_value(&frontmatter, "source").unwrap_or_else(|| "unknown".into()),
            author: frontmatter_value(&frontmatter, "author").unwrap_or_default(),
            source_url: frontmatter_value(&frontmatter, "source_url").unwrap_or_default(),
            category: frontmatter_value(&frontmatter, "category")
                .unwrap_or_else(|| "미분류".into()),
            confidence: frontmatter_value(&frontmatter, "classification_confidence")
                .and_then(|value| value.parse::<f64>().ok()),
            captured_at: frontmatter_value(&frontmatter, "captured_at").unwrap_or_default(),
            status: frontmatter_value(&frontmatter, "status").unwrap_or_else(|| "inbox".into()),
        });
    }
    items.sort_by(|a, b| b.captured_at.cmp(&a.captured_at));
    Ok(items)
}

fn classify_path(path: &str) -> (String, String) {
    let parts: Vec<&str> = path.split('/').collect();
    match parts.first().copied().unwrap_or("") {
        "domains" => (
            parts.get(1).copied().unwrap_or("domains").to_string(),
            "지식".to_string(),
        ),
        "main" => (
            "system".to_string(),
            if path.contains("/skills/") {
                "스킬"
            } else {
                "시스템"
            }
            .to_string(),
        ),
        "sources" => (
            "sources".to_string(),
            if path.contains("/inbox/") {
                "수집함"
            } else {
                "자료"
            }
            .to_string(),
        ),
        "guide" => ("guide".to_string(), "가이드".to_string()),
        _ => ("root".to_string(), "문서".to_string()),
    }
}
